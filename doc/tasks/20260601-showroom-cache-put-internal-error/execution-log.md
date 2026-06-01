# Execution Log

BDD: Cache put internal error repairs old browser install -> Given an old browser Cache Storage throws `Failed to execute 'put' on 'Cache': Unexpected internal error.` while installing a release; When Website installs the current showroom release; Then the runtime must recover using the same verified downloaded bytes, complete installation, and avoid surfacing the raw Cache API internal error to the user.

SETUP: 上一 Website 任务 `20260601-showroom-old-browser-install-retry` 已提交完成，启动前 `git status --short` 无输出。

REPORT: 用户反馈老浏览器显示 `Showroom Runtime / 展厅数据加载失败 / Failed to execute 'put' on 'Cache': Unexpected internal error.`

RED: `npm test -- --run src/showroom-api.test.js` -> FAIL, 新增测试 `repairs a browser asset cache that throws an internal Cache.put error during install` 复现原始 `Cache.put` 内部错误直接冒泡。

ROOT_CAUSE: 老浏览器 Cache Storage backing store 损坏，runtime 未归一资产写入失败，也未修复损坏 cache 或使用 IndexedDB asset store 重新安装。

GREEN: `npm test -- --run src/showroom-api.test.js src/runtime-client-state.test.js` -> PASS, 2 files / 33 tests passed。

GREEN: `npm test -- --run` -> PASS, 10 files / 97 tests passed。

GREEN: `npm run build` -> PASS, Vite production build completed。

GREEN: restart local preview on `http://127.0.0.1:4173/` -> PASS, HTTP 200, current JS bundle `assets/index-AsObOqA7.js`。

GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc\tasks\20260601-showroom-cache-put-internal-error\bug-regression-evidence.md` -> PASS, Bug regression evidence is valid。

GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260601-showroom-cache-put-internal-error --mode preview` -> PASS, keep task records and bug evidence, delete none, blocked none。

GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260601-showroom-cache-put-internal-error --mode apply` -> PASS, deleted none。
