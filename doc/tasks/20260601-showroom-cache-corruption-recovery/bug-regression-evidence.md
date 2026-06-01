# Bug Regression Evidence

## Bug Summary

Old browsers could keep an `active-release-id` and release document records while losing one or more cached image assets. On the next showroom boot, the runtime did not explicitly repair that incomplete local release state, so users could continue seeing missing company or product images even though a fresh browser loaded the server release correctly.

## Expected Behavior

When an active local release is incomplete, Website must detect the local cache damage, expose the recovery state, remove the broken active release pointer, and reinstall the current server release through the normal verified release installation path. If reinstalling fails, the failure must be visible instead of silently using damaged cache state.

## Reproduction

`npm test -- --run src/showroom-api.test.js -t "repairs an active release when a cached image asset is missing locally"`

The test installs a release, deletes the local `company-home-image` asset from release storage, then starts the runtime again with the same current server release.

## Root Cause

`loadBootRelease` trusted the local active release before validating that all referenced local documents and assets still existed. Missing local assets were not converted into a reinstall path, so an old browser could retain incomplete release state.

## Regression Test

Updated `src/showroom-api.test.js` with `repairs an active release when a cached image asset is missing locally`.

## RED

RED: `npm test -- --run src/showroom-api.test.js -t "repairs an active release when a cached image asset is missing locally"` -> FAIL, runtime emitted `checking -> ready` instead of `cache-corrupted` and did not re-download the missing `company-home-image`.

## GREEN

GREEN: `npm test -- --run src/showroom-api.test.js -t "repairs an active release when a cached image asset is missing locally"` -> PASS.

GREEN: `npm test -- --run src/showroom-api.test.js` -> PASS, 28 tests passed.

GREEN: `npm test -- --run` -> PASS, 10 files and 94 tests passed after installing the project-required Playwright Chromium binary.

GREEN: `npm run build` -> PASS.

## Verification

Verification: Targeted regression, full release-runtime tests, full frontend tests, and production build all passed.

## Risk And Regression Scope

The change is limited to Website release runtime boot behavior. It does not change server APIs, release manifest format, product data, or normal first-install verification. The intentional recovery path is explicit and only triggers on `SHOWROOM_RELEASE_BROKEN` local cache state.

## Blockers And Follow-Up

No current blocker. A future hardening step could add optional byte-hash verification for already-cached assets if browsers are observed returning corrupted bytes rather than missing entries.
