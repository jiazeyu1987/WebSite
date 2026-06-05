# 产品详情页隐藏右上角标题栏按钮

## 任务目标

在产品详情页中隐藏标题栏右侧的展厅切换按钮，只保留左侧返回按钮；点击左侧按钮仍应返回上一级页面。

## 前序任务检查

- 最近有效任务：`doc/tasks/20260605-product-detail-back-button-header/task.md`
- 状态：已完成。
- 结论：不阻塞本次产品详情页标题栏按钮清理。

## 里程碑

1. 已完成：创建本次任务记录并确认前序任务已完成。
2. 已完成：补充 BDD 场景和严格 TDD 的 RED 回归用例。
3. 已完成：修改产品详情页标题栏渲染逻辑，隐藏右上角按钮。
4. 已完成：运行单测、E2E、构建与证据校验。
5. 已完成：更新任务状态并执行收尾清理预览。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js -t "hides the title-strip next button on product detail while keeping back navigation"` 先失败后通过。
- `npm test -- --run src/medical-kiosk.test.js` 通过。
- `npx playwright test tests/kiosk-detail.spec.js --reporter=line` 通过。
- `npm run build` 通过。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-product-detail-hide-right-title-button/frontend-feature-evidence.md` 通过。

## 当前状态

Completed.

## 完成记录

- 产品详情页在 `data-swipe-header` 内只渲染左侧 `data-back-to-gallery` 返回按钮。
- 右侧 `data-shift-category="1"` 按钮在产品详情态不再渲染。
- 点击左侧返回按钮仍通过现有 `backToGallery()` 路径返回当前展柜产品列表。

## 最终验证

- `npm test -- --run src/medical-kiosk.test.js -t "hides the title-strip next button on product detail while keeping back navigation"` -> RED 后 PASS。
- `npm test -- --run src/medical-kiosk.test.js` -> PASS，46 tests passed。
- `npm test -- --run` -> PASS，110 tests passed。
- `npx playwright test tests/kiosk-detail.spec.js --reporter=line` -> PASS，3 tests passed。
- `npm run build` -> PASS。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-product-detail-hide-right-title-button/frontend-feature-evidence.md` -> PASS。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-product-detail-hide-right-title-button --mode preview` -> PASS，keep task/execution-log，delete evidence，blocked <none>。
