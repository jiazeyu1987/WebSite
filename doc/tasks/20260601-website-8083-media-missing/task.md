# 任务: 排查 Website 8083 图片与声音不可见

## 任务目标

排查 `http://172.30.30.57:8083/` 中 Website 图片和声音无法看到/播放的原因，明确是前端逻辑、静态资源路径、浏览器缓存、发布包数据，还是服务部署状态导致，并在有必要修改代码前先留下可复现证据。

## 里程碑

- [x] M1: 建立任务记录并确认前序有效任务不阻塞。
- [x] M2: 使用真实浏览器路径复现页面图片和声音加载状态。
- [x] M3: 检查资源请求、服务返回、发布包/构建产物和本地代码配置。
- [x] M4: 记录根因、影响范围和后续修复/部署建议。

## BDD 场景

BDD: Website 8083 展示媒体资源 -> Given 用户打开 `http://172.30.30.57:8083/` / When 页面进入展厅或产品展示路径 / Then 图片资源应返回可渲染的图片响应，声音资源应返回可播放的音频响应，不应出现 404、空响应、错误 MIME 或 release 数据缺失。

## 预期验证

- REPRO: 使用浏览器打开 `http://172.30.30.57:8083/` 并记录页面可见状态、控制台错误和资源加载结果。
- CHECK: 使用 HTTP 请求检查入口 HTML、JS/CSS、图片和音频资源返回状态、MIME、内容长度。
- REGRESSION: 若需要代码修复，先补充失败测试，再执行最小修复和目标回归。

## 当前状态

Completed: 已确认 `http://172.30.30.57:8083/` 的入口 HTML、主 JS/CSS、按钮图标、release current、manifest、website-index 文档及抽样图片/音频资源均正常返回。真实浏览器复现显示页面在首次进入时先同步当前 release 的 503 个媒体资源，下载量约 667 MB；同步期间页面处于 `kiosk-loading`，无图片和音频节点，用户会看到只有加载动画。同步完成后页面进入 `ready`，公司图片自然尺寸 `2343x1642`，7/7 张图片已加载；音频资源请求返回 `200 audio/wav`。本次未修改生产代码。

## 阻塞

None.

## 根因

当前 Website 根路径进入 `createMedicalKioskApp`，启动时会执行 release runtime。若本地没有有效 active release 或客户端状态版本触发清理，runtime 会先完整下载并校验 release 文档和全部媒体资产，完成后才调用 `onActiveConfig` 让页面进入 `ready`。当前测试 release 为 `20260528T052343Z-5b7c372eda20`，`installBytes=667755018`，包含 165 个文档与 503 个媒体资源，其中 330 个音频、173 个图片。首次同步期间媒体尚未渲染，因此表现为图片和声音暂时看不到/听不到。

## 验证结果

- `Invoke-WebRequest http://172.30.30.57:8083/` -> `200 text/html`。
- `Invoke-WebRequest http://172.30.30.57:8083/assets/index-D1mSjGO0.js` -> `200 application/javascript`。
- `Invoke-WebRequest http://172.30.30.57:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> `200 application/json`，release `20260528T052343Z-5b7c372eda20`。
- manifest 抽样资源：`company-home-image image/jpeg 644972`、`company-audio-zh audio/wav 6836546`、`product-253-preview image/png 1510017` 均返回 200 且长度与 manifest 一致。
- Playwright 真实路径：3 秒时 `loadState=loading`、`screen=kiosk-loading`、`imageCount=0`；20 秒时 `loadState=ready`、`imageCount=7`、`loadedImages=7`、无控制台错误、无失败请求。
- 证据截图：`doc/tasks/20260601-website-8083-media-missing/evidence-loading-3s.png`、`doc/tasks/20260601-website-8083-media-missing/evidence-ready.png`。

## Cleanup Keep

- doc/tasks/20260601-website-8083-media-missing/bug-regression-evidence.md
- doc/tasks/20260601-website-8083-media-missing/evidence-loading-3s.png
- doc/tasks/20260601-website-8083-media-missing/evidence-ready.png
