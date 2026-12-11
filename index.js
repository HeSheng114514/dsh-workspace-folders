/**
 * workspace-folders — host half.
 *
 * VIRTUAL folders over the workspace list. A folder is an entry in a small
 * JSON document under `<DSH_HOME>/workspace-folders/state.json`; the plugin
 * never touches a workspace directory, never moves or renames files, and never
 * rewrites the durable workspace registry. Deleting a folder deletes only the
 * grouping: every workspace, session and file stays exactly where it was.
 *
 * Routes (all same-origin, JSON):
 *   GET  /workspace-folders/state   → folders + assignments + live workspaces
 *   POST /workspace-folders/state   → one of the actions below, answers the new state
 *
 * Agent tool `workspace_folders` runs the same operations, so the UI action and
 * the model call share one implementation.
 *
 * Actions: create | rename | delete | assign | unassign | prune
 */
import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

export const name = 'dsh-workspace-folders'

/** Largest request body a POST route will buffer. */
const MAX_BODY_BYTES = 256 * 1024

/** Folder name limits, mirrored by the client's input constraint. */
const MAX_NAME = 60

// ── state document ──────────────────────────────────────────────────────────────

/**
 * The harness home directory, resolved the same way the shipped packages do:
 * the boot-provided `dshHomePath` accessor first, then `$DSH_HOME`, then `~/.dsh`.
 * @param ctx - the plugin context, which may expose `dshHomePath`.
 * @returns the absolute harness home.
 */
function dshHome(ctx) {
  try {
    let provided = typeof ctx?.get === 'function' ? ctx.get('dshHomePath') : undefined
    if (typeof provided === 'function') provided = provided()
    if (typeof provided === 'string' && provided.trim() !== '') return provided.trim()
  } catch {
    // A context without the accessor falls through to the environment.
  }
  const fromEnv = process.env.DSH_HOME
  if (typeof fromEnv === 'string' && fromEnv.trim() !== '') return fromEnv.trim()
  return join(homedir(), '.dsh')
}

/** Absolute path of the plugin's own state document. */
function statePath(ctx) {
  return join(dshHome(ctx), 'workspace-folders', 'state.json')
}

/** A fresh, empty document. */
function emptyState() {
  return { version: 1, folders: [], assignments: {} }
}

/**
 * Coerce whatever is on disk into the document shape. Unknown fields drop,
 * malformed entries are skipped: a hand-edited file must never break the panel.
 * @param raw - parsed JSON, possibly undefined.
 * @returns a valid state document.
 */
function normalizeState(raw) {
  const state = emptyState()
  if (raw === null || typeof raw !== 'object') return state
  const folders = Array.isArray(raw.folders) ? raw.folders : []
  const seen = new Set()
  for (const entry of folders) {
    if (entry === null || typeof entry !== 'object') continue
    const id = typeof entry.id === 'string' ? entry.id.trim() : ''
    const title = typeof entry.name === 'string' ? entry.name.trim().slice(0, MAX_NAME) : ''
    if (id === '' || title === '' || seen.has(id)) continue
    seen.add(id)
    state.folders.push({
      id,
      name: title,
      createdAt: typeof entry.createdAt === 'string' ? entry.createdAt : new Date(0).toISOString(),
    })
  }
  const assignments = raw.assignments !== null && typeof raw.assignments === 'object' ? raw.assignments : {}
  const known = new Set(state.folders.map((folder) => folder.id))
  for (const [workspaceId, folderId] of Object.entries(assignments)) {
    if (typeof workspaceId !== 'string' || workspaceId === '') continue
    if (typeof folderId !== 'string' || !known.has(folderId)) continue
    state.assignments[workspaceId] = folderId
  }
  return state
}

async function readState(ctx) {
  try {
    const text = await readFile(statePath(ctx), 'utf8')
    return normalizeState(JSON.parse(text))
  } catch (error) {
    if (error?.code === 'ENOENT') return emptyState()
    throw error
  }
}

/** One write chain per document, so concurrent callers cannot interleave. */
const writeChains = new Map()

/**
 * Persist the document atomically: a temp file beside the target, then rename.
 * Serialized per path so two rapid mutations cannot drop each other's write.
 * @param ctx - context used to resolve the home directory.
 * @param state - the document to write.
 * @returns the state that was written.
 */
function saveState(ctx, state) {
  const path = statePath(ctx)
  const previous = writeChains.get(path) ?? Promise.resolve()
  const next = previous.then(async () => {
    await mkdir(dirname(path), { recursive: true })
    const temp = `${path}.${process.pid}.${Date.now()}.tmp`
    await writeFile(temp, `${JSON.stringify(state, null, 2)}\n`, 'utf8')
    await rename(temp, path)
    return state
  })
  writeChains.set(
    path,
    next.then(
      () => undefined,
      () => undefined,
    ),
  )
  return next
}

// ── workspace resolution ───────────────────────────────────────────────────────

/**
 * The live workspace list, projected to what the panel needs.
 * @param ctx - host context.
 * @returns entries sorted by title, or an empty array without the registry.
 */
function listWorkspaces(ctx) {
  let registry
  try {
    registry = typeof ctx?.get === 'function' ? ctx.get('workspaceRegistry') : undefined
  } catch {
    registry = undefined
  }
  if (registry === undefined || registry === null || typeof registry.list !== 'function') return []
  let entities = []
  try {
    entities = registry.list()
  } catch {
    return []
  }
  return entities
    .map((workspace) => ({
      id: String(workspace.id),
      title: String(workspace.title ?? ''),
      path: String(workspace.path ?? ''),
      sessionCount: Array.isArray(workspace.sessionIds) ? workspace.sessionIds.length : 0,
      updatedAt: typeof workspace.updatedAt === 'string' ? workspace.updatedAt : '',
    }))
    .sort((left, right) => left.title.localeCompare(right.title))
}

/** Folder lookup by exact id, then by case-insensitive name. */
function findFolder(state, reference) {
  const wanted = String(reference ?? '').trim()
  if (wanted === '') return undefined
  const byId = state.folders.find((folder) => folder.id === wanted)
  if (byId !== undefined) return byId
  const lower = wanted.toLowerCase()
  return state.folders.find((folder) => folder.name.toLowerCase() === lower)
}

/** Workspace lookup by id, canonical path, or exact title. */
function findWorkspace(workspaces, reference) {
  const wanted = String(reference ?? '').trim()
  if (wanted === '') return undefined
  const byId = workspaces.find((workspace) => workspace.id === wanted)
  if (byId !== undefined) return byId
  const normalized = wanted.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()
  const byPath = workspaces.find(
    (workspace) => workspace.path.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase() === normalized,
  )
  if (byPath !== undefined) return byPath
  return workspaces.find((workspace) => workspace.title === wanted)
}

// ── operations (shared by the route and the tool) ──────────────────────────────

/** A refusal the caller sees as a 409 with its own message. */
class FolderError extends Error {
  constructor(message) {
    super(message)
    this.name = 'FolderError'
  }
}

/**
 * Run one mutation against the stored document.
 * @param ctx - host context.
 * @param input - `{ action, ... }` as sent by the client or the tool.
 * @returns the fresh state plus a short human summary.
 */
async function applyAction(ctx, input) {
  const action = typeof input?.action === 'string' ? input.action : 'list'
  const state = await readState(ctx)
  const workspaces = listWorkspaces(ctx)
  let note = ''

  switch (action) {
    case 'list':
      break

    case 'create': {
      const title = String(input?.name ?? '').trim().slice(0, MAX_NAME)
      if (title === '') throw new FolderError('文件夹名称不能为空。')
      if (state.folders.some((folder) => folder.name.toLowerCase() === title.toLowerCase())) {
        throw new FolderError(`已存在同名文件夹「${title}」。`)
      }
      state.folders.push({ id: randomUUID(), name: title, createdAt: new Date().toISOString() })
      note = `已创建文件夹「${title}」。`
      break
    }

    case 'rename': {
      const folder = findFolder(state, input?.id ?? input?.name)
      if (folder === undefined) throw new FolderError('找不到该文件夹。')
      const title = String(input?.newName ?? '').trim().slice(0, MAX_NAME)
      if (title === '') throw new FolderError('文件夹名称不能为空。')
      const clash = state.folders.some(
        (other) => other.id !== folder.id && other.name.toLowerCase() === title.toLowerCase(),
      )
      if (clash) throw new FolderError(`已存在同名文件夹「${title}」。`)
      note = `已重命名「${folder.name}」→「${title}」。`
      folder.name = title
      break
    }

    case 'delete': {
      const folder = findFolder(state, input?.id ?? input?.name)
      if (folder === undefined) throw new FolderError('找不到该文件夹。')
      state.folders = state.folders.filter((entry) => entry.id !== folder.id)
      for (const [workspaceId, folderId] of Object.entries(state.assignments)) {
        if (folderId === folder.id) delete state.assignments[workspaceId]
      }
      note = `已删除文件夹「${folder.name}」；其中的工作区目录与内容未被改动。`
      break
    }

    case 'assign': {
      const folder = findFolder(state, input?.folderId ?? input?.folder)
      if (folder === undefined) throw new FolderError('找不到该文件夹。')
      const workspace = findWorkspace(workspaces, input?.workspaceId ?? input?.workspace)
      if (workspace === undefined) throw new FolderError('找不到该工作区。')
      state.assignments[workspace.id] = folder.id
      note = `已把「${workspace.title || workspace.path}」放入「${folder.name}」。`
      break
    }

    case 'unassign': {
      const workspace = findWorkspace(workspaces, input?.workspaceId ?? input?.workspace)
      if (workspace === undefined) throw new FolderError('找不到该工作区。')
      delete state.assignments[workspace.id]
      note = `已把「${workspace.title || workspace.path}」移出文件夹。`
      break
    }

    case 'prune': {
      const live = new Set(workspaces.map((workspace) => workspace.id))
      let removed = 0
      for (const workspaceId of Object.keys(state.assignments)) {
        if (!live.has(workspaceId)) {
          delete state.assignments[workspaceId]
          removed += 1
        }
      }
      note = removed === 0 ? '没有需要清理的失效条目。' : `已清理 ${removed} 条失效条目。`
      break
    }

    default:
      throw new FolderError(`未知操作「${action}」。`)
  }

  if (action !== 'list') await saveState(ctx, state)
  return {
    ok: true,
    note,
    action,
    folders: state.folders,
    assignments: state.assignments,
    workspaces,
  }
}

/** The read-only projection both the GET route and the tool answer with. */
async function readProjection(ctx) {
  const state = await readState(ctx)
  return {
    ok: true,
    folders: state.folders,
    assignments: state.assignments,
    workspaces: listWorkspaces(ctx),
  }
}

// ── HTTP helpers ───────────────────────────────────────────────────────────────

function sendJson(response, status, value) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  response.end(JSON.stringify(value))
}

/** A present Origin must match the request Host: same-origin browsers only. */
function sameOrigin(request) {
  const origin = request.headers.origin
  if (origin === undefined || origin === '') return true
  try {
    const host = request.headers.host
    return host !== undefined && new URL(origin).host === host
  } catch {
    return false
  }
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    let tooLarge = false
    request.on('data', (chunk) => {
      if (tooLarge) return
      size += chunk.length
      if (size > MAX_BODY_BYTES) {
        tooLarge = true
        chunks.length = 0
        return
      }
      chunks.push(chunk)
    })
    request.on('end', () => {
      if (tooLarge) {
        const error = new Error(`请求体超过 ${MAX_BODY_BYTES} 字节。`)
        error.code = 'too-large'
        reject(error)
        return
      }
      const text = Buffer.concat(chunks).toString('utf8').trim()
      if (text === '') {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(text))
      } catch (error) {
        reject(error)
      }
    })
    request.on('error', reject)
  })
}

// ── plugin ────────────────────────────────────────────────────────────────────

export function apply(ctx) {
  ctx.inject(['webServer'], (host) => {
    host.effect(() => {
      const disposers = [
        host.webServer.register({
          kind: 'exact',
          path: '/workspace-folders/state',
          handler: async (request, response) => {
            if (!sameOrigin(request)) {
              sendJson(response, 403, { ok: false, error: '仅接受同源请求。' })
              return
            }
            try {
              if (request.method === 'GET') {
                sendJson(response, 200, await readProjection(ctx))
                return
              }
              if (request.method !== 'POST') {
                response.writeHead(405, { allow: 'GET, POST' })
                response.end()
                return
              }
              const body = await readJsonBody(request)
              sendJson(response, 200, await applyAction(ctx, body))
            } catch (error) {
              if (error instanceof FolderError) {
                sendJson(response, 409, { ok: false, error: error.message })
                return
              }
              if (error?.code === 'too-large') {
                sendJson(response, 413, { ok: false, error: String(error.message) })
                return
              }
              if (error instanceof SyntaxError) {
                sendJson(response, 400, { ok: false, error: '请求体不是合法 JSON。' })
                return
              }
              console.error('[workspace-folders] route failed:', error)
              sendJson(response, 503, { ok: false, error: String(error?.message ?? error) })
            }
          },
        }),
      ]
      return () => {
        for (const dispose of disposers) {
          try {
            dispose()
          } catch {
            // A route already released by teardown is not an error.
          }
        }
      }
    }, 'workspace-folders: state route')
  })

  ctx.inject(['tools'], (host) => {
    host.effect(
      () =>
        host.tools.register({
          name: 'workspace_folders',
          description:
            'Manage virtual folders over the DSH workspace list: create, rename, delete a folder, and move a workspace in or out of one. Grouping lives in a plugin-owned JSON document; no workspace directory, session or file is moved, renamed or touched, and deleting a folder only removes the grouping. Use action "list" to read the current folders and assignments.',
          parameters: {
            type: 'object',
            additionalProperties: false,
            required: ['action'],
            properties: {
              action: {
                type: 'string',
                enum: ['list', 'create', 'rename', 'delete', 'assign', 'unassign', 'prune'],
                description:
                  'list: read folders and assignments. create: new folder from `name`. rename: rename folder `id` to `newName`. delete: remove folder `id` (grouping only). assign: put workspace `workspaceId` into folder `folderId`. unassign: take workspace `workspaceId` out of any folder. prune: drop assignments whose workspace no longer exists.',
              },
              name: { type: 'string', description: 'Folder name for action "create", or a folder name to address for rename/delete.' },
              id: { type: 'string', description: 'Folder id for action "rename" or "delete".' },
              newName: { type: 'string', description: 'New folder name for action "rename".' },
              workspaceId: {
                type: 'string',
                description: 'Workspace id, absolute path, or exact title, for action "assign" or "unassign".',
              },
              folderId: { type: 'string', description: 'Folder id or name for action "assign".' },
            },
          },
          output: {
            schema: {
              type: 'object',
              properties: {
                ok: { type: 'boolean' },
                note: { type: 'string' },
                folders: { type: 'array', items: { type: 'object' } },
                assignments: { type: 'object' },
                workspaces: { type: 'array', items: { type: 'object' } },
                error: { type: 'string' },
              },
            },
            render: (args, value) => [{ type: 'text', text: JSON.stringify(value, null, 2) }],
          },
          timeoutMs: 15000,
          async execute(args) {
            try {
              return await applyAction(ctx, args ?? {})
            } catch (error) {
              if (error instanceof FolderError) return { ok: false, error: error.message }
              throw error
            }
          },
        }),
      'workspace-folders: agent tool',
    )
  })
}
