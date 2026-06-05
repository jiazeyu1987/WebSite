# 执行日志

## BDD

BDD: Win7 桌面端产品详情不应被后台 release 同步退回卡片页 -> Given 用户在桌面端 APP 进入某展厅产品详情页；When release runtime 后台轮询再次激活当前可用配置；Then 页面仍停留在同一产品详情页，不应表现为点击了返回按钮。

## TDD

- RED: `npm test -- --run src/medical-kiosk.test.js -t "keeps the active product detail open when release runtime refreshes the active config"` -> FAIL, expected reason: refreshed active config removed `[data-product-detail-id]`; assertion expected product id `101` but received `undefined`.
- GREEN: `npm test -- --run src/medical-kiosk.test.js -t "keeps the active product detail open when release runtime refreshes the active config"` -> PASS.
- REGRESSION: `npm test -- --run src/medical-kiosk.test.js` -> PASS.
- REGRESSION: `npm run build` -> PASS.
- REGRESSION: `npm test -- --run` -> PASS.
- EVIDENCE: `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc\tasks\20260605-win7-product-detail-auto-back\bug-regression-evidence.md` -> PASS.
- CLEANUP_PREVIEW: `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-win7-product-detail-auto-back --mode preview` -> PASS, delete `<none>`, blocked `<none>`.

## 当前证据

- 根因：`activateLoadedConfig()` 在运行中收到 release runtime 的重复 `onActiveConfig` 时无条件把 `screen` 重置为 `home/gallery`。
- 修复：运行中刷新配置时保留仍有效的 `company/product` 详情状态；当前展厅或产品不存在时显式抛出错误。
