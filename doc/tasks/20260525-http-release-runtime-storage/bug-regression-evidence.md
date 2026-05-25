# Bug Regression Evidence

## Bug

测试服 Website release runtime 在 HTTP 测试环境中出现两类冷启动失败：其一是非安全 HTTP origin 缺少 `crypto.subtle` 或 Cache API 时抛出 `SHOWROOM_RELEASE_STORAGE_UNAVAILABLE`；其二是上次失败安装留下非 active `staging/failed` release 后，下一次完整安装在配额预检阶段误抛 `SHOWROOM_RELEASE_QUOTA_EXCEEDED`。

## Expected

在 HTTP 测试服上仍必须完成 manifest、document、asset 的 SHA-256 校验和完整 release 安装。非 active 的失败安装残留不可作为可运行 release，也不应占用下一次完整安装的配额账本；清理后如果当前完整 release 仍放不下，才允许 fail-fast 报 quota。

## Reproduction

- 真实路径：打开 `http://172.30.30.58:8083/showroom`，用户侧看到 `SHOWROOM_RELEASE_QUOTA_EXCEEDED: local cache quota is insufficient for a full release install.`。
- 自动化复现：在 memory storage 中预置一个未过期 `staging` release，再安装一个 `maxLocalCacheBytes` 足够容纳当前 release 但不足以同时容纳旧 staging + 当前 release 的新 release。

## Root Cause

Runtime 的配额预检在计算 `getManagedBytes()` 前只清理超过 TTL 的 `staging/failed` release。上次 410、hash mismatch 或中断安装留下的未过期 staging 记录会继续按完整 manifest 计入本地管理字节数，即使它不是 active release、也不能用于离线启动。结果是当前 release 本身可完整安装时，预检仍因为旧临时记录而抛出 quota 错误。

## RED:

`npm test -- --run src/showroom-api.test.js -t "clears non-active failed install remnants"` -> FAIL，预期原因：旧 staging 残留未被清理，runtime 抛 `SHOWROOM_RELEASE_QUOTA_EXCEEDED`。

## GREEN:

- `npm test -- --run src/showroom-api.test.js -t "clears non-active failed install remnants"` -> PASS。
- `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js` -> PASS, 31 passed。
- `npx playwright test tests/showroom-app.spec.js --reporter=line` -> PASS, 12 passed。
- `npm run build` -> PASS。

## Verification

- 测试服 Website 已更新为 `assets/index-CZAP10DG.js`。
- Playwright 打开 `http://172.30.30.58:8083/showroom` -> `data-load-state="ready"`。
- 页面不包含 `SHOWROOM_RELEASE_QUOTA_EXCEEDED` 或 `展厅数据加载失败`。
- release/assets 响应无 4xx/5xx。

## Blockers

无剩余阻塞。本修复不降低完整 release 安装要求；如果清理失败安装残留后浏览器实际可用配额仍低于 current release 的 `installBytes=669736727`，runtime 仍会按设计 fail-fast 报 quota。
