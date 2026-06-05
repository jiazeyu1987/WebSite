# 产品详情右侧讲解栏布局

## 任务目标

将展柜产品详情页的讲解内容从左侧产品详情区拆出，改为与展柜主页讲解页一致的左右排布：左侧只展示产品详情，右侧独立展示讲解栏，并将讲解播放按钮放入右侧讲解栏内。

## 里程碑

1. 已完成：确认上一任务已完成，并创建本次任务记录。
2. 已完成：补充 BDD 场景和严格 TDD 的 RED 回归用例。
3. 已完成：调整产品详情 DOM 结构，使讲解栏位于右侧栏，产品详情左侧不包含讲解控件或讲解文案。
4. 已完成：调整 CSS，使产品详情页在桌面端保持左右两列排布，并保持小屏/竖屏可用。
5. 已完成：运行单测、E2E、构建和证据校验。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js -t "places product details on the left and narration in the right-side panel"` 先失败后通过。
- `npm test -- --run src/medical-kiosk.test.js` 通过。
- `npx playwright test tests/kiosk-detail.spec.js --reporter=line` 通过。
- `npm run build` 通过。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-product-detail-right-narration-panel/frontend-feature-evidence.md` 通过。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-product-detail-right-narration-panel --mode preview` 通过。

## 当前状态

已完成。

## 完成记录

- 产品详情页新增 `data-product-detail-main` 左侧详情区与 `data-product-detail-narration-panel` 右侧讲解区。
- 左侧详情区不再渲染产品讲解稿，不包含播放按钮；右侧讲解栏保留语言切换、静音、讲解文本和播放/暂停按钮。
- 桌面端真实浏览器路径确认左右排布；窄屏/竖屏沿用堆叠布局避免挤压。

## 最终验证

- `npm test -- --run src/medical-kiosk.test.js -t "places product details on the left and narration in the right-side panel"` -> PASS。
- `npm test -- --run src/medical-kiosk.test.js` -> PASS，43 tests passed。
- `npx playwright test tests/kiosk-detail.spec.js --reporter=line` -> PASS，3 tests passed。
- `npm run build` -> PASS。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-product-detail-right-narration-panel/frontend-feature-evidence.md` -> PASS。
- `npm test -- --run` -> PASS，107 tests passed。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-product-detail-right-narration-panel --mode preview` -> PASS，无删除项、无阻塞。

## Cleanup Keep

- `doc/tasks/20260605-product-detail-right-narration-panel/frontend-feature-evidence.md`
