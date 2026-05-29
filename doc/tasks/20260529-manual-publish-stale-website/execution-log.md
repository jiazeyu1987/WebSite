# Execution Log

BDD: Manual publish should update Website data -> Given a showroom version no longer contains `product_002`, When an operator clicks manual publish and the system reports publish success, Then the Website release data consumed by the public page must no longer contain `product_002`.

START: Begin read-only analysis of publish path, release storage, Website data loading, cache behavior, and `product_002` evidence.

CHECK: Website source runtime -> `src/showroom-app.js` creates `createShowroomReleaseRuntime`; `src/showroom-release-runtime.js` uses current release probing plus IndexedDB active-release cache.

CHECK: Admin publish path -> `CompanyWorkbench.vue` posts `/showroom/release/publish` with `siteKey=yingtai-showroom` and `stage=TEST`; backend persists release and switches the scoped current pointer.

CHECK: `http://172.30.30.58:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> release `20260528T213138Z-0bd139dadc8f`.

CHECK: `http://127.0.0.1:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> release `20260529T044400Z-2c8e98f943b3`.

CHECK: both current release `website-index` documents contain `hall_01/product_002`.

CHECK: local tenant 122 database source mapping contains `hall_01 -> product_002`.

CHECK: `http://172.30.30.58:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current` returns Website `index.html`, not release JSON.

CHECK: test-server `intruoyi-website` nginx config contains `/showroom/release/` and `/showroom/assets/`, but no `/showroom/sites/` proxy.

FINDING: deployed Website cannot fetch scoped release APIs through port 8083; after fetch/JSON failure it can keep rendering the old cached active release.

FINDING: even the backend current release artifacts inspected still contain `product_002`; the intended removal did not reach the same source mapping/release/environment.

RED: Not applicable - this task was a read-only investigation, not a production behavior change.

GREEN: Read-only probes completed; root cause and blockers recorded.

CLOSEOUT: task-closeout-cleanup preview -> ready; keep task.md and execution-log.md; delete none; blocked none; warnings none.
