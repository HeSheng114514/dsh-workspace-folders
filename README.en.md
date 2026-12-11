# Workspace folders

A **virtual folder** layer over the DeepSeek Harness workspace list: create folders, put workspaces into them, filter by folder.

- License: GPL-3.0
- Form factor: a DSH Web plugin (Host route + Client panel). There is no desktop build, so there is a single package.
- Where: the sidebar workspace list groups directly; the "Workspace folders" panel page handles management.

## The original workspaces are untouched

Grouping writes one JSON document of the plugin's own (`<DSH_HOME>/workspace-folders/state.json`) holding folder definitions and a workspace-id → folder-id map:

- no workspace directory is moved, renamed or copied
- `$DSH_HOME/storages/workspace.json` (DSH's own workspace registry) is never written
- no session log is added to or rewritten
- deleting a folder only removes that grouping record; directories, sessions and files stay exactly as they were

To check it yourself: put a workspace into a folder, delete the folder, then look at that workspace's `path` and `sessionIds` in `workspace.json` — both are unchanged.

## Install

```bash
# Install a local directory into the DSH profile (linked, so edits apply on refresh)
dsh plugin add /path/to/dsh-workspace-folders
```

Or pick this directory under **Settings → Plugins → Add plugin**. Restart DSH afterwards (the Host half loads at boot).

## Usage

### The sidebar workspace list (the main entry)

**Creating a folder needs no page**: the workspace section header (`Workspace 🔍 ⚙`) gains a **⊞ New folder** icon on its left. Click it and an input opens in place; Enter creates, Esc or an outside click cancels.

- Folders appear **in the list itself**: `▾ Frontend 0` / `▾ Notes 3` with their workspaces under each, then a divider and `▾ Ungrouped 27`
- Click a folder name to **collapse or expand** it (remembered per browser)
- **Drag a workspace onto a folder header** to put it in (the host's rows are already draggable)
- A newly created empty folder shows up at once (`Frontend 0`) and is itself a drop target

### The "Workspace folders" page (management)

Open it from the folder glyph in the sidebar's panel list (after "Free search"):

| Action | Where |
|---|---|
| Create | "New folder" at the top right; type a name and press Enter |
| Rename | "Rename" on a folder card; Enter saves, Esc cancels |
| Delete a folder | "Delete folder" on the card, then confirm with "Delete now" |
| Assign | The folder buttons after "Put in" on each workspace row; "Ungrouped" takes it out |
| Filter | The pill row: All / Ungrouped / each folder |
| Clean stale entries | "Clean stale entries" at the top right |

Changing either surface updates the other immediately.

## How the sidebar grouping works

The host renders that list from another package and **exposes no slot for a grouping header**. The sidebar layer is therefore **presentational**, and does exactly three things:

1. turns the `role="tree"` list into a `flex-direction: column` container
2. inserts folder header buttons into the same flow (marked `data-wf-folder-head`; they are this plugin's own nodes)
3. sets CSS `order` and `display: none` (when collapsed) on the host's own `groupSection` elements

**No node is moved or cloned and the host's React tree is untouched**, so the host's drag, click and context menu keep working. `order` defaults to `0`; unloading the plugin — or the last folder going away — clears every `order`, `display` and inserted header, putting the list back exactly as the host made it (verified: with zero folders the `class`, `display` and child count are fully restored).

A `MutationObserver` repaints after the host re-renders; writes carrying this layer's own marker do not re-trigger it.

> **Compatibility note**: containers are located by `[role="tree"]` containing `[data-row-key^="workspace:"]`, with the host class names `GAkraW_list` / `GAkraW_headerActions` as a fast path. Workspace rows are addressed by their stable `data-row-key`. If a future release switches that list to virtual scrolling or renames those classes, the grouping falls back to the host's own layout instead of leaving broken UI (sidebar grouping simply becomes unavailable).

## Agent side

The same capability is the `workspace_folders` tool, sharing one Host implementation (`applyAction`) with the page — not two code paths:

```
workspace_folders(action="list")
workspace_folders(action="create", name="Frontend")
workspace_folders(action="assign", workspaceId="demo-app", folderId="Frontend")
workspace_folders(action="unassign", workspaceId="demo-app")
workspace_folders(action="rename", id="Frontend", newName="Web")
workspace_folders(action="delete", id="Frontend")
workspace_folders(action="prune")
```

`workspaceId` accepts an id, an absolute path, or the exact title; `folderId` accepts an id or a name.

## Data and boundaries

- Host routes: `GET /workspace-folders/state`, `POST /workspace-folders/state` (same-origin only; cross-origin is 403)
- Writes replace the document atomically (temp file + rename) and are serialized per path, so two fast clicks cannot drop each other's write
- A corrupt or hand-edited file degrades to an empty state by skipping bad entries instead of breaking the page
- Removing the plugin leaves the state file in place; reinstalling picks the same grouping up again
- Folder names are capped at 60 characters; duplicates (case-insensitive) are rejected

## Development

```
index.js            Host half: state document, /workspace-folders/state routes, workspace_folders tool
client.js           Client half: sidebar entry, panel page, sidebar tree grouping layer, dictionaries, styles
cordis.patch.yml    bundle patch (one insert row)
locale/zh.json      title and description shown in the plugin list
locale/en.json
docs/DETAIL*.md     detail-page feature image notes
icon.svg            plugin icon
```

There is no build step: edit and refresh. Host-half changes need a DSH restart.

## License

GPL-3.0, see [LICENSE](LICENSE).
