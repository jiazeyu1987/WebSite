# 20260529-manual-publish-stale-website

## Task Goal

Analyze why clicking the manual showroom publish button reports success while the Website still renders old showroom data, specifically why `product_002` remains visible after the new version removed it.

## Milestones

- [x] Identify the manual publish frontend and backend call path.
- [x] Identify where published showroom data is stored or served to Website.
- [x] Trace how Website loads and caches showroom release data.
- [x] Verify whether `product_002` exists in source draft/version data, published release data, static artifacts, or client-side bundled data.
- [x] Record the likely fault boundary and supporting evidence.

## Expected Verification

- Code-level trace of the publish API, release/current API, and Website data loader.
- Targeted repository searches for `product_002`, publish handlers, release pointers, cache behavior, and static build artifacts.
- Read-only runtime checks may be used if safe; do not mutate IntRuoyi data.

## Current Status

Completed.

## Findings

- The deployed Website bundle uses scoped release endpoints under `/showroom/sites/yingtai-showroom/stages/TEST`.
- The test-server Website nginx configuration does not proxy `/showroom/sites/`; requests to that path return `index.html` instead of release JSON.
- The Website runtime keeps rendering the cached active release when current-release probing fails and a cached release exists.
- The active release artifacts checked on both `172.30.30.58:48081` and `127.0.0.1:48081` still contain `hall_01/product_002`.
- The local tenant 122 source mapping table still contains `hall_01 -> product_002`, so a publish from that source necessarily includes `product_002`.

## Final Verification

- `172.30.30.58:48081` scoped current release: `20260528T213138Z-0bd139dadc8f`, contains `product_002`.
- `127.0.0.1:48081` scoped current release: `20260529T044400Z-2c8e98f943b3`, contains `product_002`.
- `172.30.30.58:8083` scoped Website release URL returns Website HTML, confirming the public site proxy path is missing.
- Read-only local database check confirms `showroom_hall_product` maps `hall_01` to `product_002` for tenant 122.

## Constraints

- No fallback or mock success may be used to hide missing prerequisites.
- Do not write to IntRuoyi data during this analysis.
- Preserve unrelated working tree changes.
