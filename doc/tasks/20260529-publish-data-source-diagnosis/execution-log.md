# Execution Log

BDD: Published package should match approved data -> Given `product_002` was deleted and `product_001` was renamed to `三通旋塞`, When manual publish creates a new showroom release, Then the release documents served to Website must not contain `product_002` and must contain `product_001` with name `三通旋塞`.

BDD: Website should load the current release -> Given a current release exists for the showroom scope, When Website starts or refreshes, Then it must load the scoped current release rather than an older cached active release.

START: Created task record before investigation.

CHECK: `GET http://127.0.0.1:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> release `20260529T062609Z-2c8e98f943b3`, manifest `f016862f73e07ac11892b9d8f276bb7602ab8d37c16ef91b1be163168e206c55`.

RED: local backend release package probe -> FAIL, `website-index` contains `product_002`; first hall product cards include `product_001 = 三通旋塞-OFF` and `product_002 = 三通旋塞-ON`.

RED: test backend release package probe -> FAIL, `172.30.30.58:48081` current release `20260528T213138Z-0bd139dadc8f` contains `product_002` and stale `product_001 = 测试租户隔离探针-1779821888192`.

RED: test Website public scoped current probe -> FAIL, `http://172.30.30.58:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current` returns `Content-Type=text/html` and Website `index.html`.

GREEN: local source read-only check -> PASS, tenant `122` `showroom_hall_product` has active `hall_01/product_002` mapping with `deleted=0`, so exporter including `product_002` matches its current source input.

FINDING: `ShowroomReleaseAssembler` builds product cards from `hall.productMappings()` and each product's current revision; it does not read a separate UI draft list as the release source.

CONCLUSION: `product_002` being visible is primarily an export/source-data mismatch; Website loading/proxy is also broken on the test public origin, but direct backend packages already contain `product_002`.

GREEN: `python -X utf8 C:/Users/BJB110/.codex/skills/bug-regression-fix-loop/scripts/validate_bug_regression.py --evidence doc/tasks/20260529-publish-data-source-diagnosis/bug-regression-evidence.md` -> PASS.

GREEN: `python -X utf8 C:/Users/BJB110/.codex/skills/task-closeout-cleanup/scripts/task_closeout.py --task-id 20260529-publish-data-source-diagnosis --mode preview` -> PASS, no deletes and no blockers.
