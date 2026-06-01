# 20260601 展厅资产存储写入失败修复

## 任务目标

修复老浏览器在展厅 release 安装时显示 `SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED: failed to store product-10-audio-zh@fb4abbe683df5827c363be1477b9e66421944310f0910b115f263aaee838e315.` 的问题。该错误说明运行时已捕获资产写入失败，但当前恢复路径仍未覆盖该浏览器状态；修复必须保持 fail-fast，不得静默忽略资产或伪装成功。

## 里程碑

- [x] M1：确认上一 Website 任务已完成并记录当前报告。
- [x] M2：复现资产写入失败后的安装中断路径。
- [x] M3：补充先失败的回归测试。
- [x] M4：实现最小修复，确保受损 Cache/IndexedDB 状态可恢复或明确失败。
- [x] M5：运行目标测试、全量回归和构建验证。
- [x] M6：记录根因、RED/GREEN 证据、风险和最终状态。

## 预期验证

- `npm test -- --run src/showroom-api.test.js src/runtime-client-state.test.js`
- `npm test -- --run`
- `npm run build`

## 当前状态

Completed: 已修复第一次资产存储修复后仍无法写入同一音频资产时直接失败的问题。运行时现在最多执行两次受控修复：第一次删除并重建 `showroom-release-assets-v1` Cache 后继续使用 fresh Cache；第二次才禁用 Cache Storage 并改写 IndexedDB。若第二次修复后仍失败，继续暴露 `SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED`，不伪装成功。

## 阻塞

无。

## Current Status

Completed: second-pass asset storage repair, client state version bump, target regression, full regression, production build, and local preview verification passed.

## Cleanup Keep

- `doc/tasks/20260601-showroom-asset-storage-write-failed/bug-regression-evidence.md`
