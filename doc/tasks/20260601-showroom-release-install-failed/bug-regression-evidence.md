# Bug Regression Evidence

## Bug Summary

用户反馈 Website 更新失败：当前仍运行 release `20260601T030434Z-be276b74dfa8-428f69663d1f`，目标 release `20260601T053334Z-be276b74dfa8-428f69663d1f`，页面暴露 `errorCode=SHOWROOM_RELEASE_INSTALL_FAILED`。

## Expected Behavior

当运行时发现目标 release 时，应在保留当前已验证 release 的前提下安装目标 release。旧 release、失败 release 或历史损坏状态留下的未引用资产必须在配额预检前清理；目标安装成功后只保留当前 retention 策略允许的 release 和仍被引用的资产，不得静默降级。

## Reproduction

- 本地接口 `http://127.0.0.1:4173/showroom/sites/yingtai-showroom/stages/TEST/release/current` 返回目标 release `20260601T053334Z-be276b74dfa8-428f69663d1f`。
- 只读校验目标 release：161 个 document hash 全部通过；491 个 asset HEAD/长度全部通过；491 个 asset 全量下载 SHA-256 全部通过，下载字节数 `585176598`。
- 对比当前与目标 release：491 个资产中 463 个共享，目标实际新增资产约 `5533580` 字节；正常更新不应重复写入完整 release。
- 回归测试模拟 maxLocalReleases=1 时从旧 release 更新到新 release，旧 release record 被删除后，其独有资产仍残留在本地 storage。

## Root Cause

`pruneTransientReleases`、`enforceRetentionLimits` 和配额回收路径先删除旧 release record，再调用 `removeReleaseAssetsIfUnreferenced`。该函数随后通过 `storage.getRelease(releaseId)` 读取刚被删除的 release record，结果无法遍历旧 manifest，也就不会删除旧 release 独有资产。浏览器 Cache Storage 中会持续累积没有 release record 引用的孤儿资产；后续安装写入 Cache API 时可能触达真实浏览器配额，并被外层归一为 `SHOWROOM_RELEASE_INSTALL_FAILED`。

## Regression Test

新增测试：`removes assets that are no longer referenced after release retention deletes old records`。

RED: `npm test -- --run src/showroom-api.test.js` -> FAIL, `orphanedKeys` 包含旧 release 独有的 7 个资产键，说明 retention 删除 record 后未清理资产。

## Verification

GREEN: `npm test -- --run src/showroom-api.test.js` -> PASS, 29 tests passed。

GREEN: `npm test -- --run` -> PASS, 10 files / 95 tests passed。

GREEN: `npm run build` -> PASS, Vite production build completed。

## Fix Summary

- 为 browser 和 memory release storage 增加 `pruneUnreferencedAssets(referencedAssetKeys)`。
- 在配额预检前、transient/retention 清理后、损坏 active release 清理后，按当前仍被管理的 release manifest 删除同 scope 下未引用资产。
- 保持当前 fail-fast 行为：不删除 active release record，不在安装失败时激活目标 release，也不引入 fallback。

## Risk And Regression Scope

风险集中在 Cache Storage 清理范围。修复只删除当前 site/stage assetBaseUrl scope 下、且不在任何仍被管理 release manifest 中引用的资产；其他 stage、其他 cache、当前 active release 引用资产不应受影响。已通过 release 安装、更新失败保留 active、缓存损坏恢复、retention 和全量前端单元测试覆盖。

## Follow-up

只读校验发现当前 release 与目标 release 的 manifest 字段 `manifestHash` 均与按前端契约重算的 manifest 内容 hash 不一致。现有 runtime 只比较 current 指针和 manifest 字段值，因此不会阻塞安装；但后端发布清单 hash 生成契约需要单独修复，否则未来若前端启用 manifest 内容 hash 复验会失败。

## Blockers

无。
