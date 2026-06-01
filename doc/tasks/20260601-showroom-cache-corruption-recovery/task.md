# 20260601 展厅本地缓存损坏恢复

## 任务目标

定位旧浏览器已安装 release 后图片仍不可见的本地缓存损坏路径，并修改 Website 运行时：当 active release 的本地文档或资产缓存缺失时，显式标记本地缓存损坏，清理该 release 状态并重新安装当前服务器 release；若重新安装失败，必须暴露明确错误，不得静默降级。

## 里程碑

- [x] M1：确认上一个 Website 任务文档已完成。
- [x] M2：用回归测试复现 active release 指针存在但缓存资产缺失的故障。
- [x] M3：实现最小恢复逻辑与可见状态。
- [x] M4：运行目标测试和相关回归验证。
- [x] M5：记录 RED/GREEN、根因、风险和最终状态。

## 预期验证

- `npm test -- --run src/showroom-api.test.js`
- 回归测试必须先在修复前失败，失败原因为缓存损坏导致启动失败或未重新安装。
- 修复后同一测试通过，且现有 release 安装、离线启动、失败保留 active release 的行为不回退。

## 当前状态

Completed: 已定位旧浏览器图片不可见的本地缓存损坏路径：active release 指针和文档仍存在，但图片资产缓存缺失时，旧逻辑不会重装当前 release。现已在启动 active release 前显式校验本地 manifest、文档和资产引用完整性；发现 `SHOWROOM_RELEASE_BROKEN` 后发送 `cache-corrupted` 状态，清理损坏 active release 指针并重新从服务器安装当前 release。目标回归、`showroom-api` 全量测试、前端全量测试和生产构建均通过。

## 阻塞

无。

## Cleanup Keep

- `doc/tasks/20260601-showroom-cache-corruption-recovery/bug-regression-evidence.md`
