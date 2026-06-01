# Bug Regression Evidence: SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED

## Bug Summary

老浏览器展厅安装 release 时显示 `SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED: failed to store product-10-audio-zh@fb4abbe683df5827c363be1477b9e66421944310f0910b115f263aaee838e315.`。这说明资产下载和哈希校验已经通过，但浏览器本地资产存储写入仍失败。

## Expected Behavior

当浏览器资产存储第一次修复后仍无法写入同一音频资产，runtime 应继续执行明确、有限的第二轮存储修复并重新安装完整 assets。它不得跳过资产、不得静默成功；如果第二轮修复后仍写不进去，必须继续 fail fast 暴露 `SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED`。

## Reproduction

`npm test -- --run src/showroom-api.test.js -t "retries browser asset storage repair"`

## Root Cause

上一版 `installRelease` 只允许一次 `repairAssetStorageAfterWriteFailure`。浏览器 storage 的第一次修复会删除 named Cache 并直接禁用 Cache Storage，随后改写 IndexedDB。若实际坏点是 named Cache 需要重建后继续使用，或大音频资产在第一次修复后的 IndexedDB 写入仍失败，第二次 `SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED` 会直接冒泡，安装中断。

## Regression Test

新增测试：`retries browser asset storage repair when the first repair attempt still cannot store the asset`。

该测试让 `product-240-audio-zh` 第一次写入抛 `Cache.put` 内部错误，第一次修复后第二次写入继续抛 IndexedDB transaction abort。修复后 runtime 会执行第二次受控修复，第三次写入成功，并完成完整 release 安装。

## Verification

RED: `npm test -- --run src/showroom-api.test.js -t "retries browser asset storage repair"` -> FAIL, expected reason: runtime only repaired asset storage once, then surfaced `SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED`。

GREEN: `npm test -- --run src/showroom-api.test.js -t "retries browser asset storage repair"` -> PASS。

GREEN: `npm test -- --run src/showroom-api.test.js src/runtime-client-state.test.js` -> PASS, 2 files / 34 tests passed。

GREEN: `npm test -- --run` -> PASS, 10 files / 98 tests passed。

GREEN: `npm run build` -> PASS。

GREEN: local preview restart -> PASS, `http://127.0.0.1:4173/` HTTP 200, bundle `assets/index-By54PVKT.js`。

## Risk And Regression Scope

风险集中在浏览器资产存储修复循环。修复只处理 `SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED`：第 1 次修复删除 `showroom-release-assets-v1` 后继续使用 fresh Cache；第 2 次修复再次删除 Cache 并禁用 Cache Storage，改写 IndexedDB。非资产写入错误、下载错误、哈希错误、配额预检错误不进入该循环。

客户端状态版本提升到 `20260601-storage-repair-v2`，确保老浏览器加载新 bundle 后会重新执行 runtime client state reset。

## Follow-up

如果第二轮修复后仍显示 `SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED`，说明该浏览器的本地持久化层或配额状态已经无法由 runtime 安全修复，需要清理该站点数据后重新安装 release；runtime 不会在这种情况下伪装成功。

## Blockers

无。
