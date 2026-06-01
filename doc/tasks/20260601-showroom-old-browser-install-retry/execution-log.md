# Execution Log

BDD: Old browser retries target release after orphan cache cleanup -> Given an old browser has active release `20260601T030434Z-be276b74dfa8-428f69663d1f` and stale same-scope orphan assets from a failed target install; When Website loads the fixed runtime and retries target release `20260601T053334Z-be276b74dfa8-428f69663d1f`; Then it must prune orphan assets before estimating install quota, preserve the active release if quota is insufficient, and avoid surfacing a generic Cache write failure.

SETUP: 上一 Website 任务 `20260601-showroom-release-install-failed` 已标记 Completed，仓库启动前 `git status --short` 无输出。

REPORT: 用户反馈新浏览器已正常，老浏览器仍显示 `更新失败，当前仍运行 release 20260601T030434Z-be276b74dfa8-428f69663d1f；目标 release 20260601T053334Z-be276b74dfa8-428f69663d1f；errorCode=SHOWROOM_RELEASE_INSTALL_FAILED`。

RED: `npm test -- --run src/showroom-api.test.js` -> FAIL, 新增测试 `recomputes quota after pruning stale target assets from an old failed browser state` 中 runtime 错误激活目标 release，说明配额预估发生在孤儿资产清理之前。

ROOT_CAUSE: 上一轮修复会删除未引用资产，但 `requiredBytes` 在删除之前计算；老浏览器已有目标 release 孤儿资产时，预估低估了清理后的真实新增字节数。

GREEN: `npm test -- --run src/showroom-api.test.js` -> PASS, 30 tests passed。

GREEN: `npm test -- --run` -> PASS, 10 files / 96 tests passed。

GREEN: `npm run build` -> PASS, Vite production build completed。

GREEN: restart local preview on `http://127.0.0.1:4173/` -> PASS, HTTP 200, current JS bundle `assets/index-DWHbVZ6F.js`。

GREEN: bug regression evidence validation -> PASS, `validate_bug_regression.py` accepted `bug-regression-evidence.md`.

CLEANUP: `task_closeout.py --task-id 20260601-showroom-old-browser-install-retry --mode apply` -> PASS, no extra cleanup candidates; core task records kept.
