# 任务: 测试服展厅媒体加载失败排查

## 任务目标

排查测试服务器展厅 `http://172.30.30.58:8083/` 中公司图片、产品图片和声音加载失败的原因，确认是资源 URL、发布包内容、静态服务配置、浏览器缓存、release runtime 同步流程，还是测试服部署状态导致，并在修复前留下可复现证据。

## 里程碑

- [x] M1: 建立任务记录并确认前序有效任务不阻塞。
- [x] M2: 获得当前任务对测试环境只读排障与 Playwright 复现的明确授权。
- [x] M3: 使用真实浏览器路径复现公司图片、产品图片和声音加载状态。
- [x] M4: 补充失败回归证据或确定缺失前置条件并记录 RED 证据。
- [x] M5: 完成 GREEN / REGRESSION 验证。
- [x] M6: 记录根因、验证证据、风险范围，完成任务收尾。

## BDD 场景

BDD: 测试服展厅媒体资源加载 -> Given 用户打开测试服务器展厅 `http://172.30.30.58:8083/` / When 页面进入公司介绍或产品展示内容 / Then 公司图片、产品图片和声音资源应成功加载并返回正确 MIME，不应出现 404、403、跨域失败、空响应、错误缓存或 release 资源缺失。

## 预期验证

- REPRO: 仅在获得当前任务明确授权后，用 Playwright 打开测试服务器展厅真实页面，记录页面状态、控制台错误、失败请求、媒体节点数量和截图。
- CHECK: 仅在获得当前任务明确授权后，检查入口 HTML、JS/CSS、release current、manifest、抽样图片和音频资源的 HTTP 状态、MIME 与内容长度。
- RED: 在本地或授权测试环境上补充能稳定复现媒体失败的回归测试，并先观察失败。
- GREEN: 最小修复后运行目标测试通过。
- REGRESSION: 运行受影响的 Website 媒体加载相关测试和真实浏览器验证。

## 当前状态

Status: Completed.

Completed: 已确认测试服 `http://172.30.30.58:8083/` 和 `http://172.30.30.58:8083/showroom` 的公司图片、产品图片与声音资源本身未失效。入口、release/current、manifest、抽样公司图片/音频和产品图片/音频均返回 200，MIME 与长度匹配。真实浏览器复现显示根路径首次进入时会先同步当前 release 的 491 个媒体资源，下载量约 581 MB；同步期间页面处于 `kiosk-loading`，无图片和音频节点，因此表现为媒体加载失败。同步完成后公司图片、产品图片均可见，点击公司/产品播放后音频进入 `canplay`、`playing`、`play-resolved`。本次未修改生产代码、未重启、未发布、未写测试服数据。

## Current Status

Completed: Evidence collected and task closed. Test server media resources are available; the observed failure is the cold-start full release synchronization delay before the kiosk enters ready state.

## 根因

测试服当前 release 为 `20260530T125940Z-cdf9733a057e-609cb4c53071`，包含 161 个文档、491 个媒体资源，`installBytes=580968033`。根路径 kiosk 启动时会先通过 release runtime 同步并校验整包媒体资源，完成后才进入 `ready` 并渲染图片/可播放声音。首次进入、清缓存后进入或客户端本地 release 状态被重置时，用户会在同步完成前看到 loading，页面还没有公司/产品图片和音频节点，所以看起来像“图片、声音加载失败”。实际测试服资源、路径、MIME、内容长度和浏览器播放链路均正常。

## 验证结果

- `Invoke-WebRequest http://172.30.30.58:8083/` -> `200 text/html`。
- `Invoke-RestMethod http://172.30.30.58:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> release `20260530T125940Z-cdf9733a057e-609cb4c53071`，`assetCount=491`，`installBytes=580968033`。
- manifest 统计：`audio=322`、`image=169`。
- 抽样资源 `company-home-image`、`company-audio-zh`、`company-audio-en`、`product-252-preview`、`product-252-audio-zh/en`、`product-254-preview` 等均返回 200，Content-Type 和 Content-Length 与 manifest 一致。
- Playwright 根路径 3 秒：`data-screen=kiosk-loading`、`loadState=loading`、`imageCount=0`。
- Playwright 根路径 ready：约 18 秒进入 `loadState=ready`，`imageCount=7`、`loadedImages=7`，无控制台错误、无 4xx/5xx 响应。
- Playwright `/showroom`：公司 landing `loadedImages=4/4`，公司详情播放后音频触发 `canplay`、`playing`、`play-resolved`。
- Playwright kiosk 公司详情：`loadedImages=8/8`，公司音频播放成功。
- Playwright kiosk 产品展柜：`productCards=23`，`loadedImages=27/27`。
- Playwright kiosk 产品详情：`loadedImages=7/7`，产品音频播放成功。

## 阻塞

None currently.

## Cleanup Keep

- doc/tasks/20260601-test-showroom-media-load-failed/bug-regression-evidence.md
- doc/tasks/20260601-test-showroom-media-load-failed/test-loading-3s.png
- doc/tasks/20260601-test-showroom-media-load-failed/test-ready.png
- doc/tasks/20260601-test-showroom-media-load-failed/test-showroom-landing-ready.png
- doc/tasks/20260601-test-showroom-media-load-failed/test-showroom-company-detail.png
- doc/tasks/20260601-test-showroom-media-load-failed/test-showroom-company-after-play.png
- doc/tasks/20260601-test-showroom-media-load-failed/test-kiosk-home-ready.png
- doc/tasks/20260601-test-showroom-media-load-failed/test-kiosk-company-detail.png
- doc/tasks/20260601-test-showroom-media-load-failed/test-kiosk-company-after-play.png
- doc/tasks/20260601-test-showroom-media-load-failed/test-kiosk-product-gallery.png
- doc/tasks/20260601-test-showroom-media-load-failed/test-kiosk-product-detail.png
- doc/tasks/20260601-test-showroom-media-load-failed/test-kiosk-product-after-play.png
