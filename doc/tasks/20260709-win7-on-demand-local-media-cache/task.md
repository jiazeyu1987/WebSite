# Win7 按需媒体下载与本地路径缓存

## 任务目标

将 Win7 展厅客户端的大媒体资源加载策略调整为按需请求：用户进入产品详情、播放视频或打开附件时才请求对应资源；请求期间显示加载进度；首次加载完成后由 Win7 原生客户端缓存到本地 C 盘目录并返回路径；后续优先查询已记录路径，路径无效或缺失时再重新请求资源。

## 经验门禁

- PowerShell/Windows 命令：已读取 IntRuoyi `docs/powershell-memory.md`，命令不使用 `&&`，中文读写显式 UTF-8。
- 前端功能交付：已读取 `frontend-feature-delivery` 与 `frontend-contract.md`，按 BDD + 严格 TDD 执行。
- Win7 原生边界：浏览器前端不能直接写 C 盘文件；本任务只能通过现有或扩展后的 Win7 native bridge 协议触发写盘、获取本地路径和打开文件。
- No fallback：不使用 mock 成功、不静默忽略下载/缓存/打开失败；缺少 native path 协议时必须显式失败并记录阻塞。

## 设计约束检查

- 是否引入 fallback/降级/吞异常：否；资源缺失、下载失败、本地路径失效都必须显示明确状态。
- 是否从根因和长期维护角度解决：是；目标是把大资源从首屏全量预取拆成按需加载与可追踪本地缓存契约。
- 是否存在临时补丁或绕过：否。

## BDD 场景

- BDD: Win7 首次打开附件按需下载 -> Given 产品附件未缓存 / When 用户点击附件 / Then 页面显示下载进度，请求资源触发 native 写盘，收到本地路径后记录并打开本地文件。
- BDD: Win7 再次打开附件优先本地路径 -> Given 同一附件已有本地路径记录 / When 用户再次点击附件 / Then 页面先发送本地路径查询/打开命令，不重复下载资源。
- BDD: Win7 本地路径缺失后重新下载 -> Given 已记录路径但 native 返回路径不存在 / When 用户再次点击附件 / Then 页面清除旧路径并重新请求资源下载。
- BDD: 视频按需加载 -> Given 用户尚未播放视频 / When 进入产品详情 / Then 不下载视频正文；When 用户播放视频 / Then 才请求对应视频资源并显示加载状态。

## 里程碑

- [x] 建立任务文档与经验门禁。
- [x] 核对现有 Win7 native bridge 对本地路径、进度、写盘的支持边界。
- [x] 补充 RED 测试覆盖按需下载、进度、本地路径优先、路径失效重试。
- [x] 实现最小前端协议与 UI 状态。
- [x] 运行验证并按提交边界提交。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js`
- 必要时补充 `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js`
- `npm run build`

## 当前状态

已完成：前端附件打开改为点击后按需下载并显示进度；native 返回 `localPath` 后写入 `localStorage` 路径索引；再次打开同一附件时优先发送 `localPath`，native 返回本地路径缺失时清除旧索引并重新下载。Release runtime 的 deferred 模式已停止 ready 后后台全量缓存 assets，避免启动后继续拉视频和大附件。

## 最终验证

- GREEN: `npm test -- --run src/medical-kiosk.test.js src/showroom-api.test.js` -> PASS，123 passed。
- GREEN: `npm run build` -> PASS，生成 `dist/assets/index-B4q8uOAb.js` 与 `dist/assets/index-Dfm0d3FS.css`。
- Native 验证见 `D:\ProjectPackage\Website-WindowsClient\doc\tasks\20260709-win7-on-demand-local-media-cache\execution-log.md`。
