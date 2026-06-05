# 产品详情页左侧返回按钮修复

## 任务目标

修复产品详情页标题栏左侧返回按钮点击后未返回上一级页面的问题；点击后应关闭产品详情，回到当前展柜产品列表。

## 前序任务检查

- 最近有效任务：`doc/tasks/20260605-product-detail-hide-right-title-button/task.md`
- 状态：已完成。
- 结论：不阻塞本次产品详情页返回按钮修复。

## 里程碑

1. 已完成：创建本次任务记录并确认前序任务已完成。
2. 已完成：已复现返回按钮点击不生效的问题，补充 BDD 场景和 RED 回归用例。
3. 已完成：定位根因并实现最小修复。
4. 已完成：运行单测、E2E、构建与证据校验。
5. 已完成：更新任务状态并执行收尾清理。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js -t "keeps the title-strip product back button out of swipe capture so browser clicks return to the active hall"` 先失败后通过。
- `npx playwright test tests/kiosk-gallery.spec.js --grep "returning from product detail restores" --reporter=line` 先失败后通过。
- `npm test -- --run src/medical-kiosk.test.js` 通过。
- `npx playwright test tests/kiosk-detail.spec.js --reporter=line` 通过。
- `npm run build` 通过。
- `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260605-product-detail-back-button-return-fix/bug-regression-evidence.md` 通过。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-product-detail-back-button-return-fix/frontend-feature-evidence.md` 通过。

## 当前状态

Completed.

## Current Status

completed

## 阻塞与影响

- 已恢复：用户重新要求修复产品详情标题栏左侧返回按钮点击不返回的问题。
- 影响：继续按本任务单独修复和单独提交，不混入无关改动。

## 完成记录

- 根因：产品详情标题栏返回按钮位于 `data-swipe-header` 内，但标题栏滑动捕获只排除了 `[data-shift-category]`，未排除 `[data-back-to-gallery]`，真实浏览器点击会被 pointer capture 干扰。
- 修复：标题栏 `pointerdown` 对 `[data-shift-category], [data-back-to-gallery]` 均不启动滑动捕获。
- 回归：新增单测覆盖返回按钮不进入标题栏滑动捕获，并断言点击后回到当前展柜产品列表。

## 最终验证

- `npm test -- --run src\medical-kiosk.test.js -t "keeps the title-strip product back button out of swipe capture so browser clicks return to the active hall"` -> RED 后 PASS。
- `npx playwright test tests/kiosk-gallery.spec.js --grep "returning from product detail restores" --reporter=line` -> RED 后 PASS，2 tests passed。
- `npm test -- --run src\medical-kiosk.test.js` -> PASS，47 tests passed。
- `npx playwright test tests/kiosk-detail.spec.js --reporter=line` -> PASS，3 tests passed。
- `npm test -- --run` -> PASS，111 tests passed。
- `npm run build` -> PASS，生成 `dist/assets/index-CkE6wkmB.js` 与 `dist/assets/index-BXM4ZPGR.css`。
- `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc\tasks\20260605-product-detail-back-button-return-fix\bug-regression-evidence.md` -> PASS。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc\tasks\20260605-product-detail-back-button-return-fix\frontend-feature-evidence.md` -> PASS。
- `npx playwright test tests/kiosk-gallery.spec.js --reporter=line` -> TIMEOUT at 184s；该完整集不是本任务必需闸门，已清理本次遗留 Playwright/Vite 进程。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-product-detail-back-button-return-fix --mode preview` -> PASS，keep task/execution-log，delete evidence，blocked <none>。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-product-detail-back-button-return-fix --mode apply` -> PASS，临时 evidence 文件已清理，正式证据保留在 `execution-log.md`。
