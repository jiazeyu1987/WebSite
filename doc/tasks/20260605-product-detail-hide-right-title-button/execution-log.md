SETUP: 前序最近有效任务 `doc/tasks/20260605-product-detail-back-button-header/task.md` 已标记完成，不阻塞本次产品详情页标题栏按钮清理。

BDD: 产品详情页仅保留左侧返回按钮 -> Given 用户进入某个展柜产品详情页；When 页面渲染完成；Then 标题栏右侧的展厅切换按钮不应显示，左侧返回按钮仍可返回上一级页面。

RED: `npm test -- --run src/medical-kiosk.test.js -t "hides the title-strip next button on product detail while keeping back navigation"` -> FAIL, 产品详情标题栏右侧的 `data-shift-category="1"` 按钮仍被渲染。

GREEN: `npm test -- --run src/medical-kiosk.test.js -t "hides the title-strip next button on product detail while keeping back navigation"` -> PASS。

GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS，46 tests passed。

GREEN: `npm test -- --run` -> PASS，110 tests passed。

GREEN: `npx playwright test tests/kiosk-detail.spec.js --reporter=line` -> PASS，3 tests passed。

GREEN: `npm run build` -> PASS。

GREEN: `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-product-detail-hide-right-title-button/frontend-feature-evidence.md` -> PASS。

CLOSEOUT_PREVIEW: `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-product-detail-hide-right-title-button --mode preview` -> PASS，keep task/execution-log，delete evidence，blocked <none>。
