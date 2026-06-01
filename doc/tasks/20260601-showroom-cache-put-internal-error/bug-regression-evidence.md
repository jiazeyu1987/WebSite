# Bug Regression Evidence

## Bug Summary

老浏览器打开 Website 显示 `展厅数据加载失败`，错误为 `Failed to execute 'put' on 'Cache': Unexpected internal error.`。该错误来自浏览器 Cache Storage 写入 release asset 阶段。

## Expected Behavior

当浏览器 Cache Storage 在资产写入时抛内部错误，runtime 不应把原生 `Cache.put` 错误直接展示给用户。它应显式修复本地资产存储：删除损坏的 release asset cache，禁用本轮 Cache API 资产路径，用已校验的下载字节重新从头写入 IndexedDB；若修复后仍失败，应暴露明确的 `SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED`。

## Reproduction

新增回归测试模拟第一次资产写入时抛出 `Failed to execute 'put' on 'Cache': Unexpected internal error.`，修复前 `runtime.start()` 直接失败并暴露原始错误。

## Root Cause

老浏览器的 Cache Storage backing store 已损坏，`cache.put(...)` 在写入 release asset 时抛出原生 DOMException。旧 runtime 没有把资产存储写入失败归一为可诊断错误，也没有修复 Cache Storage 或切换到已有 IndexedDB asset store，因此首装/重装会直接失败。

## Regression Test

新增测试：`repairs a browser asset cache that throws an internal Cache.put error during install`。

RED: `npm test -- --run src/showroom-api.test.js` -> FAIL, 原始 `Failed to execute 'put' on 'Cache': Unexpected internal error.` 直接导致测试失败。

## Verification

GREEN: `npm test -- --run src/showroom-api.test.js src/runtime-client-state.test.js` -> PASS, 2 files / 33 tests passed。

GREEN: `npm test -- --run` -> PASS, 10 files / 97 tests passed。

GREEN: `npm run build` -> PASS, Vite production build completed。

GREEN: local preview restart -> PASS, `http://127.0.0.1:4173/` returns HTTP 200 and serves new JS bundle `assets/index-AsObOqA7.js`.

## Risk And Regression Scope

风险集中在浏览器资产存储介质切换。修复只在 `storage.putAsset` 抛错时触发：先把错误归一为 `SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED`，然后对 browser storage 删除 `showroom-release-assets-v1`、禁用本轮 Cache Storage，并重新安装全部 assets 到 IndexedDB。正常 Cache API 路径不变；修复失败时仍 fail fast。

## Follow-up

老浏览器需要加载 `assets/index-AsObOqA7.js` 或更新 bundle。该 bundle 会通过 runtime client state 版本 `20260601-cache-put-repair-v1` 自动清理旧 IndexedDB/Cache，再执行安装。

## Blockers

无。
