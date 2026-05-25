# Execution Log: 20260525-company-detail-image-text-slider

BDD: 设置图片文字大小 -> Given 用户进入公司详情并打开设置面板 / When 调整图片文字大小 slider / Then 顶部标题条 `[data-active-category-title]` 的 computed font-size 实时更新。

BDD: 文字大小下限为 1 -> Given 设置面板已打开 / When 查看所有文字大小 slider / Then 标题、卡片标题、详情正文、图片文字大小 slider 的 min 都为 `1`。

BDD: 旧本机设置可明确失败 -> Given 浏览器保存的是旧版本四项设置 / When 应用启动 / Then 因缺少新增图片文字大小设置而暴露 `KIOSK_COMPANY_DETAIL_SETTINGS_INVALID`，不静默补默认值。

INFO: 前置任务 `20260525-company-detail-settings-panel` 状态为 Completed，提交为 `c4ed791`。

RED: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"` -> FAIL，expected reason: 设置面板仍只有 4 个 slider，缺少 `imageTextFontSize`，无法调整顶部标题条文字大小。

RED: `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line` -> FAIL，expected reason: `[data-company-setting-slider]` 仍为 4 个而不是 5 个。

GREEN: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"` -> PASS。

GREEN: `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line` -> PASS。

GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS。

GREEN: `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-company-detail-image-fill.spec.js --reporter=line` -> PASS。

GREEN: `npm run build` -> PASS。

GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-company-detail-image-text-slider/frontend-feature-evidence.md` -> PASS。

GREEN: `npm test -- --run` -> PASS。

GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-company-detail-image-text-slider --mode preview` -> PASS，delete `<none>`、blocked `<none>`、warnings `<none>`。
