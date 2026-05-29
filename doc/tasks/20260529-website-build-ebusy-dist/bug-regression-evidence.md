# Bug Regression Evidence

## Bug Summary

Release package build fails in the Website step when Vite copies `public/kiosk-home-hero.png` into `dist/kiosk-home-hero.png` and Windows reports `EBUSY: resource busy or locked`.

## Expected Behavior

The Website build path must either complete successfully or fail fast before Vite's public asset copy with an explicit locked output prerequisite, so the release package does not fail with a low-level Vite copy stack trace.

## Reproduction

User-provided release package log shows Vite failing at `copyfile 'D:\ProjectPackage\Website\public\kiosk-home-hero.png' -> 'D:\ProjectPackage\Website\dist\kiosk-home-hero.png'` with `EBUSY`. Local rerun after the lock cleared passed, which isolates the failure to the shared default `Website\dist` output being busy during release packaging.

## Root Cause

The IntRuoyi release script ran Website `npm run build` without overriding Vite `outDir`, so release packaging wrote into the local Website repo `dist`. That directory is also used by normal local builds and can be held by local processes on Windows.

## Regression Test

Added `test_publish_script_builds_website_dist_inside_release_package` in `D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\script\tests\test_publish_int_ruoyi_to_test_tooling.py`.

## RED

RED: `python -X utf8 -m pytest script\tests\test_publish_int_ruoyi_to_test_tooling.py -q` -> FAIL, expected reason: release script still used default Website `dist`.

## GREEN

GREEN: `python -X utf8 -m pytest script\tests\test_publish_int_ruoyi_to_test_tooling.py -q` -> PASS, 24 passed.
GREEN: `python -X utf8 -m pytest script\tests\test_publish_int_ruoyi_to_test_tooling.py script\tests\test_runtime_control_ops_scripts.py -q` -> PASS, 29 passed.
GREEN: `npm run build -- --outDir D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\tmp\website-build-ebusy-dist-verify\website\dist --emptyOutDir` -> PASS.
GREEN: `npm run build` -> PASS.

## Verification

Verification passed for the IntRuoyi publish script contract, related script regression tests, release-package-shaped Website outDir build, and local Website default build.

## Risk And Regression Scope

Release-package Website build output path only. No Website runtime behavior or local default build behavior changed.

## Blockers And Follow-Up

No blocker remains. Full NAS release package build was not rerun in this turn; targeted script tests and exact Website outDir build command passed.
