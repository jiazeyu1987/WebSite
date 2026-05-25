# Execution Log: 20260525-company-settings-legacy-migration

BDD: 旧四项本机设置自动迁移 -> Given 浏览器保存旧版四项公司详情设置 / When 应用启动读取设置 / Then 应用不崩溃，自动补入默认 `imageTextFontSize`，并把升级后的五项设置写回 localStorage。

BDD: 非法设置继续失败 -> Given 浏览器保存未知字段或非法数值 / When 应用启动读取设置 / Then 仍抛出 `KIOSK_COMPANY_DETAIL_SETTINGS_INVALID`。

INFO: 前置任务 `20260525-kiosk-product-card-horizontal-fill` 状态为 Completed，提交为 `55355de`。

RED: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"` -> FAIL，expected reason: 有效旧四项设置仍抛出 `KIOSK_COMPANY_DETAIL_SETTINGS_INVALID: imageTextFontSize must be an integer from 1 to 64.`

GREEN: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"` -> PASS

GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS

GREEN: `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line` -> PASS

GREEN: `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js --reporter=line` -> PASS

GREEN: `npm run build` -> PASS

GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260525-company-settings-legacy-migration/bug-regression-evidence.md` -> PASS

GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-company-settings-legacy-migration --mode preview` -> PASS，keep task records/evidence，delete `<none>`，blocked `<none>`，warnings `<none>`。
