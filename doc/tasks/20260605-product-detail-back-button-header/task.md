# 产品详情返回按钮移至顶部

## 任务目标

将产品详情页返回按钮从详情内容区左上方移到页面顶部标题栏左侧，使其出现在用户标注的红色位置，并保持点击后返回当前展柜产品列表的真实用户路径。

## 前序任务检查

- 最近有效任务：`doc/tasks/20260605-product-detail-right-narration-panel/task.md`
- 状态：已完成。
- 结论：不阻塞本次产品详情返回按钮位置调整。

## 里程碑

1. 已完成：确认上一任务已完成，并创建本次任务记录。
2. 已完成：补充 BDD 场景和严格 TDD 的 RED 回归用例。
3. 已完成：将产品详情返回按钮移动到顶部标题栏左侧，移除详情内容区的第二行返回按钮。
4. 已完成：调整 CSS，确保桌面与竖屏/小屏下按钮稳定显示在顶部左侧且不挤压标题。
5. 已完成：运行单测、E2E、构建、证据校验和 closeout preview。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js -t "places the product back button in the title strip instead of the detail body"` 先失败后通过。
- `npm test -- --run src/medical-kiosk.test.js` 通过。
- `npx playwright test tests/kiosk-detail.spec.js --reporter=line` 通过。
- `npm run build` 通过。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-product-detail-back-button-header/frontend-feature-evidence.md` 通过。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-product-detail-back-button-header --mode preview` 通过。

## 当前状态

Completed.

## 完成记录

- 产品详情态的顶部标题栏左侧按钮现在渲染为 `data-back-to-gallery`，使用 `返回展厅` / `Back to hall` 文案和现有返回图标。
- 产品详情内容区不再渲染 `.kiosk-detail__header` 内的第二行返回按钮。
- 点击顶部返回按钮仍通过现有 `backToGallery()` 路径回到当前展柜产品列表。

## 最终验证

- `npm test -- --run src/medical-kiosk.test.js -t "places the product back button in the title strip instead of the detail body"` -> RED 后 PASS。
- `npm test -- --run src/medical-kiosk.test.js` -> PASS，45 tests passed。
- `npx playwright test tests/kiosk-detail.spec.js --reporter=line` -> PASS，3 tests passed。
- `npm run build` -> PASS。
- `npm test -- --run` -> PASS，109 tests passed。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-product-detail-back-button-header/frontend-feature-evidence.md` -> PASS。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-product-detail-back-button-header --mode preview` -> PASS，无删除项、无阻塞。

## Cleanup Keep

- `doc/tasks/20260605-product-detail-back-button-header/frontend-feature-evidence.md`

## 阻塞

无。
