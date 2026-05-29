# Execution Log

BDD: test server company image renders from the active release -> Given the test-server Website has an active showroom release and product images render / When a visitor opens `http://172.30.30.58:8083/` / Then the company image referenced by the same active release should render successfully without broken image requests.

RED: Playwright real-browser probe against `http://172.30.30.58:8083/` -> FAIL, the company home hero image loaded successfully but its natural size was `1 x 1`, so the visible company image is effectively blank while product image requests returned HTTP 200.

RED: HTTP release inspection against `http://172.30.30.58:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> FAIL, the active test-server release is `20260528T213138Z-0bd139dadc8f`, still contains `product_002`, and has `company-home-image` as a 68-byte `1 x 1` white PNG.

GREEN: Local current release comparison against `http://127.0.0.1:4173/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> PASS, the local latest release is `20260529T164139Z-9968d48ea3c2`, has no `product_002`, maps `product_001` to `三通旋塞`, and contains a 644,972-byte JPEG company image.

GREEN: Root-cause classification -> PASS, Website loading logic requested the company image URL correctly and received HTTP 200; the missing visual comes from the active test-server release/deployment state serving a 1x1 white company asset and stale data, not from a front-end image path failure.

RED: Post-click readback against `http://172.30.30.58:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> FAIL, after the user clicked manual publish in test-server IntRuoyi, Website current still returned `20260528T213138Z-0bd139dadc8f` with `product_002` present and `company-home-image` as a 68-byte PNG.

RED: Direct backend readback against `http://172.30.30.58:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> FAIL, backend public current returned the same old release as Website, proving the stale result is not a Website-only read/cache issue.

RED: Test-server DB pointer inspection -> FAIL, `showroom_release_pointer` for tenant `122`, site `yingtai-showroom`, stage `TEST`, pointer `current` still points to `20260528T213138Z-0bd139dadc8f`, and `showroom_release` has no newer `yingtai-showroom / TEST` release row after that release.
