window.__ModuleLoader__.load({
  id: 'dsh-workspace-folders',
  factory(require) {
    var React = require('react')
    var h = React.createElement

    // ── dictionaries ──────────────────────────────────────────────────────────
    var DICTS = {
      zh: {
        'panel.title': '工作区文件夹',
        'panel.overline': '虚拟文件夹',
        'panel.subtitle': '只改分组方式，不移动、不重命名、不删除任何工作区目录与文件。',
        'panel.count': '{f} 个文件夹 · {w} 个工作区',
        'panel.folderIcon': '工作区文件夹',
        'action.create': '新建文件夹',
        'action.refresh': '刷新',
        'action.prune': '清理失效条目',
        'action.save': '保存',
        'action.cancel': '取消',
        'action.rename': '重命名',
        'action.delete': '删除分组',
        'action.confirmDelete': '确认删除',
        'action.cancelDelete': '取消删除',
        'action.retry': '重试',
        'action.dismiss': '关闭提示',
        'create.placeholder': '新文件夹名称',
        'create.hint': '回车创建，Esc 取消',
        'filter.all': '全部',
        'filter.none': '未分组',
        'section.folders': '文件夹',
        'section.workspaces': '工作区',
        'delete.subject': '删除后，这个文件夹里的 {n} 个工作区会回到「未分组」。',
        'delete.warning': '只删这条分组记录：工作区目录、会话与文件都保持原样。',
        'row.moveTo': '放入',
        'row.inFolder': '已在「{name}」',
        'row.flash': '已放入「{name}」',
        'row.flashOut': '已移出文件夹',
        'row.sessions': '{n} 个会话',
        'tree.ungrouped': '未分组',
        'panel.newFolder': '新建文件夹',
        'tree.createHint': '回车创建',
        'row.noSessions': '没有会话',
        'empty.folders': '还没有文件夹。先建一个，再把工作区放进去。',
        'empty.foldersCta': '新建第一个文件夹',
        'folder.noMembers': '还没有工作区 · 在下面每一行点「放入」',
        'empty.workspaces': '这里还没有工作区。',
        'empty.filtered': '这个文件夹里还没有工作区。',
        'loading': '正在读取…',
        'error.title': '操作没有完成',
      },
      en: {
        'panel.title': 'Workspace folders',
        'panel.overline': 'Virtual folders',
        'panel.subtitle':
          'Grouping only: no workspace directory, session or file is moved, renamed or deleted.',
        'panel.count': '{f} folders · {w} workspaces',
        'panel.folderIcon': 'Workspace folders',
        'action.create': 'New folder',
        'action.refresh': 'Refresh',
        'action.prune': 'Clean stale entries',
        'action.save': 'Save',
        'action.cancel': 'Cancel',
        'action.rename': 'Rename',
        'action.delete': 'Delete folder',
        'action.confirmDelete': 'Delete now',
        'action.cancelDelete': 'Keep folder',
        'action.retry': 'Retry',
        'action.dismiss': 'Dismiss',
        'create.placeholder': 'New folder name',
        'create.hint': 'Enter creates, Esc cancels',
        'filter.all': 'All',
        'filter.none': 'Ungrouped',
        'section.folders': 'Folders',
        'section.workspaces': 'Workspaces',
        'delete.subject': 'The {n} workspaces in this folder go back to "Ungrouped".',
        'delete.warning':
          'Only this grouping is removed: directories, sessions and files stay untouched.',
        'row.moveTo': 'Put in',
        'row.inFolder': 'In "{name}"',
        'row.flash': 'Moved to "{name}"',
        'row.flashOut': 'Removed from folder',
        'row.sessions': '{n} sessions',
        'tree.ungrouped': 'Ungrouped',
        'panel.newFolder': 'New folder',
        'tree.createHint': 'Enter creates',
        'row.noSessions': 'No sessions',
        'empty.folders': 'No folders yet. Create one, then move workspaces into it.',
        'empty.foldersCta': 'Create the first folder',
        'folder.noMembers': 'No workspaces yet · use "Put in" on a row below',
        'empty.workspaces': 'No workspaces here yet.',
        'empty.filtered': 'No workspaces in this folder yet.',
        'loading': 'Reading…',
        'error.title': 'The action did not complete',
      },
    }

    var ctxRef = null

    /** The locale service, followed live: `ctx.get` is a property read. */
    function liveLocale() {
      try {
        if (ctxRef !== null && typeof ctxRef.get === 'function') return ctxRef.get('locale') || null
      } catch (e) {}
      return null
    }

    /** The active language id, defaulting to Chinese for this build. */
    function activeLocale() {
      var locale = liveLocale()
      try {
        if (locale !== null && typeof locale.getLocale === 'function') {
          var snap = locale.getLocale()
          if (snap !== undefined && snap !== null && typeof snap.active === 'string') return snap.active
        }
      } catch (e) {}
      return 'zh'
    }

    /** One localized string; `{name}` placeholders are filled from `params`. */
    function tr(key, params) {
      var lid = activeLocale()
      var dict = DICTS[lid] || DICTS.zh
      var text = dict[key]
      if (typeof text !== 'string') text = DICTS.zh[key]
      if (typeof text !== 'string') text = key
      if (params !== undefined && params !== null) {
        text = text.replace(/\{(\w+)\}/g, function (all, name) {
          var value = params[name]
          return value === undefined || value === null ? '' : String(value)
        })
      }
      return text
    }

    // ── styles ────────────────────────────────────────────────────────────────
    // Sized on the host's own scale (20 title / 14 control / 13 body / 11.5
    // count), geometry from the theme's radius tokens with a literal fallback,
    // and a focus ring on every control. The page paints an opaque surface so
    // a wallpaper behind the app cannot sit under 12px labels.
    var CSS = [
      '.wf-page{display:flex;flex-direction:column;height:100%;min-height:0;position:relative;color:var(--dsw-alias-label-primary);}',
      '.wf-scroll{flex:1 1 auto;min-height:0;overflow:auto}',
      '.wf-inner{max-width:900px;margin:0 auto;padding:0 28px 56px;display:flex;flex-direction:column;gap:14px}',
      // The app lets a wallpaper show through, and the host puts its own content
      // on opaque card surfaces rather than straight on that texture: 12px
      // secondary text over graffiti is not readable. The bar and every section
      // therefore paint `bg-layer-1`.
      '.wf-head{position:sticky;top:0;z-index:2;display:flex;align-items:flex-start;gap:16px;justify-content:space-between;flex-wrap:wrap;padding:20px 0 14px;margin-bottom:2px;background:var(--dsw-alias-bg-layer-1,#232324);border-radius:0 0 var(--dsw-radius-lg,10px) var(--dsw-radius-lg,10px);box-shadow:0 1px 0 0 var(--dsw-alias-border-l1)}',
      '.wf-head-main{min-width:0;padding-top:2px}',
      '.wf-eyebrow{font-size:11px;font-weight:500;letter-spacing:.07em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}',
      '.wf-title-row{display:flex;align-items:baseline;gap:10px;margin-top:3px;flex-wrap:wrap}',
      '.wf-title{margin:0;font-size:20px;font-weight:500;line-height:1.4}',
      '.wf-count{font-size:11.5px;color:var(--dsw-alias-label-secondary)}',
      '.wf-sub{margin:4px 0 0;font-size:13px;line-height:1.5;color:var(--dsw-alias-label-secondary);max-width:58ch}',
      '.wf-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
      '.wf-btn{appearance:none;font:inherit;font-size:13.5px;line-height:22px;height:34px;padding:0 14px;border-radius:var(--dsw-radius-lg,10px);border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}',
      '.wf-btn:hover:not(:disabled){border-color:var(--dsw-alias-border-l2)}',
      '.wf-btn:disabled{opacity:.55;cursor:default}',
      '.wf-btn:focus-visible,.wf-chip:focus-visible,.wf-tag:focus-visible,.wf-input:focus-visible,.wf-iconbtn:focus-visible{outline:2px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 72%,transparent);outline-offset:2px}',
      // A brand fill cannot carry white text on every theme (the accent can be
      // near-white), so the primary action is a tinted surface with the normal
      // label colour: readable light and dark alike.
      '.wf-btn-primary{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 20%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,transparent);color:var(--dsw-alias-label-primary);font-weight:600}',
      '.wf-btn-primary:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 30%,transparent)}',
      '.wf-btn-danger{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 18%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 60%,transparent);color:var(--dsw-alias-label-primary);font-weight:600}',
      '.wf-btn-danger:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 28%,transparent)}',
      '.wf-btn-quiet{background:transparent;border-color:transparent;color:var(--dsw-alias-label-secondary);padding:0 9px}',
      '.wf-btn-quiet:hover:not(:disabled){color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent)}',
      '.wf-iconbtn{appearance:none;font:inherit;width:26px;height:26px;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:var(--dsw-radius-md,8px);border:1px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}',
      '.wf-iconbtn:hover{color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-label-primary) 10%,transparent)}',
      '.wf-input{appearance:none;font:inherit;font-size:13.5px;line-height:22px;height:34px;padding:0 12px;border-radius:var(--dsw-radius-lg,10px);border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);min-width:190px}',
      '.wf-input[aria-invalid=true]{border-color:var(--dsw-alias-state-error-primary)}',
      '.wf-formrow{display:flex;gap:6px;align-items:center;flex-wrap:wrap}',
      '.wf-formhint{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-top:5px;width:100%}',
      '.wf-formerr{font-size:11.5px;color:var(--dsw-alias-state-error-primary);margin-top:5px;width:100%}',
      '.wf-banner{border-radius:var(--dsw-radius-lg,10px);padding:9px 10px 9px 12px;font-size:13px;line-height:1.45;display:flex;gap:10px;align-items:flex-start}',
      '.wf-banner-error{border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 45%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,transparent);color:var(--dsw-alias-label-primary)}',
      '.wf-banner-note{border:1px solid color-mix(in srgb,var(--dsw-alias-state-success-primary) 40%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 9%,transparent);color:var(--dsw-alias-label-primary)}',
      '.wf-banner-title{font-weight:600}',
      '.wf-banner-body{min-width:0;flex:1 1 auto}',
      '.wf-filters{display:flex;gap:6px;flex-wrap:wrap;padding:10px 12px;border-radius:var(--dsw-radius-lg,10px);background:var(--dsw-alias-bg-layer-1,#232324)}',
      '.wf-chip{appearance:none;font:inherit;font-size:12px;line-height:1;padding:7px 11px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}',
      '.wf-chip:hover{border-color:var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary)}',
      '.wf-chip[aria-pressed=true]{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 48%,transparent);color:var(--dsw-alias-label-primary)}',
      '.wf-section{display:flex;flex-direction:column;gap:2px;padding:10px 12px 12px;border-radius:var(--dsw-radius-lg,10px);background:var(--dsw-alias-bg-layer-1,#232324)}',
      '.wf-section-head{display:flex;align-items:baseline;gap:10px;justify-content:space-between;padding:2px 2px 8px}',
      '.wf-section-title{font-size:14px;font-weight:500;color:var(--dsw-alias-label-primary)}',
      '.wf-section-count{font-size:11.5px;color:var(--dsw-alias-label-secondary)}',
      // Rows are borderless like the host's own lists; the surface only appears
      // under the pointer or inside the keyboard ring.
      '.wf-row{display:flex;align-items:center;gap:14px;padding:10px 10px;border-radius:var(--dsw-radius-lg,10px);transition:background .12s ease}',
      '.wf-row + .wf-row{border-top:1px solid var(--dsw-alias-border-l1);border-radius:0}',
      '.wf-row:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 6%,transparent)}',
      '.wf-row-main{min-width:0;flex:1 1 auto;display:flex;flex-direction:column;gap:2px}',
      '.wf-row-title{font-size:14px;font-weight:500;line-height:1.35;overflow-wrap:anywhere;display:flex;align-items:center;gap:8px}',
      '.wf-row-path{font-size:12px;line-height:1.4;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;font-family:ui-monospace,SFMono-Regular,Consolas,monospace}',
      '.wf-row-meta{font-size:11.5px;color:var(--dsw-alias-label-secondary)}',
      '.wf-flash{font-size:11.5px;color:var(--dsw-alias-state-success-primary);white-space:nowrap}',
      '.wf-move{display:flex;gap:5px;flex-wrap:wrap;align-items:center;justify-content:flex-end;max-width:360px}',
      '.wf-move-label{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-right:1px}',
      // Assignment tags are deliberately NOT the filter pills: square-ish, a
      // leading "+" while actionable, and a check once settled.
      '.wf-tag{appearance:none;font:inherit;font-size:12px;line-height:1;padding:6px 9px;border-radius:var(--dsw-radius-md,8px);border:1px dashed var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.wf-tag:hover:not(:disabled){border-style:solid;color:var(--dsw-alias-label-primary)}',
      '.wf-tag[aria-pressed=true]{border-style:solid;border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 50%,transparent);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,transparent);color:var(--dsw-alias-label-primary);cursor:default}',
      '.wf-empty{border:1px dashed var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-lg,10px);padding:22px 16px;text-align:center;font-size:13px;color:var(--dsw-alias-label-secondary);display:flex;flex-direction:column;align-items:center;gap:10px}',
      '.wf-empty-title{font-size:13.5px;font-weight:500;color:var(--dsw-alias-label-primary)}',
      '.wf-card{padding:10px 12px;border-radius:var(--dsw-radius-lg,10px);background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent)}',
      '.wf-card-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
      '.wf-folder-name{font-size:14px;font-weight:500;line-height:1.3;min-width:0;overflow-wrap:anywhere}',
      '.wf-folder-count{font-size:11.5px;color:var(--dsw-alias-label-secondary)}',
      '.wf-folder-empty{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin:6px 0 0 23px}',
      '.wf-spacer{flex:1 1 auto}',
      '.wf-confirm{margin-top:8px;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1);display:flex;flex-direction:column;gap:8px}',
      '.wf-warn{font-size:12px;line-height:1.45;color:var(--dsw-alias-label-secondary)}',
      '.wf-confirm-actions{display:flex;gap:6px}',
      '.wf-icon{display:inline-flex;align-items:center;flex:none}',
      // ── sidebar tree grouping ──────────────────────────────────────────────
      // The host owns that tree and exposes no grouping slot, so the grouping is
      // purely presentational: a folder header element is inserted into the same
      // flow, and the host sections it owns are re-ordered with `order`. No row
      // is moved between parents, so the host's own React tree stays intact.
      '.wf-tree{display:flex;flex-direction:column}',
      '.wf-tree-head{display:flex;align-items:center;gap:6px;padding:10px 8px 4px 10px;cursor:pointer;border:0;background:transparent;font:inherit;color:var(--dsw-alias-label-secondary);text-align:left;width:100%}',
      '.wf-tree-head:hover{color:var(--dsw-alias-label-primary)}',
      '.wf-tree-head:focus-visible{outline:2px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 72%,transparent);outline-offset:1px;border-radius:6px}',
      '.wf-tree-caret{display:inline-flex;width:12px;height:12px;flex:none;transform:rotate(90deg);transition:transform .12s ease}',
      '.wf-tree-caret[data-collapsed=true]{transform:rotate(0deg)}',
      '.wf-tree-name{font-size:12px;font-weight:600;letter-spacing:.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.wf-tree-count{font-size:11px;opacity:.75;flex:none}',
      '.wf-tree-ungrouped{margin-top:6px;border-top:1px solid var(--dsw-alias-border-l1);padding-top:8px}',
      '.wf-tree-head[data-drop=true]{color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 20%,transparent);border-radius:6px;outline:1px dashed color-mix(in srgb,var(--dsw-alias-brand-primary) 60%,transparent)}',
      '.wf-row-in-folder{padding-left:14px}',      // Hover-only affordances stay off coarse pointers, where :hover sticks.
      '@media (hover:none){.wf-row:hover{background:transparent}.wf-btn-quiet:hover:not(:disabled){color:var(--dsw-alias-label-secondary);background:transparent}}',
      // A <16px field makes iOS zoom the whole page on focus.
      '@media (pointer:coarse){.wf-input{font-size:16px;height:38px}}',
      '@media (max-width:767px){.wf-inner{padding:0 16px 40px}.wf-head{padding-top:16px}.wf-move{max-width:100%;justify-content:flex-start}}',
    ].join('\n')

    function insertStyles() {
      var tagId = 'dsh-workspace-folders/page.css'
      if (typeof document === 'undefined') return function () {}
      var existing = document.querySelector('style[data-plugin-css=' + JSON.stringify(tagId) + ']')
      if (existing !== null) return function () {}
      var tag = document.createElement('style')
      tag.dataset.plugin = 'dsh-workspace-folders'
      tag.dataset.pluginCss = tagId
      tag.textContent = CSS
      document.head.appendChild(tag)
      return function () {
        tag.remove()
      }
    }

    // ── glyphs ────────────────────────────────────────────────────────────────
    /** One inline SVG folder glyph at the size the row asks for. */
    function FolderGlyph(props) {
      var size = props !== null && props !== undefined && typeof props.size === 'number' ? props.size : 16
      return h(
        'span',
        { className: 'wf-icon', style: { width: size, height: size } },
        h(
          'svg',
          {
            viewBox: '0 0 24 24',
            width: size,
            height: size,
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: 1.7,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
            'aria-hidden': true,
          },
          h('path', { d: 'M3 7.5a2 2 0 0 1 2-2h3.6l1.7 2H19a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }),
        ),
      )
    }

    /**
     * The sidebar panel glyph. A plain folder would read as "files", so this one
     * carries a small "+": it is the only add-something folder in the icon rail.
     */
    function PanelIcon(props) {
      var size = props !== null && props !== undefined && typeof props.size === 'number' ? props.size : 16
      var active = props !== null && props !== undefined && props.active === true
      return h(
        'span',
        { className: 'wf-icon', style: { width: size, height: size, opacity: active ? 1 : 0.88 } },
        h(
          'svg',
          {
            viewBox: '0 0 24 24',
            width: size,
            height: size,
            fill: 'none',
            stroke: 'currentColor',
            strokeWidth: 1.7,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
            'aria-hidden': true,
          },
          h('path', { d: 'M3 7.5a2 2 0 0 1 2-2h3.6l1.7 2H17a2 2 0 0 1 2 2v8H5a2 2 0 0 1-2-2z' }),
          h('path', { d: 'M16.6 13.4v5.2M14 16h5.2' }),
        ),
      )
    }

    // ── transport ─────────────────────────────────────────────────────────────
    var ENDPOINT = '/workspace-folders/state'

    /**
     * One JSON round-trip to the plugin's own host route.
     * @param method - 'GET' or 'POST'.
     * @param body - request body for POST.
     * @returns the parsed payload.
     */
    function request(method, body) {
      var init = { method: method, headers: {}, cache: 'no-store' }
      if (method === 'POST') {
        init.headers['content-type'] = 'application/json'
        init.body = JSON.stringify(body || {})
      }
      return fetch(ENDPOINT, init).then(function (response) {
        return response
          .json()
          .catch(function () {
            return null
          })
          .then(function (payload) {
            if (!response.ok) {
              var message =
                payload !== null && payload !== undefined && typeof payload.error === 'string'
                  ? payload.error
                  : 'HTTP ' + response.status
              var failure = new Error(message)
              failure.status = response.status
              throw failure
            }
            return payload
          })
      })
    }

    // ── view model ────────────────────────────────────────────────────────────
    /**
     * Group the workspace list by folder, dropping assignments that point at a
     * folder or workspace that no longer exists.
     * @param data - the host payload (`folders`, `assignments`, `workspaces`).
     * @returns `{ folders, workspaces, byFolder, ungrouped, folderOf }`.
     */
    function groupOf(data) {
      var folders = Array.isArray(data?.folders) ? data.folders : []
      var workspaces = Array.isArray(data?.workspaces) ? data.workspaces : []
      var assignments = data?.assignments !== null && typeof data?.assignments === 'object' ? data.assignments : {}
      var knownFolders = {}
      for (var index = 0; index < folders.length; index += 1) knownFolders[folders[index].id] = true
      var byFolder = {}
      var folderOf = {}
      var ungrouped = []
      for (var i = 0; i < folders.length; i += 1) byFolder[folders[i].id] = []
      for (var w = 0; w < workspaces.length; w += 1) {
        var workspace = workspaces[w]
        var folderId = assignments[workspace.id]
        if (typeof folderId === 'string' && knownFolders[folderId] === true) {
          byFolder[folderId].push(workspace)
          folderOf[workspace.id] = folderId
        } else ungrouped.push(workspace)
      }
      return {
        folders: folders,
        workspaces: workspaces,
        byFolder: byFolder,
        ungrouped: ungrouped,
        folderOf: folderOf,
      }
    }

    /** `3 个会话` / `No sessions`, one localized label per workspace. */
    function sessionLabel(workspace) {
      var count = typeof workspace.sessionCount === 'number' ? workspace.sessionCount : 0
      return count === 0 ? tr('row.noSessions') : tr('row.sessions', { n: count })
    }

    // ── the page ──────────────────────────────────────────────────────────────
    /** The centre-column page: folder management plus per-workspace assignment. */
    function FolderPage() {
      var dataState = React.useState(null)
      var data = dataState[0]
      var setData = dataState[1]

      var phaseState = React.useState('loading')
      var phase = phaseState[0]
      var setPhase = phaseState[1]

      var errorState = React.useState(null)
      var error = errorState[0]
      var setError = errorState[1]

      var noteState = React.useState(null)
      var note = noteState[0]
      var setNote = noteState[1]

      var busyState = React.useState(false)
      var busy = busyState[0]
      var setBusy = busyState[1]

      var draftState = React.useState(null)
      var draft = draftState[0]
      var setDraft = draftState[1]

      var formErrorState = React.useState(null)
      var formError = formErrorState[0]
      var setFormError = formErrorState[1]

      var editState = React.useState(null)
      var editing = editState[0]
      var setEditing = editState[1]

      var armState = React.useState(null)
      var armed = armState[0]
      var setArmed = armState[1]

      var filterState = React.useState('all')
      var filter = filterState[0]
      var setFilter = filterState[1]

      var flashState = React.useState(null)
      var flash = flashState[0]
      var setFlash = flashState[1]

      var localeTick = React.useState(0)
      var setLocaleTick = localeTick[1]

      var createRef = React.useRef(null)
      var draftInputRef = React.useRef(null)
      var editInputRef = React.useRef(null)

      // A language switch must relabel an open page without a reload.
      React.useEffect(function () {
        var locale = liveLocale()
        if (locale === null || typeof locale.subscribe !== 'function') return undefined
        return locale.subscribe(function () {
          setLocaleTick(function (value) {
            return value + 1
          })
        })
      }, [])

      var load = React.useCallback(function () {
        setPhase('loading')
        setBusy(true)
        return request('GET', null)
          .then(function (payload) {
            setData(payload)
            setPhase('ready')
            setError(null)
          })
          .catch(function (failure) {
            setError(String(failure?.message ?? failure))
            setPhase('error')
          })
          .finally(function () {
            setBusy(false)
          })
      }, [])

      React.useEffect(function () {
        void load()
      }, [load])

      // A confirmation stays long enough to be read, then leaves on its own.
      React.useEffect(function () {
        if (note === null || note === '') return undefined
        var timer = setTimeout(function () {
          setNote(null)
        }, 8000)
        return function () {
          clearTimeout(timer)
        }
      }, [note])

      // A row-level acknowledgement dies quickly; it exists to confirm the
      // click where the click happened.
      React.useEffect(function () {
        if (flash === null) return undefined
        var timer = setTimeout(function () {
          setFlash(null)
        }, 2600)
        return function () {
          clearTimeout(timer)
        }
      }, [flash])

      /**
       * Run one mutation and adopt the state it answers with. `scope` routes a
       * refusal to the form that caused it instead of the page-wide banner.
       */
      var mutate = React.useCallback(function (body, successText, scope) {
        setBusy(true)
        setFormError(null)
        if (scope === undefined || scope === null) setError(null)
        return request('POST', body)
          .then(function (payload) {
            setData(payload)
            setPhase('ready')
            setError(null)
            setNote(successText !== undefined && successText !== null ? successText : payload?.note || null)
            return payload
          })
          .catch(function (failure) {
            var message = String(failure?.message ?? failure)
            if (scope !== undefined && scope !== null) setFormError({ scope: scope, message: message })
            else setError(message)
            setNote(null)
            throw failure
          })
          .finally(function () {
            setBusy(false)
          })
      }, [])

      var group = groupOf(data)
      var folderCount = group.folders.length
      var workspaceCount = group.workspaces.length
      var countsKnown = data !== null

      // The sidebar tree is painted from the same payload the page holds, so
      // both surfaces always show one grouping.
      React.useEffect(function () {
        if (data === null) return
        lastTreeData = data
        paintTree(sidebarTree(), data, true)
      }, [data])

      // A filter that points at a deleted folder falls back to "all".
      React.useEffect(function () {
        if (filter === 'all' || filter === 'none') return
        var exists = group.folders.some(function (folder) {
          return folder.id === filter
        })
        if (!exists) setFilter('all')
      }, [filter, group.folders])

      function openCreate() {
        setDraft('')
        setFormError(null)
        setArmed(null)
        setEditing(null)
        setTimeout(function () {
          if (draftInputRef.current !== null) draftInputRef.current.focus()
        }, 0)
      }

      function submitCreate() {
        var name = String(draft ?? '').trim()
        if (name === '') {
          setDraft(null)
          return
        }
        mutate({ action: 'create', name: name }, '已创建文件夹「' + name + '」。', 'create').then(
          function () {
            setDraft(null)
            if (createRef.current !== null) createRef.current.focus()
          },
          function () {},
        )
      }

      function submitRename() {
        if (editing === null) return
        var name = String(editing.value ?? '').trim()
        if (name === '') {
          setEditing(null)
          return
        }
        mutate({ action: 'rename', id: editing.id, newName: name }, '已重命名。', 'rename').then(
          function () {
            setEditing(null)
          },
          function () {},
        )
      }

      function deleteFolder(folder) {
        var members = group.byFolder[folder.id].length
        setArmed(null)
        mutate({ action: 'delete', id: folder.id }, '已删除文件夹「' + folder.name + '」；其中的 ' + members + ' 个工作区回到未分组，目录与内容未被改动。').then(
          function () {
            if (createRef.current !== null) createRef.current.focus()
          },
          function () {},
        )
      }

      function assign(workspace, folderId) {
        if (folderId === null) {
          setFlash({ id: workspace.id, text: tr('row.flashOut') })
          mutate({ action: 'unassign', workspaceId: workspace.id }).catch(function () {})
          return
        }
        var folder = group.folders.find(function (entry) {
          return entry.id === folderId
        })
        setFlash({ id: workspace.id, text: tr('row.flash', { name: folder !== undefined ? folder.name : '' }) })
        mutate({ action: 'assign', workspaceId: workspace.id, folderId: folderId }).catch(function () {})
      }

      // ── header ──────────────────────────────────────────────────────────────
      var header = h(
        'div',
        { className: 'wf-head' },
        h(
          'div',
          { className: 'wf-head-main' },
          h('div', { className: 'wf-eyebrow' }, tr('panel.overline')),
          h(
            'div',
            { className: 'wf-title-row' },
            h('h1', { className: 'wf-title' }, tr('panel.title')),
            h(
              'span',
              { className: 'wf-count' },
              countsKnown
                ? tr('panel.count', { f: folderCount, w: workspaceCount })
                : tr('loading'),
            ),
          ),
          h('p', { className: 'wf-sub' }, tr('panel.subtitle')),
        ),
        h(
          'div',
          { className: 'wf-actions' },
          draft === null
            ? h(
                'button',
                {
                  ref: createRef,
                  type: 'button',
                  className: 'wf-btn wf-btn-primary',
                  disabled: busy,
                  onClick: openCreate,
                },
                tr('action.create'),
              )
            : h(
                'div',
                { style: { display: 'flex', flexDirection: 'column' } },
                h(
                  'div',
                  { className: 'wf-formrow' },
                  h('input', {
                    ref: draftInputRef,
                    className: 'wf-input',
                    value: draft,
                    maxLength: 60,
                    placeholder: tr('create.placeholder'),
                    'aria-label': tr('create.placeholder'),
                    'aria-invalid': formError !== null && formError.scope === 'create',
                    'aria-describedby': 'wf-create-hint',
                    onChange: function (event) {
                      setDraft(event.target.value)
                      if (formError !== null && formError.scope === 'create') setFormError(null)
                    },
                    onKeyDown: function (event) {
                      if (event.key === 'Enter') submitCreate()
                      else if (event.key === 'Escape') {
                        setDraft(null)
                        setFormError(null)
                      }
                    },
                  }),
                  h(
                    'button',
                    { type: 'button', className: 'wf-btn wf-btn-primary', disabled: busy, onClick: submitCreate },
                    tr('action.save'),
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'wf-btn wf-btn-quiet',
                      disabled: busy,
                      onClick: function () {
                        setDraft(null)
                        setFormError(null)
                      },
                    },
                    tr('action.cancel'),
                  ),
                ),
                formError !== null && formError.scope === 'create'
                  ? h('div', { className: 'wf-formerr' }, formError.message)
                  : h('div', { className: 'wf-formhint', id: 'wf-create-hint' }, tr('create.hint')),
              ),
          h(
            'button',
            {
              type: 'button',
              className: 'wf-btn',
              disabled: busy || folderCount === 0,
              title: tr('action.prune'),
              onClick: function () {
                mutate({ action: 'prune' }).catch(function () {})
              },
            },
            tr('action.prune'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'wf-btn wf-btn-quiet',
              disabled: busy,
              'aria-busy': busy,
              onClick: function () {
                void load()
              },
            },
            busy ? tr('loading') : tr('action.refresh'),
          ),
        ),
      )

      // ── banners ─────────────────────────────────────────────────────────────
      var banners = []
      if (error !== null) {
        banners.push(
          h(
            'div',
            { key: 'err', className: 'wf-banner wf-banner-error', role: 'alert' },
            h(
              'div',
              { className: 'wf-banner-body' },
              h('div', { className: 'wf-banner-title' }, tr('error.title')),
              h('div', null, error),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'wf-iconbtn',
                'aria-label': tr('action.dismiss'),
                title: tr('action.dismiss'),
                onClick: function () {
                  setError(null)
                },
              },
              '×',
            ),
          ),
        )
      } else if (note !== null && note !== '') {
        banners.push(
          h(
            'div',
            { key: 'note', className: 'wf-banner wf-banner-note', role: 'status' },
            h('div', { className: 'wf-banner-body' }, note),
            h(
              'button',
              {
                type: 'button',
                className: 'wf-iconbtn',
                'aria-label': tr('action.dismiss'),
                title: tr('action.dismiss'),
                onClick: function () {
                  setNote(null)
                },
              },
              '×',
            ),
          ),
        )
      }

      // ── filters ─────────────────────────────────────────────────────────────
      var filters = [
        h(
          'button',
          {
            key: 'all',
            type: 'button',
            className: 'wf-chip',
            'aria-pressed': filter === 'all',
            onClick: function () {
              setFilter('all')
            },
          },
          tr('filter.all') + ' ' + workspaceCount,
        ),
        h(
          'button',
          {
            key: 'none',
            type: 'button',
            className: 'wf-chip',
            'aria-pressed': filter === 'none',
            onClick: function () {
              setFilter('none')
            },
          },
          tr('filter.none') + ' ' + group.ungrouped.length,
        ),
      ]
      for (var f = 0; f < group.folders.length; f += 1) {
        ;(function (folder) {
          filters.push(
            h(
              'button',
              {
                key: folder.id,
                type: 'button',
                className: 'wf-chip',
                'aria-pressed': filter === folder.id,
                onClick: function () {
                  setFilter(folder.id)
                },
              },
              folder.name + ' ' + group.byFolder[folder.id].length,
            ),
          )
        })(group.folders[f])
      }

      // ── folder cards (unfiltered view only) ─────────────────────────────────
      var folderSection = null
      if (filter === 'all') {
        var folderCards = []
        if (group.folders.length === 0) {
          folderCards.push(
            h(
              'div',
              { key: 'none', className: 'wf-empty' },
              h('div', { className: 'wf-empty-title' }, tr('empty.folders')),
              h(
                'button',
                { type: 'button', className: 'wf-btn wf-btn-primary', disabled: busy, onClick: openCreate },
                tr('empty.foldersCta'),
              ),
            ),
          )
        }
        for (var c = 0; c < group.folders.length; c += 1) {
          ;(function (folder) {
            var members = group.byFolder[folder.id]
            var isEditing = editing !== null && editing.id === folder.id
            var isArmed = armed === folder.id
            var renameInvalid = formError !== null && formError.scope === 'rename'
            folderCards.push(
              h(
                'div',
                { className: 'wf-card', key: folder.id },
                h(
                  'div',
                  { className: 'wf-card-head' },
                  h(FolderGlyph, { size: 15 }),
                  isEditing
                    ? h('input', {
                        ref: editInputRef,
                        className: 'wf-input',
                        autoFocus: true,
                        value: editing.value,
                        maxLength: 60,
                        'aria-label': tr('action.rename'),
                        'aria-invalid': renameInvalid,
                        onChange: function (event) {
                          setEditing({ id: folder.id, value: event.target.value })
                          if (renameInvalid) setFormError(null)
                        },
                        onKeyDown: function (event) {
                          if (event.key === 'Enter') submitRename()
                          else if (event.key === 'Escape') {
                            setEditing(null)
                            setFormError(null)
                          }
                        },
                      })
                    : h('span', { className: 'wf-folder-name' }, folder.name),
                  h('span', { className: 'wf-folder-count' }, members.length + ' / ' + workspaceCount),
                  h('span', { className: 'wf-spacer' }),
                  isEditing
                    ? [
                        h(
                          'button',
                          { key: 'save', type: 'button', className: 'wf-btn wf-btn-primary', disabled: busy, onClick: submitRename },
                          tr('action.save'),
                        ),
                        h(
                          'button',
                          {
                            key: 'cancel',
                            type: 'button',
                            className: 'wf-btn wf-btn-quiet',
                            disabled: busy,
                            onClick: function () {
                              setEditing(null)
                              setFormError(null)
                            },
                          },
                          tr('action.cancel'),
                        ),
                      ]
                    : [
                        h(
                          'button',
                          {
                            key: 'rename',
                            type: 'button',
                            className: 'wf-btn wf-btn-quiet',
                            disabled: busy,
                            onClick: function () {
                              setEditing({ id: folder.id, value: folder.name })
                              setArmed(null)
                              setFormError(null)
                            },
                          },
                          tr('action.rename'),
                        ),
                        h(
                          'button',
                          {
                            key: 'delete',
                            type: 'button',
                            className: 'wf-btn wf-btn-quiet',
                            disabled: busy,
                            'aria-expanded': isArmed,
                            onClick: function () {
                              setArmed(isArmed ? null : folder.id)
                              setEditing(null)
                            },
                          },
                          isArmed ? tr('action.cancelDelete') : tr('action.delete'),
                        ),
                      ],
                ),
                formError !== null && formError.scope === 'rename' && isEditing
                  ? h('div', { className: 'wf-formerr' }, formError.message)
                  : null,
                isArmed
                  ? h(
                      'div',
                      { className: 'wf-confirm' },
                      h(
                        'div',
                        { className: 'wf-warn' },
                        members.length > 0 ? tr('delete.subject', { n: members.length }) : '',
                      ),
                      h('div', { className: 'wf-warn' }, tr('delete.warning')),
                      h(
                        'div',
                        { className: 'wf-confirm-actions' },
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'wf-btn wf-btn-danger',
                            disabled: busy,
                            onClick: function () {
                              deleteFolder(folder)
                            },
                          },
                          tr('action.confirmDelete'),
                        ),
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'wf-btn wf-btn-quiet',
                            disabled: busy,
                            onClick: function () {
                              setArmed(null)
                            },
                          },
                          tr('action.cancel'),
                        ),
                      ),
                    )
                  : null,
                !isArmed && !isEditing && members.length === 0
                  ? h('div', { className: 'wf-folder-empty' }, tr('folder.noMembers'))
                  : null,
              ),
            )
          })(group.folders[c])
        }
        folderSection = h(
          'div',
          { className: 'wf-section', key: 'folders' },
          h(
            'div',
            { className: 'wf-section-head' },
            h('span', { className: 'wf-section-title' }, tr('section.folders')),
            h('span', { className: 'wf-section-count' }, String(folderCount)),
          ),
          folderCards,
        )
      }

      // ── workspace rows ──────────────────────────────────────────────────────
      var visible =
        filter === 'all'
          ? group.workspaces
          : filter === 'none'
            ? group.ungrouped
            : group.byFolder[filter]

      var rows = []
      if (group.workspaces.length === 0) {
        rows.push(
          h(
            'div',
            { key: 'empty', className: 'wf-empty' },
            h('div', { className: 'wf-empty-title' }, tr('empty.workspaces')),
          ),
        )
      } else if (visible.length === 0) {
        rows.push(h('div', { key: 'empty-filtered', className: 'wf-empty' }, tr('empty.filtered')))
      }
      for (var r = 0; r < visible.length; r += 1) {
        ;(function (workspace) {
          var currentId = group.folderOf[workspace.id]
          var current = currentId !== undefined
            ? group.folders.find(function (folder) {
                return folder.id === currentId
              })
            : undefined
          var tags = [
            h(
              'button',
              {
                key: 'none',
                type: 'button',
                className: 'wf-tag',
                'aria-pressed': current === undefined,
                disabled: busy || current === undefined,
                title: tr('filter.none'),
                onClick: function () {
                  assign(workspace, null)
                },
              },
              current === undefined ? '✓ ' + tr('filter.none') : '+ ' + tr('filter.none'),
            ),
          ]
          for (var i = 0; i < group.folders.length; i += 1) {
            ;(function (folder) {
              var active = current !== undefined && current.id === folder.id
              tags.push(
                h(
                  'button',
                  {
                    key: folder.id,
                    type: 'button',
                    className: 'wf-tag',
                    'aria-pressed': active,
                    disabled: busy || active,
                    title: active ? tr('row.inFolder', { name: folder.name }) : folder.name,
                    onClick: function () {
                      if (!active) assign(workspace, folder.id)
                    },
                  },
                  (active ? '✓ ' : '+ ') + folder.name,
                ),
              )
            })(group.folders[i])
          }
          var flashing = flash !== null && flash.id === workspace.id
          rows.push(
            h(
              'div',
              { className: 'wf-row', key: workspace.id },
              h(
                'div',
                { className: 'wf-row-main' },
                h(
                  'div',
                  { className: 'wf-row-title' },
                  workspace.title || workspace.path,
                  flashing ? h('span', { className: 'wf-flash', role: 'status' }, flash.text) : null,
                ),
                h('div', { className: 'wf-row-path' }, workspace.path),
                h('div', { className: 'wf-row-meta' }, sessionLabel(workspace)),
              ),
              h(
                'div',
                { className: 'wf-move' },
                h('span', { className: 'wf-move-label' }, tr('row.moveTo')),
                tags,
              ),
            ),
          )
        })(visible[r])
      }

      var workspaceSection = h(
        'div',
        { className: 'wf-section', key: 'workspaces' },
        h(
          'div',
          { className: 'wf-section-head' },
          h('span', { className: 'wf-section-title' }, tr('section.workspaces')),
          h('span', { className: 'wf-section-count' }, String(visible.length)),
        ),
        rows,
      )

      // ── composition ─────────────────────────────────────────────────────────
      var body
      if (phase === 'loading' && data === null) {
        body = h('div', { className: 'wf-empty' }, tr('loading'))
      } else if (phase === 'error' && data === null) {
        body = h(
          'div',
          { className: 'wf-empty' },
          h('div', { className: 'wf-empty-title' }, tr('error.title')),
          h('div', null, error || ''),
          h(
            'button',
            { type: 'button', className: 'wf-btn', onClick: function () { void load() } },
            tr('action.retry'),
          ),
        )
      } else {
        body = [
          h('div', { key: 'filters', className: 'wf-filters' }, filters),
          folderSection,
          workspaceSection,
        ]
      }

      return h(
        'div',
        { className: 'wf-page', role: 'region', 'aria-label': tr('panel.title'), 'aria-busy': busy },
        h(
          'div',
          { className: 'wf-scroll' },
          h('div', { className: 'wf-inner' }, [header].concat(banners).concat([body])),
        ),
      )
    }

    // ── sidebar tree grouping ─────────────────────────────────────────────────
    //
    // The sidebar's workspace list belongs to the host and exposes no grouping
    // slot, so this is a PRESENTATIONAL layer over its DOM: the pane is turned
    // into a flex column, one folder header per folder is inserted into the same
    // flow, and the host's own section elements get an `order`. Nothing is
    // reparented and no row is cloned, so the host's React tree and its event
    // handling stay untouched; `order: 0` (the default) is the identity
    // arrangement the host itself puts on those sections.
    //
    // Everything here is idempotent and re-applied from a MutationObserver,
    // because the host re-renders that list on its own schedule. The observer
    // writes are marked with an attribute so they do not re-trigger the pass.

    var TREE_HEAD_ATTR = 'data-wf-folder-head'
    var TREE_DONE_ATTR = 'data-wf-applied'

    /** Collapsed folder ids, kept for this browser only. */
    function collapsedSet() {
      try {
        var raw = window.localStorage.getItem('workspace-folders:collapsed')
        if (typeof raw !== 'string' || raw === '') return {}
        var parsed = JSON.parse(raw)
        return parsed !== null && typeof parsed === 'object' ? parsed : {}
      } catch (e) {
        return {}
      }
    }

    /** Persist one folder's collapsed state; a storage fault is not an error. */
    function setCollapsed(folderId, value) {
      var set = collapsedSet()
      if (value) set[folderId] = true
      else delete set[folderId]
      try {
        window.localStorage.setItem('workspace-folders:collapsed', JSON.stringify(set))
      } catch (e) {}
    }

    /** The workspace id a host row stands for, from its stable row key. */
    function workspaceIdOf(element) {
      var key = element.getAttribute('data-row-key')
      if (typeof key !== 'string' || key.indexOf('workspace:') !== 0) return null
      return key.slice('workspace:'.length)
    }

    /** The sidebar's workspace tree, or null when this page has none. */
    function sidebarTree() {
      if (typeof document === 'undefined') return null
      var list = document.querySelector('.GAkraW_list')
      if (list !== null && list.getAttribute('role') === 'tree') return list
      var trees = document.querySelectorAll('[role="tree"]')
      for (var i = 0; i < trees.length; i += 1) {
        if (trees[i].querySelector('[data-row-key^="workspace:"]') !== null) return trees[i]
      }
      return null
    }

    /**
     * Paint the current grouping onto the sidebar tree.
     *
     * @param tree - the host's `role="tree"` element.
     * @param data - the latest host payload (`folders`, `assignments`), or null.
     * @param force - repaint even when the grouping looks unchanged.
     */
    function paintTree(tree, data, force) {
      // The header entry is independent of both grouping state and the tree:
      // it must exist even with zero folders and an empty list, since it is how
      // the first folder gets created.
      installHeaderAdd()
      if (tree === null || tree === undefined) return
      var folders = Array.isArray(data?.folders) ? data.folders : []
      var assignments = data?.assignments !== null && typeof data?.assignments === 'object' ? data.assignments : {}

      // The host wraps every workspace (and its sessions) in one section element.
      // Collecting them by the row key inside keeps this independent of the
      // host's generated class names.
      var sections = []
      for (var i = 0; i < tree.children.length; i += 1) {
        var child = tree.children[i]
        if (child.getAttribute(TREE_HEAD_ATTR) !== null) continue
        var row = child.querySelector('[data-row-key^="workspace:"]')
        if (row === null) continue
        var workspaceId = workspaceIdOf(row)
        if (workspaceId === null) continue
        sections.push({ element: child, workspaceId: workspaceId })
      }
      if (sections.length === 0) {
        // Nothing this layer understands (a different host layout): undo the
        // wrapper and leave the list exactly as the host made it.
        tree.classList.remove('wf-tree')
        tree.style.display = ''
        tree.style.flexDirection = ''
        return
      }

      var signature = folders
        .map(function (folder) {
          return folder.id + ':' + folder.name
        })
        .join('|') + '#' + sections
        .map(function (entry) {
          return entry.workspaceId + '=' + (assignments[entry.workspaceId] || '')
        })
        .join('|') + '#' + tree.querySelectorAll('[' + TREE_HEAD_ATTR + ']').length

      if (!force && tree.getAttribute(TREE_DONE_ATTR) === signature) return
      tree.setAttribute(TREE_DONE_ATTR, signature)

      // With no folders there is nothing to group: hand the list back exactly as
      // the host made it rather than leaving an empty wrapper of ours behind.
      if (folders.length === 0) {
        restoreTree(tree)
        return
      }

      tree.classList.add('wf-tree')
      tree.style.display = 'flex'
      tree.style.flexDirection = 'column'

      // Drop every header this layer owns; they are rebuilt below.
      var stale = tree.querySelectorAll('[' + TREE_HEAD_ATTR + ']')
      for (var s = 0; s < stale.length; s += 1) {
        if (stale[s].parentElement !== null) stale[s].parentElement.removeChild(stale[s])
      }

      // Group the sections by folder, in the folder list's own order.
      var byFolder = {}
      var ungrouped = []
      var known = {}
      for (var f = 0; f < folders.length; f += 1) {
        byFolder[folders[f].id] = []
        known[folders[f].id] = true
      }
      for (var k = 0; k < sections.length; k += 1) {
        var folderId = assignments[sections[k].workspaceId]
        if (typeof folderId === 'string' && known[folderId] === true) byFolder[folderId].push(sections[k])
        else ungrouped.push(sections[k])
      }

      var collapsed = collapsedSet()
      var order = 1

      /** Put one header before the first section it groups. */
      function insertHeader(label, count, section, collapsedNow, onToggle, extraClass, dropTarget) {
        var head = document.createElement('button')
        head.type = 'button'
        head.setAttribute(TREE_HEAD_ATTR, '')
        head.className = 'wf-tree-head' + (extraClass ? ' ' + extraClass : '')
        head.setAttribute('aria-expanded', String(!collapsedNow))
        var caret = document.createElement('span')
        caret.className = 'wf-tree-caret'
        if (collapsedNow) caret.setAttribute('data-collapsed', 'true')
        caret.innerHTML =
          '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg>'
        var name = document.createElement('span')
        name.className = 'wf-tree-name'
        name.textContent = label
        var countEl = document.createElement('span')
        countEl.className = 'wf-tree-count'
        countEl.textContent = String(count)
        head.appendChild(caret)
        head.appendChild(name)
        head.appendChild(countEl)
        head.style.order = String(order)
        order += 1
        head.addEventListener('click', function (event) {
          event.preventDefault()
          event.stopPropagation()
          onToggle()
        })

        // The host's rows are already `draggable`; dropping a workspace on a
        // folder header is the grouping gesture that needs no extra UI.
        if (dropTarget !== undefined) {
          head.addEventListener('dragover', function (event) {
            event.preventDefault()
            event.stopPropagation()
            head.setAttribute('data-drop', 'true')
          })
          head.addEventListener('dragleave', function () {
            head.removeAttribute('data-drop')
          })
          head.addEventListener('drop', function (event) {
            event.preventDefault()
            event.stopPropagation()
            head.removeAttribute('data-drop')
            var workspaceId = draggedWorkspaceId()
            if (workspaceId === null) return
            void moveWorkspace(workspaceId, dropTarget)
          })
        }

        tree.appendChild(head)
        return head
      }

      for (var g = 0; g < folders.length; g += 1) {
        var folder = folders[g]
        var members = byFolder[folder.id]
        // An empty folder still gets a header: creating one from the sidebar
        // header must show up immediately, and the header is the drop target
        // that gives it its first member.
        var isCollapsed = collapsed[folder.id] === true
        ;(function (folderId, entries, hidden) {
          insertHeader(
            folder.name,
            entries.length,
            entries.length > 0 ? entries[0].element : null,
            hidden,
            function () {
              setCollapsed(folderId, !hidden)
              // Repaint from the real state; the collapsed set just changed.
              pendingRepaint()
            },
            null,
            folderId,
          )
          for (var m = 0; m < entries.length; m += 1) {
            entries[m].element.style.order = String(order)
            order += 1
            if (hidden) {
              if (entries[m].element.style.display !== 'none') {
                entries[m].element.setAttribute('data-wf-hidden', 'true')
                entries[m].element.style.display = 'none'
              }
            } else if (entries[m].element.getAttribute('data-wf-hidden') === 'true') {
              entries[m].element.removeAttribute('data-wf-hidden')
              entries[m].element.style.display = ''
            }
          }
        })(folder.id, members, isCollapsed)
      }

      // "Ungrouped" is a section like any other: it collapses too, under a
      // reserved key so it never collides with a real folder id.
      var UNGROUPED_KEY = '__ungrouped__'
      if (ungrouped.length > 0) {
        var ungroupedCollapsed = collapsed[UNGROUPED_KEY] === true
        ;(function (entries, hidden) {
          insertHeader(tr('tree.ungrouped'), entries.length, entries[0].element, hidden, function () {
            setCollapsed(UNGROUPED_KEY, !hidden)
            pendingRepaint()
          }, 'wf-tree-ungrouped', null)
          for (var u = 0; u < entries.length; u += 1) {
            entries[u].element.style.order = String(order)
            order += 1
            if (hidden) {
              entries[u].element.setAttribute('data-wf-hidden', 'true')
              entries[u].element.style.display = 'none'
            } else if (entries[u].element.getAttribute('data-wf-hidden') === 'true') {
              entries[u].element.removeAttribute('data-wf-hidden')
              entries[u].element.style.display = ''
            }
          }
        })(ungrouped, ungroupedCollapsed)
      } else {
        for (var u2 = 0; u2 < ungrouped.length; u2 += 1) {
          ungrouped[u2].element.style.order = String(order)
          order += 1
        }
      }

      // The pane keeps its own ordering; the host's children that this pass did
      // not classify (empty states, "new session" rows) keep order 0 and so stay
      // above the first folder, which is where they belong.
    }

    /**
     * Hand the sidebar list back exactly as the host made it: drop this layer's
     * headers, hidden markers, ordering and wrapper. Used both when the last
     * folder goes away and when the plugin unloads.
     * @param tree - the host's tree element.
     */
    function restoreTree(tree) {
      if (tree === null || tree === undefined) return
      tree.classList.remove('wf-tree')
      tree.style.display = ''
      tree.style.flexDirection = ''
      var heads = tree.querySelectorAll('[' + TREE_HEAD_ATTR + ']')
      for (var i = 0; i < heads.length; i += 1) {
        if (heads[i].parentElement !== null) heads[i].parentElement.removeChild(heads[i])
      }
      var hidden = tree.querySelectorAll('[data-wf-hidden]')
      for (var h = 0; h < hidden.length; h += 1) {
        hidden[h].removeAttribute('data-wf-hidden')
        hidden[h].style.display = ''
      }
      for (var c = 0; c < tree.children.length; c += 1) {
        if (tree.children[c].style !== undefined) tree.children[c].style.order = ''
      }
      tree.removeAttribute(TREE_DONE_ATTR)
    }

    // ── sidebar section-header entry ─────────────────────────────────────────
    //
    // The workspace section header already owns the search and view-options
    // buttons. A third icon there is where a user looks for "new folder", so the
    // entry lives beside them instead of behind a separate page. The button and
    // its inline composer are this plugin's own nodes inserted into the host's
    // `headerActions` flex row; the host's own buttons are never touched.

    var HEAD_BTN_ATTR = 'data-wf-head-add'
    var HEAD_FORM_ATTR = 'data-wf-head-form'
    var headFormOpen = false

    /** The host's workspace section header action row, or null. */
    function headerActions() {
      if (typeof document === 'undefined') return null
      var actions = document.querySelector('.GAkraW_headerActions')
      if (actions !== null) return actions
      // Fallback: the row that holds the search slot, found by structure.
      var slots = document.querySelectorAll('[class*="searchSlot"]')
      for (var i = 0; i < slots.length; i += 1) {
        var row = slots[i].parentElement
        if (row !== null && row.querySelector('button') !== null) {
          var last = row.lastElementChild
          if (last !== null && last !== slots[i]) return last
        }
      }
      return null
    }

    /** A + glyph drawn from the host's own sprite when it is available. */
    function plusIconMarkup() {
      return (
        '<svg width="16" height="16" aria-hidden="true">' +
        '<use href="#dsw-icon-project-add-outline-regular"></use>' +
        '</svg>'
      )
    }

    /** One small icon button shaped like the host's own header buttons. */
    function iconButtonMarkup(attribute, label, iconMarkup) {
      return (
        '<button type="button" ' +
        attribute +
        ' aria-label="' +
        label +
        '" title="' +
        label +
        '" style="' +
        'appearance:none;width:28px;height:28px;padding:0;display:inline-flex;' +
        'align-items:center;justify-content:center;border:0;border-radius:8px;' +
        'background:transparent;color:var(--dsw-alias-label-secondary,currentColor);cursor:pointer' +
        '">' +
        iconMarkup +
        '</button>'
      )
    }

    /**
     * Ask for a folder name in place, then create it through the host route.
     * @param anchor - the host's action row the form is inserted into.
     */
    function openHeaderComposer(anchor) {
      if (headFormOpen) return
      if (anchor.querySelector('[' + HEAD_FORM_ATTR + ']') !== null) return
      headFormOpen = true
      // The row is 36px tall by design; the composer borrows it rather than
      // pushing the list down, so nothing below the header jumps.
      var form = document.createElement('form')
      form.setAttribute(HEAD_FORM_ATTR, '')
      form.style.cssText =
        'display:flex;align-items:center;gap:4px;position:absolute;right:6px;top:4px;' +
        'padding:2px 4px;border-radius:9px;background:var(--dsw-alias-bg-layer-1,#232324);' +
        'box-shadow:0 3px 14px rgba(0,0,0,.28);z-index:5'
      var input = document.createElement('input')
      input.type = 'text'
      input.maxLength = 60
      input.setAttribute('aria-label', tr('create.placeholder'))
      input.placeholder = tr('create.placeholder')
      input.style.cssText =
        'appearance:none;font:inherit;font-size:12.5px;line-height:20px;height:24px;' +
        'padding:0 7px;width:132px;border-radius:6px;border:1px solid var(--dsw-alias-border-l2);' +
        'background:var(--dsw-alias-bg-base,transparent);color:var(--dsw-alias-label-primary)'
      var hint = document.createElement('span')
      hint.textContent = tr('tree.createHint')
      hint.style.cssText = 'font-size:10.5px;color:var(--dsw-alias-label-secondary);opacity:.85;white-space:nowrap'
      form.appendChild(input)
      form.appendChild(hint)

      var hostRow = anchor.parentElement
      hostRow.style.position = 'relative'
      hostRow.appendChild(form)
      input.focus()

      function close() {
        headFormOpen = false
        if (form.parentElement !== null) form.parentElement.removeChild(form)
      }

      function commit() {
        var name = input.value.trim()
        if (name === '') {
          close()
          return
        }
        input.disabled = true
        request('POST', { action: 'create', name: name })
          .then(function (payload) {
            lastTreeData = payload
            paintTree(sidebarTree(), payload, true)
            close()
          })
          .catch(function (failure) {
            input.disabled = false
            input.style.borderColor = 'var(--dsw-alias-state-error-primary,#e5484d)'
            hint.textContent = String(failure?.message ?? failure)
            hint.style.color = 'var(--dsw-alias-state-error-primary,#e5484d)'
            hint.style.opacity = '1'
            input.focus()
          })
      }

      input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
          event.preventDefault()
          commit()
        } else if (event.key === 'Escape') {
          event.preventDefault()
          close()
        }
      })
      form.addEventListener('submit', function (event) {
        event.preventDefault()
        commit()
      })
      // A click outside abandons the composer; a click inside it must not.
      function onOutside(event) {
        if (!form.contains(event.target)) {
          close()
          document.removeEventListener('mousedown', onOutside, true)
        }
      }
      setTimeout(function () {
        document.addEventListener('mousedown', onOutside, true)
      }, 0)
    }

    /** Install the add-folder button beside the host's own header buttons. */
    function installHeaderAdd() {
      var anchor = headerActions()
      if (anchor === null) return false
      if (anchor.querySelector('[' + HEAD_BTN_ATTR + ']') !== null) return true
      // The row is a fixed-width flex strip with `overflow: hidden`, so the
      // button has to live INSIDE the actions group (not after it) or it is
      // clipped off the right edge. Prepending puts it before search and
      // view-options, which also reads top-down as "create, then find".
      var holder = document.createElement('span')
      holder.setAttribute(HEAD_BTN_ATTR, '')
      holder.style.cssText = 'display:inline-flex;align-items:center'
      holder.innerHTML = iconButtonMarkup(
        'data-wf-head-add-button',
        tr('panel.newFolder'),
        plusIconMarkup(),
      )
      var button = holder.firstElementChild
      button.addEventListener('click', function (event) {
        event.preventDefault()
        event.stopPropagation()
        openHeaderComposer(anchor)
      })
      // The host caps this row at exactly two buttons through a CSS-module class
      // (60px), so a third is clipped. An inline cap wins over that class and is
      // restored verbatim on removal; `data-wf-orig-max` keeps the original so
      // unload does not have to guess.
      if (anchor.getAttribute('data-wf-orig-max') === null) {
        anchor.setAttribute('data-wf-orig-max', anchor.style.maxWidth || '')
      }
      anchor.style.maxWidth = '92px'
      anchor.insertBefore(holder, anchor.firstElementChild)
      return true
    }

    /** Remove the header entry and any open composer. */
    function removeHeaderAdd() {
      if (typeof document === 'undefined') return
      var existing = document.querySelectorAll('[' + HEAD_BTN_ATTR + '], [' + HEAD_FORM_ATTR + ']')
      for (var i = 0; i < existing.length; i += 1) {
        if (existing[i].parentElement !== null) existing[i].parentElement.removeChild(existing[i])
      }
      // Hand the host's width cap back exactly as it was.
      var widened = document.querySelectorAll('[data-wf-orig-max]')
      for (var w = 0; w < widened.length; w += 1) {
        widened[w].style.maxWidth = widened[w].getAttribute('data-wf-orig-max')
        widened[w].removeAttribute('data-wf-orig-max')
      }
      headFormOpen = false
    }

    /** Re-paint the sidebar tree from the last payload this page loaded. */
    var lastTreeData = null

    function pendingRepaint() {
      paintTree(sidebarTree(), lastTreeData, true)
    }

    /**
     * The workspace currently being dragged, remembered from the row the user
     * grabbed. The host's own drag payload is not readable across the shadow of
     * its data model, so the row key is captured at `dragstart` instead.
     */
    var draggedId = null
    function draggedWorkspaceId() {
      return draggedId
    }

    /** Follow one `dragstart` anywhere in the tree to learn what is moving. */
    function watchDragStart() {
      if (typeof document === 'undefined') return function () {}
      function onStart(event) {
        var target = event.target
        while (target !== null && target !== undefined) {
          var id = typeof target.getAttribute === 'function' ? workspaceIdOf(target) : null
          if (id !== null) {
            draggedId = id
            return
          }
          target = target.parentElement
        }
        draggedId = null
      }
      function onEnd() {
        draggedId = null
      }
      document.addEventListener('dragstart', onStart, true)
      document.addEventListener('dragend', onEnd, true)
      return function () {
        document.removeEventListener('dragstart', onStart, true)
        document.removeEventListener('dragend', onEnd, true)
      }
    }

    /**
     * Move one workspace into a folder (or out of every folder) through the
     * plugin's own host route, then repaint the tree from the answer.
     * @param workspaceId - the workspace to move.
     * @param folderId - target folder id, or null for "ungrouped".
     */
    function moveWorkspace(workspaceId, folderId) {
      var body =
        folderId === null
          ? { action: 'unassign', workspaceId: workspaceId }
          : { action: 'assign', workspaceId: workspaceId, folderId: folderId }
      return request('POST', body)
        .then(function (payload) {
          lastTreeData = payload
          paintTree(sidebarTree(), payload, true)
          return payload
        })
        .catch(function (failure) {
          console.error('[workspace-folders] move failed:', failure?.message ?? failure)
        })
    }

    /**
     * Follow the host's tree: repaint on every host re-render, stop when the
     * plugin unloads.
     * @returns a disposer.
     */
    function watchSidebarTree() {
      if (typeof window === 'undefined' || typeof MutationObserver !== 'function') {
        return function () {}
      }
      var scheduled = false
      function schedule() {
        if (scheduled) return
        scheduled = true
        // One paint per frame: the host can re-render several times in a tick.
        window.requestAnimationFrame(function () {
          scheduled = false
          paintTree(sidebarTree(), lastTreeData, false)
        })
      }
      var observer = new MutationObserver(function (records) {
        for (var i = 0; i < records.length; i += 1) {
          var target = records[i].target
          // Our own header inserts and order/style writes must not re-trigger.
          if (target !== null && target.nodeType === 1 && target.getAttribute !== undefined) {
            if (target.getAttribute(TREE_HEAD_ATTR) !== null) continue
          }
          schedule()
          return
        }
      })
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-row-key', 'style', 'class'],
      })
      schedule()
      return function () {
        observer.disconnect()
        removeHeaderAdd()
        restoreTree(sidebarTree())
      }
    }

    // ── plugin ────────────────────────────────────────────────────────────────
    /** The panel key; `layout.selectPanel` requires a `main` entry under it. */
    var PANEL_ID = 'workspace-folders'
    var PANEL_ORDER = 40

    /**
     * Register the pair of cells the shell needs: the panel glyph that selects
     * the page, and the page itself under the same key (`layout.selectPanel`
     * throws when only one of the two exists).
     * @param slots - the slot service.
     * @returns a disposer, or null when nothing registered.
     */
    function mountSlots(slots) {
      if (slots === undefined || slots === null || typeof slots.register !== 'function') return null
      var disposeRow = null
      var disposePage = null
      try {
        disposeRow = slots.inject('sidebar.panellist', function () {
          return slots.register(
            {
              name: 'sidebar.panellist',
              id: PANEL_ID,
              order: PANEL_ORDER,
              label: function () {
                return tr('panel.folderIcon')
              },
            },
            PanelIcon,
          )
        })
        disposePage = slots.inject('main', function () {
          return slots.register({ name: 'main', key: PANEL_ID }, FolderPage)
        })
      } catch (e) {
        if (disposePage !== null) {
          try {
            disposePage()
          } catch (e2) {}
        }
        if (disposeRow !== null) {
          try {
            disposeRow()
          } catch (e2) {}
        }
        return null
      }
      return function () {
        try {
          disposePage()
        } catch (e) {}
        try {
          disposeRow()
        } catch (e) {}
      }
    }

    function apply(ctx) {
      ctxRef = ctx
      ctx.effect(insertStyles, 'workspace-folders: styles')
      // The sidebar grouping must survive without the page being open: it reads
      // the same state document through the same route and repaints itself.
      ctx.effect(watchSidebarTree, 'workspace-folders: sidebar tree')
      ctx.effect(watchDragStart, 'workspace-folders: drag tracking')
      ctx.effect(function () {
        // Seed the tree before the page has ever been opened.
        request('GET', null).then(function (payload) {
          lastTreeData = payload
          paintTree(sidebarTree(), payload, true)
        }).catch(function () {})
        return function () {}
      }, 'workspace-folders: tree seed')
      var disposed = false
      var disposeSlots = null

      function adopt(slots) {
        var dispose = mountSlots(slots)
        if (dispose === null) return
        if (disposed) {
          dispose()
          return
        }
        if (disposeSlots !== null) {
          try {
            disposeSlots()
          } catch (e) {}
        }
        disposeSlots = dispose
      }

      // `ctx.get` sees a service that is already provided; `ctx.inject` waits
      // for one that arrives later. Try the cheap read first, then subscribe.
      var already = null
      try {
        already = typeof ctx.get === 'function' ? ctx.get('slots') : undefined
      } catch (e) {
        already = null
      }
      if (already !== undefined && already !== null) adopt(already)
      else if (typeof ctx.inject === 'function') {
        try {
          ctx.inject(['slots'], function (scope) {
            if (scope !== undefined && scope !== null && scope.slots !== undefined) adopt(scope.slots)
          })
        } catch (e) {
          disposeSlots = null
        }
      }

      ctx.effect(function () {
        return function () {
          disposed = true
          if (disposeSlots !== null) {
            try {
              disposeSlots()
            } catch (e) {}
            disposeSlots = null
          }
        }
      }, 'workspace-folders: slots')
    }

    return { inject: [], apply: apply }
  },
})
