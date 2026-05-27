# 任务: 适配 IntRuoyi 展厅范围化发布接口

## 任务目标

修复 Website 运行时因为缺少 `siteKey` / `stage` 导致的 `SHOWROOM_SITE_SELECTOR_REQUIRED`，适配 IntRuoyi 已改造的范围化公开展厅接口，并重新从 IntRuoyi 发布一版后用真实接口验证 Website 可以加载 active release。

## 前置任务检查

- 最近任务目录：`doc/tasks/20260526-voice-toggle-inside-panel/`
- 最近任务状态：blocked。
- 阻塞原因：旧任务代码已完成，但当前工作区存在多项混合未提交改动，且真实发布运行时接口不可用。
- 本任务处理方式：不回退旧任务改动；本次只修改 Website 展厅接口配置/适配、相关测试和本任务文档，并用 IntRuoyi 重新发布解除真实运行时验证阻塞。

## 影响范围

- `src/showroom-api.js`
- `src/showroom-release-runtime.js`
- `src/showroom-api.test.js`
- `.env.local`
- `doc/tasks/20260527-showroom-scoped-interface-adaptation/**`

## 受保护边界

- 不新增 fallback、mock 成功、静默降级或旧接口兼容绕行。
- 不修改 IntRuoyi 代码；只调用 IntRuoyi 现有发布能力。
- 不向 IntRuoyi 写入非发布所需的业务数据。
- 不提交其他未完成任务或用户改动。

## BDD 场景

BDD: Website 使用显式站点阶段加载发布接口 -> Given Website 运行在真实 IntRuoyi 后端 / When `/showroom` 或 kiosk runtime 启动 / Then 前端必须使用配置的 `siteKey` 和 `stage` 请求 `/showroom/sites/{siteKey}/stages/{stage}/release/current`，且不得访问旧的 `/showroom/release/current`。

BDD: 缺少站点阶段时仍快速失败 -> Given 发布运行时没有可解析的 `siteKey` 或 `stage` / When 前端准备请求公开展厅接口 / Then 请求必须在发出网络请求前失败并显示 `SHOWROOM_SITE_SELECTOR_REQUIRED`。

BDD: 重新发布后 Website 可读取 active release -> Given IntRuoyi 已为目标 `siteKey/stage` 完成一次发布 / When Website 调用范围化 release current / Then 返回 `200` 与当前 release 元数据，并且 Website 真实运行时不再因为站点选择器缺失失败。

## 里程碑

1. 已完成: 创建任务文档并记录 BDD 场景。
2. 已完成: 复现旧无 scope 接口与旧 website-config 投影在 IntRuoyi 当前合同下失败。
3. 已完成: 写失败测试覆盖 direct config 走 scoped release 文档链，以及真实 manifest ordering 差异。
4. 已完成: 最小修改 Website 配置/适配代码。
5. 已完成: 触发 IntRuoyi 重新发布并验证 scoped release current。
6. 已完成: 运行回归、构建、真实浏览器验证、证据校验和收尾预览。

## 预期验证

- RED: `npm test -- --run src/showroom-api.test.js -t "uses configured public site scope from environment"`
- GREEN: focused test 通过。
- REGRESSION: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/medical-kiosk.test.js`
- BUILD: `npm run build`
- REAL API: `GET http://127.0.0.1:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current`
- PUBLISH: 调用 IntRuoyi 发布接口为 `yingtai-showroom/TEST` 生成新版 release。
- CLOSEOUT: task-closeout-cleanup preview。

## 已完成验证

- PASS: `npm test -- --run src/showroom-api.test.js`
- PASS: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/medical-kiosk.test.js`
- PASS: `npm run build`
- PASS: IntRuoyi `POST /admin-api/showroom/release/publish` 发布 `20260527T082021Z-60d387398364`
- PASS: `GET /showroom/sites/yingtai-showroom/stages/TEST/release/current` 返回新 release
- PASS: live Website API probe 映射 8 个展柜与 scoped asset URL
- PASS: Playwright 打开 `http://127.0.0.1:5188/showroom` 与 `/`，均进入 `data-load-state="ready"`，无 `SHOWROOM_SITE_SELECTOR_REQUIRED`

## 阻塞记录

- 2026-05-27: 首次发布调用时本机只剩约 455 MB 可用物理内存，IntRuoyi JVM native memory allocation failed 并退出；停止 stale `vite build --mode test` 进程并重启后端后，发布重试成功。

## 当前状态

completed

## Cleanup Keep

- `doc/tasks/20260527-showroom-scoped-interface-adaptation/frontend-feature-evidence.md`
- `doc/tasks/20260527-showroom-scoped-interface-adaptation/bug-regression-evidence.md`
