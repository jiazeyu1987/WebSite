# 20260601 老浏览器 Cache.put 内部错误修复

## 任务目标

修复老浏览器打开 Website 时显示 `展厅数据加载失败 Failed to execute 'put' on 'Cache': Unexpected internal error.` 的问题。该错误来自浏览器 Cache Storage 写入阶段，应恢复安装能力，并在恢复路径失败时暴露明确错误，不得静默隐藏。

## 里程碑

- [x] M1：确认上一 Website 任务文档已完成。
- [x] M2：复现 Cache API `put` 内部错误导致首装/重装失败。
- [x] M3：补充先失败的回归测试。
- [x] M4：实现最小修复，保持 fail-fast 与可诊断错误。
- [x] M5：运行目标测试、全量回归和构建验证。
- [x] M6：记录根因、RED/GREEN 证据、风险和最终状态。

## 预期验证

- `npm test -- --run src/showroom-api.test.js src/runtime-client-state.test.js`
- `npm test -- --run`
- `npm run build`

## 当前状态

Completed: 已修复老浏览器 Cache Storage 写入 `Cache.put` 内部错误导致的安装失败。运行时现在会把资产存储写入失败归一为 `SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED`，对 browser storage 删除损坏 cache、禁用本轮 Cache Storage，并从头重新写入 assets 到 IndexedDB。目标回归、全量测试、生产构建和本地预览重启均通过。

## 阻塞

无。

## Current Status

Completed: Cache.put internal errors now trigger controlled asset-storage repair and full asset reinstall into IndexedDB; tests, build, and local preview verification passed.

## Cleanup Keep

- `doc/tasks/20260601-showroom-cache-put-internal-error/bug-regression-evidence.md`
