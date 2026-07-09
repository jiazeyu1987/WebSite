# Frontend Feature Evidence

## Feature Goal

Win7 展厅客户端按需下载产品媒体资源，显示下载进度，并通过 Win7 native bridge 记录和复用本地 C 盘缓存路径。

## Non-Goals

- 不修改后端发布数据结构，除非 native bridge 明确要求新增字段。
- 不让普通浏览器写入本地 C 盘。
- 不隐藏下载、缓存、路径缺失或打开失败。

## Entry Points

- `src/medical-kiosk.js`
- `src/medical-kiosk.test.js`

## API / Native Contracts

- 现有命令：`win7_native_command {"command":"openReleaseAsset",...}`
- 现有回传：`win7_native_open_result`
- 已扩展：前端可在 `openReleaseAsset` 命令中携带 `localPath`；native 成功打开后在 `win7_native_open_result` 中返回 `localPath`。
- 路径索引：前端使用 `medical-kiosk-win7-attachment-local-paths` 记录 `assetId::contentHash -> localPath`。
- 缺失重试：native 返回 `LOCAL_RELEASE_ASSET_LOCAL_PATH_MISSING` 时，前端清除该路径并重新下载资源。

## BDD Scenarios

- BDD: Win7 首次打开附件按需下载 -> Given 产品附件未缓存 / When 用户点击附件 / Then 页面显示下载进度，请求资源触发 native 写盘，收到本地路径后记录并打开本地文件。
- BDD: Win7 再次打开附件优先本地路径 -> Given 同一附件已有本地路径记录 / When 用户再次点击附件 / Then 页面先发送本地路径查询或打开命令，不重复下载资源。
- BDD: Win7 本地路径缺失后重新下载 -> Given 已记录路径但 native 返回路径不存在 / When 用户再次点击附件 / Then 页面清除旧路径并重新请求资源下载。
- BDD: 视频按需加载 -> Given 用户尚未播放视频 / When 进入产品详情 / Then 不下载视频正文；When 用户播放视频 / Then 才请求对应视频资源并显示加载状态。

## Current Status

Completed. Frontend tests and build passed:

- `npm test -- --run src/medical-kiosk.test.js src/showroom-api.test.js`
- `npm run build`
