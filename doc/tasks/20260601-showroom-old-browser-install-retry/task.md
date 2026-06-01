# 20260601 老浏览器 release 安装失败迁移修复

## 任务目标

修复老浏览器已有失败状态下仍显示 `SHOWROOM_RELEASE_INSTALL_FAILED` 的问题。场景为新浏览器可安装目标 release `20260601T053334Z-be276b74dfa8-428f69663d1f`，但老浏览器仍停留在当前 release `20260601T030434Z-be276b74dfa8-428f69663d1f` 并继续报安装失败。

## 里程碑

- [x] M1：确认上一 Website 任务文档已完成。
- [x] M2：复现老浏览器已有孤儿资产/失败状态导致的安装重试失败路径。
- [x] M3：补充先失败的回归测试。
- [x] M4：实现最小修复，保持 fail-fast 与不降级语义。
- [x] M5：运行目标测试、全量回归和构建验证。
- [x] M6：记录根因、RED/GREEN 证据、风险和最终状态。

## 预期验证

- `npm test -- --run src/showroom-api.test.js`
- `npm test -- --run`
- `npm run build`

## 当前状态

Completed: 已修复老浏览器已有目标 release 孤儿资产时配额预估顺序错误的问题。运行时现在先清理未引用资产，再基于清理后的真实本地存储重新计算目标 release 缺失资产字节；每删除 retained release 后也重新计算。目标回归、全量 Vitest、生产构建和本地预览重启均通过。

## 阻塞

无。

## Current Status

Completed: old-browser retry path now recomputes quota after stale asset pruning; tests, build, and local preview verification passed.

## Cleanup Keep

- `doc/tasks/20260601-showroom-old-browser-install-retry/bug-regression-evidence.md`
