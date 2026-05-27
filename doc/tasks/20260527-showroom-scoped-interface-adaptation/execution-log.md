BDD: Website 使用显式站点阶段加载发布接口 -> Given Website 运行在真实 IntRuoyi 后端 / When `/showroom` 或 kiosk runtime 启动 / Then 前端必须使用配置的 `siteKey` 和 `stage` 请求 `/showroom/sites/{siteKey}/stages/{stage}/release/current`，且不得访问旧的 `/showroom/release/current`。

BDD: 缺少站点阶段时仍快速失败 -> Given 发布运行时没有可解析的 `siteKey` 或 `stage` / When 前端准备请求公开展厅接口 / Then 请求必须在发出网络请求前失败并显示 `SHOWROOM_SITE_SELECTOR_REQUIRED`。

BDD: 重新发布后 Website 可读取 active release -> Given IntRuoyi 已为目标 `siteKey/stage` 完成一次发布 / When Website 调用范围化 release current / Then 返回 `200` 与当前 release 元数据，并且 Website 真实运行时不再因为站点选择器缺失失败。

RED: `npm test -- --run src/showroom-api.test.js -t "loads and maps the scoped active release documents"` -> FAIL, 当前 `fetchShowroomWebsiteConfig` 仍请求已失效的 scoped `display/website-config` 投影路径，返回 `SHOWROOM_WEBSITE_CONFIG_UNAVAILABLE: request failed with 404.`

INFO: `GET http://127.0.0.1:48081/showroom/release/current` -> FAIL 400，旧无 scope release current 已不可用。

INFO: `GET http://127.0.0.1:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> PASS 200，当前 scoped release 为 `20260526T194331Z-0d82228713ab`。

INFO: `GET http://127.0.0.1:48081/showroom/display/website-config` -> FAIL payload，返回 `success:false` 与 `siteKey and stage are required for public release lookup.`

GREEN: `npm test -- --run src/showroom-api.test.js -t "loads and maps the scoped active release documents"` -> PASS。

GREEN: `npm test -- --run src/showroom-api.test.js` -> PASS，24 tests passed。

BLOCKER-EVENT: `POST http://127.0.0.1:48081/admin-api/showroom/release/publish` attempt -> FAIL，local IntRuoyi JVM exited and port `48081` stopped listening. Crash evidence `D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\hs_err_pid42788.log` reports native memory allocation failure: `There is insufficient memory for the Java Runtime Environment to continue`.

INFO: Stopped stale local `node_modules\vite\bin\vite.js build --mode test` process to restore available physical memory from ~455 MB to ~6.6 GB before retrying publish.

GREEN: `powershell -NoProfile -ExecutionPolicy Bypass -File D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\script\deploy\restart-int-ruoyi-local.ps1 -Component backend` -> PASS, local backend restarted and `GET http://127.0.0.1:48081/actuator/health` returned HTTP 200.

GREEN: `POST http://127.0.0.1:48081/admin-api/showroom/release/publish` with tenant `1`, admin token, body `{"siteKey":"yingtai-showroom","stage":"TEST"}` -> PASS, published release `20260527T082021Z-60d387398364`.

GREEN: `GET http://127.0.0.1:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> PASS, current release changed from `20260526T194331Z-0d82228713ab` to `20260527T082021Z-60d387398364`.

RED: live Website API probe against `20260527T082021Z-60d387398364` -> FAIL, direct config loader recomputed manifest content hash with fixture ordering assumptions and rejected the real manifest with `SHOWROOM_RELEASE_MANIFEST_HASH_MISMATCH`.

RED: `npm test -- --run src/showroom-api.test.js -t "accepts the live backend manifest when the declared manifestHash matches current but entry order differs"` -> FAIL, reproduced the manifest order/hash mismatch in unit coverage.

GREEN: `npm test -- --run src/showroom-api.test.js -t "accepts the live backend manifest when the declared manifestHash matches current but entry order differs"` -> PASS.

GREEN: live Website API probe against `20260527T082021Z-60d387398364` -> PASS, mapped company `16`, 8 showrooms, first showroom 24 products, first product `product_002`, asset URLs under scoped `/showroom/sites/yingtai-showroom/stages/TEST/assets/...`.

GREEN: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/medical-kiosk.test.js` -> PASS, 74 tests passed。

GREEN: `npm run build` -> PASS。

GREEN: Playwright real browser `http://127.0.0.1:5188/showroom` and `http://127.0.0.1:5188/` -> PASS, both reached `data-load-state="ready"` with no `SHOWROOM_SITE_SELECTOR_REQUIRED`; observed requests used scoped release URLs.

GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc\tasks\20260527-showroom-scoped-interface-adaptation\frontend-feature-evidence.md` -> PASS。

GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc\tasks\20260527-showroom-scoped-interface-adaptation\bug-regression-evidence.md` -> PASS。

CLOSEOUT: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260527-showroom-scoped-interface-adaptation --mode preview` -> PASS, keep task/evidence/log files, delete `<none>`, blocked `<none>`, warnings `<none>`。
