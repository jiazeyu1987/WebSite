# 20260530-test-server-company-image-missing

## Task Goal

Find why the test-server Website at `http://172.30.30.58:8083/` no longer shows the company image while product images still load, and determine whether the fault is in the published release package, Website loading logic, or test-server static/runtime configuration.

## Milestones

- [x] Create task record before code changes.
- [x] Reproduce the missing company image on the real test-server Website path.
- [x] Inspect current release metadata and asset references for company and product images.
- [x] Identify the root cause with request/resource evidence.
- [x] Add or update a regression test if the root cause is in this repository.
- [x] Apply the minimal long-term fix if this repository owns the defect.
- [x] Run verification and record final result.

## Expected Verification

- Real browser or HTTP probe against `http://172.30.30.58:8083/`
- Current release readback from the Website runtime
- Targeted Vitest or Playwright regression if Website code changes are required

## Current Status

Completed. The test server is serving an old active release and that old release contains a 1x1 white PNG for `company-home-image`; product preview assets are real image files. No Website code fix was made because the inspected failure is in the active test-server release/deployment state, not in the local Website image-loading logic.

## Final Evidence

- Test server current release: `20260528T213138Z-0bd139dadc8f`, published at `2026-05-28T21:31:39Z`.
- Test server release still contains `product_002`, has `product_001` named `测试租户隔离探针-1779821888192`, and has 165 products.
- Test server `company-home-image` is present but is only 68 bytes, MIME `image/png`, dimensions `1 x 1`, pixel color white.
- Test server product preview sample `product-252-preview` is 1,261,324 bytes and returns HTTP 200.
- Real browser reproduction confirmed the home hero image has natural size `1 x 1`; product image requests return HTTP 200.
- Local latest release on `127.0.0.1:4173` is `20260529T164139Z-9968d48ea3c2`, has 164 products, no `product_002`, `product_001` named `三通旋塞`, and a `company-home-image` of 644,972 bytes, MIME `image/jpeg`.

## Follow-up Evidence: Publish Click on Test Server

- After the user clicked manual publish once in the test-server IntRuoyi UI, `http://172.30.30.58:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current` still returned `20260528T213138Z-0bd139dadc8f`.
- Direct backend readback from `http://172.30.30.58:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current` returned the same old release, so the stale result is not caused by the Website static server failing to read a newer backend current pointer.
- Test-server database `showroom_release_pointer` still points tenant `122`, site `yingtai-showroom`, stage `TEST`, pointer `current` to `20260528T213138Z-0bd139dadc8f`.
- Test-server database `showroom_release` has no newer `yingtai-showroom / TEST` release row after that pointer; the newest rows under that scope are still the `2026-05-28T21:*Z` releases.
- Classification: the user-visible manual publish did not become an effective public release for `tenant=122 / yingtai-showroom / TEST`. If the UI displayed success, it either did not call the scoped release publish path successfully, or it published outside this public scope; it was not a Website read failure.
