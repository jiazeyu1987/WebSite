# Execution Log

BDD: Release update install failure keeps active release visible -> Given Website is running current release `20260601T030434Z-be276b74dfa8-428f69663d1f`; When the runtime detects target release `20260601T053334Z-be276b74dfa8-428f69663d1f` and installation fails; Then the verified current release remains active, the target release is not marked active, and the runtime exposes the exact failing install reason without fallback.

SETUP: 上一个 Website 任务 `20260601-showroom-cache-corruption-recovery` 已标记 Completed。

REPORT: 用户反馈更新失败，当前仍运行 release `20260601T030434Z-be276b74dfa8-428f69663d1f`，目标 release `20260601T053334Z-be276b74dfa8-428f69663d1f`，`errorCode=SHOWROOM_RELEASE_INSTALL_FAILED`。

VERIFY: `http://127.0.0.1:4173/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> PASS, 返回目标 release `20260601T053334Z-be276b74dfa8-428f69663d1f`。

VERIFY: 目标 release manifest/doc/assets 只读校验 -> PASS, 161 个 document hash 全部通过，491 个 asset 全量下载 SHA-256 全部通过，下载字节数 `585176598`。

VERIFY: 当前与目标 release 资产差异 -> PASS, 491 个目标资产中 463 个与当前 release 共享，目标新增资产约 `5533580` 字节。

RED: `npm test -- --run src/showroom-api.test.js` -> FAIL, 新增测试 `removes assets that are no longer referenced after release retention deletes old records` 发现旧 release record 删除后仍残留 7 个未引用资产键。

ROOT_CAUSE: retention/transient 清理先删除 release record，再按已删除的 record 查 manifest 清理资产，导致 Cache Storage 中产生孤儿资产；历史孤儿资产累积后会触发浏览器真实配额写入失败，并被外层显示为 `SHOWROOM_RELEASE_INSTALL_FAILED`。

GREEN: `npm test -- --run src/showroom-api.test.js` -> PASS, 29 tests passed。

GREEN: `npm test -- --run` -> PASS, 10 files / 95 tests passed。

GREEN: `npm run build` -> PASS, Vite production build completed。

GREEN: bug regression evidence validation -> PASS, `validate_bug_regression.py` accepted `bug-regression-evidence.md`.

CLEANUP: `task_closeout.py --task-id 20260601-showroom-release-install-failed --mode apply` -> PASS, removed Playwright temporary profiles and kept task records plus bug evidence.
