# Bug Regression Evidence: SHOWROOM_SITE_SELECTOR_REQUIRED on Website runtime

## Bug Summary And Expected Behavior

Website showed `SHOWROOM_SITE_SELECTOR_REQUIRED: siteKey and stage are required for public showroom requests` after IntRuoyi moved public showroom release APIs to scoped `siteKey/stage` routes. Expected behavior: Website must provide explicit scope and consume active release through the scoped public release contract.

## Reproduction

- `GET http://127.0.0.1:48081/showroom/release/current` -> HTTP 400.
- `GET http://127.0.0.1:48081/showroom/display/website-config` -> HTTP 200 body with `success:false`, message `siteKey and stage are required for public release lookup.`
- `npm test -- --run src/showroom-api.test.js -t "loads and maps the scoped active release documents"` -> FAIL before fix.

## Root Cause

Website still had a direct website-config loader shaped around the old aggregate projection path. It had also not persisted the required runtime scope in `.env.local`, so local runtime could start without `VITE_SHOWROOM_SITE_KEY` and `VITE_SHOWROOM_STAGE`.

## Regression Tests

- Updated `src/showroom-api.test.js` so direct config loading now asserts scoped release current, manifest, document, and asset paths.
- Added coverage that direct config loading accepts real backend manifest order differences when the declared manifestHash matches the current probe.
- Kept fail-fast coverage for explicit empty `siteKey/stage`.

## RED:

- RED: `npm test -- --run src/showroom-api.test.js -t "loads and maps the scoped active release documents"` -> FAIL, request failed with 404 on obsolete scoped website-config path.
- RED: `npm test -- --run src/showroom-api.test.js -t "accepts the live backend manifest when the declared manifestHash matches current but entry order differs"` -> FAIL, manifest content hash mismatch.

## GREEN:

- GREEN: `npm test -- --run src/showroom-api.test.js` -> PASS, 25 tests.
- GREEN: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/medical-kiosk.test.js` -> PASS, 74 tests.
- GREEN: `npm run build` -> PASS.
- GREEN: real Playwright `/` and `/showroom` -> ready with scoped release URLs and no selector error.
- GREEN: IntRuoyi republish -> new current release `20260527T082021Z-60d387398364`.

## Risk And Regression Scope

Risk is concentrated in release document loading and URL construction. Existing offline runtime behavior remains covered by `createShowroomReleaseRuntime` tests; direct config loading now shares the same release contract instead of calling the obsolete projection endpoint.

## Verification

- Reproduction, regression tests, scoped release publish, live API probe, Playwright ready-state verification, targeted unit regression, and production build all completed.

## Blockers And Follow-Up

No remaining functional blocker. Local publish initially exposed host memory pressure; release validation should keep enough memory available before republishing large showroom releases.
