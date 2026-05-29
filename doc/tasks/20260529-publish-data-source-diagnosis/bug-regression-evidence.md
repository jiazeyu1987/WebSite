# Bug Regression Evidence

## Bug Summary

After manual showroom publish, Website still shows data that does not match the operator's expected publish content: `product_002` is still visible and `product_001` does not consistently show the expected Chinese name.

## Expected Behavior

If the published source data removed `product_002` and renamed `product_001` to `三通旋塞`, the scoped release package consumed by Website must not contain `product_002`, and the current release loaded by Website must expose `product_001` with the expected name.

## Reproduction

RED: `GET http://127.0.0.1:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current` followed by `GET /release/<releaseId>/documents/website-index.json` -> FAIL, current package `20260529T062609Z-2c8e98f943b3` still contains `product_002`.

RED: `GET http://172.30.30.58:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current` followed by `GET /release/<releaseId>/documents/website-index.json` -> FAIL, test backend package `20260528T213138Z-0bd139dadc8f` still contains `product_002` and has stale `product_001` text.

RED: `GET http://172.30.30.58:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> FAIL, test Website public origin returns `text/html` `index.html` instead of release JSON.

## Root Cause

The `product_002` symptom is present inside the backend release package itself, so it is not only a Website cache/rendering problem. The local publish source still has an active `showroom_hall_product` mapping for `hall_01 -> product_002`, and `ShowroomReleaseAssembler` materializes product cards from active hall product mappings plus each product's current revision.

The test Website origin also has a loading/proxy defect because the scoped release API path returns HTML. That can cause an older Website runtime to keep showing a cached active release or fail to update. However, this loading defect cannot explain `product_002` by itself because direct backend release packages already contain `product_002`.

## Regression Tests

No production fix was requested in this turn. The next fix should add a regression test that a deleted hall-product mapping is absent from the materialized release package and, separately, an E2E smoke check that Website public scoped current returns JSON.

## RED

RED: local backend release package probe -> FAIL, `website-index` contains `product_002`.

RED: test backend release package probe -> FAIL, `website-index` contains `product_002`.

RED: test Website public current probe -> FAIL, `Content-Type=text/html` instead of `application/json`.

## GREEN

GREEN: diagnostic source check completed -> PASS, local tenant `122` source mapping shows `hall_01/product_002` is active and product revisions are published.

## Verification

- Local current release: `20260529T062609Z-2c8e98f943b3`; `product_001` = `三通旋塞-OFF`; `product_002` = `三通旋塞-ON`; both are in `website-index`.
- Local source mapping: tenant `122`, `hall_01`, `product_001` display order `1`, `product_002` display order `2`, both `deleted=0`.
- Test backend current release: `20260528T213138Z-0bd139dadc8f`; `website-index` still contains `product_002`; `product_001` is stale test text.
- Test Website public current: `172.30.30.58:8083` returns Website HTML for the scoped current endpoint.

## Risk

If operators delete or rename data in a draft/version area that is not the active hall-product mapping/current published revision source used by the release assembler, manual publish will still export the old effective data. If Website public routing is not deployed with the scoped release proxy, even a correct package can fail to load through the Website origin.

## Blockers

- The exact admin operation that the user used to "delete `product_002`" was not replayed in this diagnosis, to avoid mutating live data.
- A code fix was not applied in this turn because the user asked for source-vs-loading analysis.
