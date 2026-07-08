# Win7 展厅附件缓存后打开修复

## 任务目标

- 修复 Win7 展厅客户端加载 Website 前台时，文档、视频等附件点击无反应的问题。
- 点击附件时先请求发布资产 URL，触发 Win7 原生壳镜像缓存，再发送 `openReleaseAsset` 打开本地缓存文件。
- 同一个 `assetId + contentHash` 只下载一次；重复点击或并发双击复用同一个缓存结果。
- 兼容正式发布数据中附件仅提供 `fileId + /admin-api/infra/file/...` URL、没有 `assetId/contentHash` 的资源形态。

## 前置任务检查

- 当前仓库：`D:\ProjectPackage\Website`
- 本任务同步 `D:\ProjectPackage\Website-WindowsClient` 中已通过的附件缓存打开修复。
- 本任务只修改 Website 前台附件点击逻辑、回归测试和任务文档，不写入 IntRuoyi 数据库，不操作正式服务器。

## BDD 场景

BDD: Win7 未缓存附件点击可打开 -> Given Win7 展厅客户端加载 Website 前台且附件尚未缓存 / When 用户点击文档或视频附件 / Then 页面必须先请求附件资产 URL 触发本地缓存，再发送 `openReleaseAsset` 命令打开缓存文件。

BDD: Win7 重复点击同一附件不重复下载 -> Given 同一附件的 `assetId + contentHash` 已在本轮页面会话触发缓存 / When 用户再次点击同一附件 / Then 页面直接发送 `openReleaseAsset` 命令，不再次下载同一资源。

BDD: Win7 并发双击同一未缓存附件只下载一次 -> Given 同一附件首次下载尚未完成 / When 用户连续点击同一附件 / Then 页面只发起一次资产请求，两个点击都在缓存完成后发送打开命令。

BDD: 外部 URL 附件保留发布资产标识 -> Given 产品附件发布为外部文件 URL 且发布文档仍包含 assetId/contentHash / When Win7 客户端点击附件 / Then 前端传给原生命令的附件对象必须保留 assetId/contentHash，不能因 url 存在而丢失本地缓存键。

BDD: 正式服 fileId 附件可打开 -> Given 正式发布文档里的附件只有 fileId 和 infra file URL / When Win7 客户端点击该附件 / Then 前端必须用 fileId 生成 assetId、用资源 URL 生成稳定 contentHash，并先下载缓存再发送 openReleaseAsset。

## 里程碑

1. Completed: 创建任务文档并同步 Win7 附件缓存打开修复。
2. Completed: 添加 RED/GREEN 回归测试覆盖下载、重复点击、并发双击和外部 URL 附件资产标识保留。
3. Completed: 运行 Website 与 WindowsClient 相关测试。
4. Completed: 更新执行日志并提交本任务改动。
5. Completed: 发布 Website 新 dist 到正式服 8083 并验证公开 JS 包含修复。
6. Completed: 发布兼容 fileId + infra file URL 的 Website 新 dist 到正式服 8083。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js`

## 设计约束检查

- 是否引入 fallback/降级/吞异常：否。
- 是否从根因和长期维护角度解决：是，修复未缓存附件无法被 Win7 native 打开，以及正式发布数据缺少 assetId/contentHash 时命令无法构造的根因。
- 是否存在临时补丁或绕过：否。

## 当前状态

completed

## 2026-07-08 LOCAL_RELEASE_ASSET_MISSING 补充修复

- 根因：native 对 `/admin-api/infra/file/{configId}/get/{path}` 的镜像缓存 key 是 `assetId=configId`、`contentHash=admin-api-infra-file-{configId}-{path}`，但前端命令仍使用 `fileId + url`，导致打开时查找了不同目录。
- 处理：Website 前端对 infra file URL 使用和 native 完全一致的 key 生成规则。
- 正式服：已发布 `index-SMzub9Zg.js` 到 `http://172.30.30.57:8083/`。
## 2026-07-08 Win7 reload 镜像写盘补充修复

- 根因：Win7 首次缓存附件时使用 `cache: "force-cache"`，CEF 可能直接命中浏览器缓存，绕过 native response filter，导致只创建了镜像目录但没有写入 `asset.bin`。
- 处理：Win7 首次缓存请求改为 `cache: "reload"`，保证进入 native 响应过滤器写盘；同一页面会话仍用内存 Set/Promise 合并，避免重复点击重复下载。
- 正式服：已发布 `index-DwqLUMV8.js` 到 `http://172.30.30.57:8083/`。