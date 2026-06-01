# 20260601 展厅 release 安装失败排查修复

## 任务目标

排查并修复 Website 从当前 release `20260601T030434Z-be276b74dfa8-428f69663d1f` 更新到目标 release `20260601T053334Z-be276b74dfa8-428f69663d1f` 时失败的问题。错误码为 `SHOWROOM_RELEASE_INSTALL_FAILED`；必须保留当前已验证 release，不得静默降级或隐藏失败。

## 里程碑

- [x] M1：确认上一个 Website 任务文档已完成。
- [x] M2：定位 `SHOWROOM_RELEASE_INSTALL_FAILED` 的真实失败步骤与可复现条件。
- [x] M3：编写先失败的回归测试覆盖该安装失败场景。
- [x] M4：实现最小修复并保持 fail-fast 语义。
- [x] M5：运行目标测试、相关回归和构建验证。
- [x] M6：记录根因、RED/GREEN 证据、风险与最终状态。

## 预期验证

- `npm test -- --run src/showroom-api.test.js`
- 如涉及页面运行时，补充相关 Playwright 或单元测试。
- 如涉及正式/测试站读路径，只做只读验证，不写入服务端数据。

## 当前状态

Completed: 已修复 release retention/transient 清理后遗留孤儿资产的问题。运行时现在会在配额预检前按当前仍被管理的 release manifest 清理未引用资产，避免历史 Cache Storage 残留导致后续更新触达浏览器真实配额。目标回归测试、全量 Vitest 和生产构建均通过。

## 阻塞

无。

## Current Status

Completed: release runtime prunes unreferenced same-scope assets before quota checks and after retention cleanup; targeted regression, full tests, and production build passed.

## Cleanup Keep

- `doc/tasks/20260601-showroom-release-install-failed/bug-regression-evidence.md`
