# 工作区文件夹 / Workspace folders

给 DeepSeek Harness 的工作区列表加一层**虚拟文件夹**：新建文件夹、把工作区放进去分类管理、按文件夹筛选。

- 许可证：GPL-3.0
- 形态：DSH Web 插件（Host 路由 + Client 面板），无桌面端，因此只有一个包
- 目录：左侧栏工作区列表直接分组；「工作区文件夹」面板页做管理

## 关键点：不影响原工作区

分组只写插件自己的一个 JSON 文档（`<DSH_HOME>/workspace-folders/state.json`），内容是「文件夹定义 + 工作区 id → 文件夹 id」的映射：

- 不移动、不重命名、不复制任何工作区目录
- 不修改 `$DSH_HOME/storages/workspace.json`（DSH 自己的工作区注册表）
- 不新增、不改写会话日志
- 删除文件夹只删这条分组记录，目录、会话与文件全部保持原样

验证方式：把工作区放进文件夹、再删掉文件夹，然后看 `workspace.json` 里该工作区的 `path` 和 `sessionIds` —— 都没变。

## 安装

```bash
# 在 DSH 的 profile 里安装本地目录（link 安装，改代码后刷新页面即生效）
dsh plugin add /path/to/dsh-workspace-folders
```

或在 **设置 → 插件 → 添加插件** 里选择本目录。装完重启 DSH（Host 半边需要重新加载）。

## 用法

### 左侧栏的工作区列表（主入口）

**新建文件夹不用开页面**：工作区标题那一行（`工作区 🔍 ⚙`）最左边有一个 **⊞ 新建文件夹** 图标，点它在原位弹出输入框，回车就建好；Esc 或点外面取消。

- 文件夹直接显示在**工作区列表里**：`▾ 前端 0` / `▾ 笔记 3` 下面就是该文件夹的工作区，往下有分隔线和 `▾ 未分组 27`
- 点文件夹名可以**收起/展开**（折叠状态记在浏览器本地）
- **把一个工作区拖到文件夹标题上**，就放进去了（宿主的工作区行本来就可拖）
- 新建的空文件夹也会立刻出现（`前端 0`），本身就是一个拖放目标

### 「工作区文件夹」页面（管理界面）

左侧栏面板图标里点**工作区文件夹**（文件夹图标，排在「免费搜索」之后）：

| 操作 | 位置 |
|---|---|
| 新建文件夹 | 右上「新建文件夹」，输入名称回车 |
| 重命名 | 文件夹卡片右侧「重命名」，回车保存、Esc 取消 |
| 删除分组 | 文件夹卡片右侧「删除分组」→ 就地确认「确认删除」 |
| 归类工作区 | 每行右侧「放入」后的文件夹名按钮；点「未分组」移出 |
| 筛选 | 顶部胶囊：全部 / 未分组 / 各文件夹 |
| 清理失效条目 | 右上「清理失效条目」，清掉工作区已被删除的残留映射 |

两处任意一处改动，另一处立即同步。

## 左侧列表是怎么分组的

宿主的左侧工作区列表由另一个包渲染，**没有提供可插入分组标题的槽位**。所以左侧分组是**纯展示层**，只做三件事：

1. 把 `role="tree"` 的列表改成 `flex-direction: column`
2. 往同一个流里插入文件夹标题按钮（`data-wf-folder-head` 标记，本插件自己的节点）
3. 给宿主自己的 `groupSection` 元素设置 CSS `order` 与 `display:none`（折叠时）

**不移动节点、不复制行、不改 React 树**，宿主的拖拽、点击、右键菜单全部照旧。`order` 的默认值是 `0`，卸载插件或文件夹清零时会把所有 `order`、`display`、插入的标题全部还原，列表回到宿主原本的样子（已验证：0 个文件夹时 `class`、`display`、子节点数量完全复原）。

宿主重新渲染时用 `MutationObserver` 跟着重绘；自己写入的节点带标记，不会触发自己。

> **兼容性说明**：定位容器优先用 `[role="tree"]` 内含 `[data-row-key^="workspace:"]` 的元素，并用 `GAkraW_list` / `GAkraW_headerActions` 这两个宿主类名做快速命中。工作区行靠 `data-row-key` 定位是稳定的；如果未来版本把该列表改成虚拟滚动或重命名这些类，分组会自动退回宿主原样，不会留下损坏的 UI（但此时左侧分组不可用）。

## 模型侧

同一个能力注册为工具 `workspace_folders`，和界面共用一套 Host 实现（`applyAction`），不是两套逻辑：

```
workspace_folders(action="list")
workspace_folders(action="create", name="前端项目")
workspace_folders(action="assign", workspaceId="demo-app", folderId="前端项目")
workspace_folders(action="unassign", workspaceId="demo-app")
workspace_folders(action="rename", id="前端项目", newName="Web")
workspace_folders(action="delete", id="前端项目")
workspace_folders(action="prune")
```

`workspaceId` 接受 id、绝对路径或工作区标题；`folderId` 接受 id 或名称。

## 数据与边界

- Host 路由：`GET /workspace-folders/state`、`POST /workspace-folders/state`（同源校验，只收当前 Host 的请求；跨源 403）
- 写入是「临时文件 + rename」的原子替换，并按路径串行化，连续点两下不会互相覆盖
- 状态文件损坏或被手改成不合法结构时，读取会退回空状态并跳过坏条目，不会让面板打不开
- 卸载插件后状态文件留在原处；重新安装即可继续用同一份分组
- 文件夹名上限 60 字符；同名（大小写不敏感）会被拒绝

## 开发

```
index.js            Host 半边：状态文档、/workspace-folders/state 路由、workspace_folders 工具
client.js           Client 半边：侧栏入口、面板页、左侧树分组层、中英字典与样式
cordis.patch.yml    bundle patch（一行 insert）
locale/zh.json      插件列表里显示的标题与描述
locale/en.json
docs/DETAIL*.md     插件详情页配图说明
icon.svg            插件图标
```

没有构建步骤，改完直接刷新页面即可（Host 半边改动需要重启 DSH）。

## 许可证

GPL-3.0，见 [LICENSE](LICENSE)。
