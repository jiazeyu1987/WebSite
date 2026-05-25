# 任务：公司详情设置面板与 Slider 控制

## 任务目标

- 在根路径 `/` 的 kiosk 公司详情面板增加设置按钮。
- 点击设置按钮后，在公司详情面板内弹出设置面板。
- 设置面板使用 slider 调整公司详情标题文字大小、信息卡标题文字大小、信息卡正文文字大小和语音音量。
- 设置保存到浏览器本机，刷新页面或重新进入公司详情后继续生效。

## 前置任务检查

- 最近同仓任务：`20260525-kiosk-portrait-product-card-ratio`。
- 前置任务状态：Completed。
- 处理结果：前置任务已 closeout 预览并单独提交为 `70e7bdf`，不阻塞本任务。

## 范围

- `src/medical-kiosk.js`
- `src/medical-kiosk.css`
- `src/medical-kiosk.test.js`
- 必要的 kiosk Playwright 回归测试
- `doc/tasks/20260525-company-detail-settings-panel/**`

## 非目标

- 不修改后端 API、release contract、IntRuoyi 数据或 `/showroom` 独立页面。
- 不新增 fallback、mock 成功路径或静默降级。
- 不改变现有公司详情字段来源、路由或播放按钮语义。

## BDD 场景

- BDD: 打开公司详情设置面板 -> Given 用户进入公司详情 / When 点击设置按钮 / Then 弹出包含四个 slider 的设置面板。
- BDD: 文字大小实时生效并保存 -> Given 设置面板已打开 / When 调整三个文字 slider / Then 标题、卡片标题、详情正文 computed font-size 更新且刷新后保持。
- BDD: 语音音量实时生效 -> Given 公司详情语音可播放 / When 调整音量 slider / Then 当前 audio.volume 和后续 audio.volume 使用该值。

## 里程碑

- [x] M1：建立任务记录，确认前置任务完成并记录 BDD 场景。
- [x] M2：先补 RED 测试，证明公司详情设置按钮、slider、持久化和音量控制尚不存在。
- [x] M3：最小实现设置状态、设置面板、CSS 变量和 slider 输入事件。
- [x] M4：将音量设置应用到当前和后续 audio controller，并保持无 fallback 语义。
- [x] M5：运行定向单测、E2E、构建和证据校验。
- [x] M6：执行 closeout 预览，验证通过后单独提交本任务改动。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"`
- `npm test -- --run src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-company-detail-image-fill.spec.js --reporter=line`
- `npm run build`
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-company-detail-settings-panel/frontend-feature-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-company-detail-settings-panel --mode preview`

## Cleanup Keep

- `doc/tasks/20260525-company-detail-settings-panel/frontend-feature-evidence.md`

## 当前状态

- 状态：completed
- 已完成：
  - 已建立任务记录。
  - 已确认前置任务完成并单独提交。
  - 已记录 BDD 场景。
  - 已补充单测和 Playwright RED，覆盖设置按钮、四个 slider、文字设置持久化、音量应用和失败暴露。
  - 已实现公司详情设置按钮、设置面板、四个 slider、本机持久化、CSS 变量实时更新和 audio volume 写入。
  - 已通过公司详情设置定向单测。
  - 已通过 `src/medical-kiosk.test.js` 全量单测、公司详情相关 Playwright 回归、产品详情 Playwright 回归和生产构建。
  - 已通过全量 Vitest 和 frontend feature evidence 校验。
  - 已启动本地 Vite dev server 并确认 `http://127.0.0.1:4175/` 返回 200。
  - 已完成 closeout 预览，结果为 delete `<none>`、blocked `<none>`、warnings `<none>`。
- 阻塞与影响：
  - 暂无阻塞。

## 最终验证

- PASS: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"`
- PASS: `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line`
- PASS: `npm test -- --run src/medical-kiosk.test.js`
- PASS: `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-company-detail-image-fill.spec.js --reporter=line`
- PASS: `npx playwright test tests/kiosk-detail.spec.js --reporter=line`
- PASS: `npm run build`
- PASS: `npm test -- --run`
- PASS: `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-company-detail-settings-panel/frontend-feature-evidence.md`
- PASS: 本地 Vite dev server `http://127.0.0.1:4175/` HTTP 200。
- PASS: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-company-detail-settings-panel --mode preview`
