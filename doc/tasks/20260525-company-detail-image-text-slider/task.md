# 任务：公司详情设置增加图片文字大小 Slider

## 任务目标

- 在现有公司详情设置面板中新增一个 slider，用于调整截图中顶部图片/标题区域文字大小，即 `[data-active-category-title]` 的 `首页`、展厅名称等标题文字。
- 将所有文字大小 slider 的下限统一改为 `1`。
- 保持语音音量 slider 的范围不变，仍为 `0-100`。
- 设置继续保存到浏览器本机，刷新或重新进入页面后生效。

## 前置任务检查

- 最近相关任务：`20260525-company-detail-settings-panel`。
- 前置任务状态：Completed。
- 结论：前置任务已完成并提交为 `c4ed791`，本任务在其设置面板基础上扩展。

## 范围

- `src/medical-kiosk.js`
- `src/medical-kiosk.css`
- `src/medical-kiosk.test.js`
- `tests/kiosk-gallery.spec.js`
- `doc/tasks/20260525-company-detail-image-text-slider/**`

## 非目标

- 不修改后端 API、release contract、IntRuoyi 数据或 `/showroom` 独立页面。
- 不新增 fallback、mock 成功路径或静默降级。
- 不改变公司详情字段来源、路由或播放按钮语义。

## BDD 场景

- BDD: 设置图片文字大小 -> Given 用户进入公司详情并打开设置面板 / When 调整图片文字大小 slider / Then 顶部标题条 `[data-active-category-title]` 的 computed font-size 实时更新。
- BDD: 文字大小下限为 1 -> Given 设置面板已打开 / When 查看所有文字大小 slider / Then 标题、卡片标题、详情正文、图片文字大小 slider 的 min 都为 `1`。
- BDD: 旧本机设置可明确失败 -> Given 浏览器保存的是旧版本四项设置 / When 应用启动 / Then 因缺少新增图片文字大小设置而暴露 `KIOSK_COMPANY_DETAIL_SETTINGS_INVALID`，不静默补默认值。

## 里程碑

- [x] M1：建立任务记录，确认前置任务完成并记录 BDD 场景。
- [x] M2：先补 RED 测试，证明新 slider 不存在且文字 slider 下限仍不是 `1`。
- [x] M3：最小实现图片文字大小设置、CSS 变量和设置面板 slider。
- [x] M4：运行定向单测、E2E、构建和证据校验。
- [x] M5：执行 closeout 预览，验证通过后单独提交本任务改动。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"`
- `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line`
- `npm test -- --run src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-company-detail-image-fill.spec.js --reporter=line`
- `npm run build`
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-company-detail-image-text-slider/frontend-feature-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-company-detail-image-text-slider --mode preview`

## Cleanup Keep

- `doc/tasks/20260525-company-detail-image-text-slider/frontend-feature-evidence.md`

## 当前状态

- 状态：completed
- 已完成：
  - 已建立任务记录。
  - 已确认前置公司详情设置任务完成。
  - 已记录 BDD 场景。
  - 已补充 RED 测试，证明设置面板仍只有 4 个 slider，缺少 `imageTextFontSize`。
  - 已新增 `imageTextFontSize` slider，应用到顶部标题条 `[data-active-category-title]`。
  - 已将文字大小 slider 的下限统一改为 `1`，语音音量 slider 仍为 `0-100`。
  - 已通过定向单测、定向 Playwright、`src/medical-kiosk.test.js`、公司详情相关 Playwright 回归和生产构建。
  - 已通过 frontend feature evidence 校验和全量 Vitest。
  - 已完成 closeout 预览，结果为 delete `<none>`、blocked `<none>`、warnings `<none>`。
- 阻塞与影响：
  - 暂无阻塞。

## 最终验证

- PASS: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"`
- PASS: `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line`
- PASS: `npm test -- --run src/medical-kiosk.test.js`
- PASS: `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-company-detail-image-fill.spec.js --reporter=line`
- PASS: `npm run build`
- PASS: `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-company-detail-image-text-slider/frontend-feature-evidence.md`
- PASS: `npm test -- --run`
- PASS: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-company-detail-image-text-slider --mode preview`
