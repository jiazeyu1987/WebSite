# Win7 桌面端产品详情偶发返回排查

## 任务目标

定位并修复 Win7 桌面端 APP 中进入产品详情页后偶发自动回到产品卡片页的问题，确保后台同步或运行时状态更新不会误触发详情页返回。

## 里程碑

1. 已完成：创建任务记录并确认导航状态机、产品详情入口、返回入口与 release runtime 同步路径。
2. 已完成：用 BDD 场景描述 Win7 桌面端进入产品详情后后台同步的可观察行为。
3. 已完成：按严格 TDD 先补充失败回归测试，复现后台同步后详情页被重置为卡片页。
4. 已完成：最小化修复配置激活逻辑，保留仍然有效的产品详情状态。
5. 已完成：运行目标测试与相关回归验证，记录证据并完成任务。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js -t "keeps the active product detail open when release runtime refreshes the active config"` 先失败后通过。
- `npm test -- --run src/medical-kiosk.test.js` 通过。
- 修复不得引入 fallback、静默降级或 mock 成功。

## 当前状态

已完成。

## 根因

`releaseRuntime` 后台轮询会在当前 release 未变化时再次触发 `onActiveConfig`。`activateLoadedConfig()` 原来每次收到配置都会重新读取最后打开的展厅，并无条件将 `state.screen` 设为 `home` 或 `gallery`，因此用户在产品详情页时会被重置回产品卡片页，表现得像点击了返回按钮。

## 完成记录

- 已新增回归测试，模拟桌面端后台 release runtime 再次推送当前配置。
- 已修改运行中配置刷新逻辑：当前产品仍存在时保留当前详情页；当前展厅或产品不存在时显式报错，不静默退回列表。

## 最终验证

- `npm test -- --run src/medical-kiosk.test.js -t "keeps the active product detail open when release runtime refreshes the active config"` -> PASS。
- `npm test -- --run src/medical-kiosk.test.js` -> PASS。
- `npm test -- --run` -> PASS。
- `npm run build` -> PASS。
- `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc\tasks\20260605-win7-product-detail-auto-back\bug-regression-evidence.md` -> PASS。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-win7-product-detail-auto-back --mode preview` -> PASS，无删除项、无阻塞。

## Cleanup Keep

- `doc/tasks/20260605-win7-product-detail-auto-back/bug-regression-evidence.md`
