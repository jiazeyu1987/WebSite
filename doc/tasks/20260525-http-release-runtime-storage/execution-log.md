# 执行日志：修复 HTTP 测试服 Website release 运行时空白

BDD: HTTP 测试服缺少 WebCrypto 时仍渲染 Website -> Given 浏览器通过非 localhost HTTP 打开 Website 且 `crypto.subtle` 不可用, When release runtime 安装并校验当前 release, Then 页面渲染 kiosk 或 showroom 内容，而不是抛出 `SHOWROOM_RELEASE_STORAGE_UNAVAILABLE`。

BDD: 无 WebCrypto 时仍执行 SHA-256 校验 -> Given manifest、document 和 asset 均需要 hash 校验, When WebCrypto 不可用, Then 使用同一 SHA-256 结果校验内容，不跳过完整性检查。

BDD: 失败安装残留不得阻塞下一次完整安装 -> Given 浏览器本地存在上次失败留下的非 active `staging/failed` release, When 新 current release 需要完整安装并做配额预检, Then runtime 必须先清理不可运行的临时 release，再按完整 release 安装要求继续；若清理后仍不足，才返回 `SHOWROOM_RELEASE_QUOTA_EXCEEDED`。

INFO: 已采用 `bug-regression-fix-loop` 工作流。
INFO: 上一 Website 任务 `20260525-product-detail-cached-license-holder` 状态为 Completed。
INFO: 测试服复现：`http://172.30.30.58:8083/` 与 `/showroom` HTML 返回 200，但浏览器 `#app` 为空，pageerror 为 `SHOWROOM_RELEASE_STORAGE_UNAVAILABLE: 当前运行环境不支持离线 release 安装。`
INFO: 用户反馈新错误：`SHOWROOM_RELEASE_QUOTA_EXCEEDED: local cache quota is insufficient for a full release install.`。
EVIDENCE: 测试服 current release `20260525T061337Z-e03a7b68bf1a` 的 `installBytes=669736727`，全量资产 HEAD 检查 `506/506` 成功；服务端 release/asset 已可用，当前问题集中在客户端本地 release 安装配额路径。
RED: `npm test -- --run src/showroom-api.test.js -t "clears non-active failed install remnants"` -> FAIL, expected reason: 未过期的非 active `staging` release 残留仍参与 `getManagedBytes()`，导致当前完整 release 本身可容纳时仍抛出 `SHOWROOM_RELEASE_QUOTA_EXCEEDED`。
GREEN: `npm test -- --run src/showroom-api.test.js -t "clears non-active failed install remnants"` -> PASS。
GREEN: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js` -> PASS, 31 passed。
GREEN: `npx playwright test tests/showroom-app.spec.js --reporter=line` -> PASS, 12 passed。
GREEN: `npm run build` -> PASS, built `dist/index.html`, `dist/assets/index-CZAP10DG.js`, `dist/assets/index-C-6g-_aD.css`。
GREEN: 测试服 Website dist 更新 -> PASS, 已上传本地 `dist` 到 `172.30.30.58:/opt/intruoyi/runtime/website/dist` 并重启 `intruoyi-website`。
GREEN: 测试服新产物验证 -> `GET http://172.30.30.58:8083/showroom` -> PASS, HTML 引用 `assets/index-CZAP10DG.js`。
GREEN: 测试服 Playwright 冷启动 -> PASS, `data-load-state="ready"`，正文包含 `SHOWROOM RUNTIME` 与公司入口；不包含 `SHOWROOM_RELEASE_QUOTA_EXCEEDED` 或 `展厅数据加载失败`，release/assets 响应无 4xx/5xx。
GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260525-http-release-runtime-storage/bug-regression-evidence.md` -> PASS, Bug regression evidence is valid.
GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --workspace D:\ProjectPackage\Website --task-id 20260525-http-release-runtime-storage --mode preview` -> PASS, keep `task.md`、`execution-log.md`、`bug-regression-evidence.md`，delete `<none>`，blocked `<none>`，warnings `<none>`。
