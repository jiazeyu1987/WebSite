# 20260529-website-build-ebusy-dist

## Task Goal

Fix the Website production build failure where Vite aborts during public asset copy with `EBUSY: resource busy or locked` for `public/kiosk-home-hero.png` to `dist/kiosk-home-hero.png`.

## Milestones

- [x] Reproduce or isolate the locked output asset failure.
- [x] Add a regression test that proves the Website build path handles stale or locked `dist` output deterministically.
- [x] Implement the smallest build-path change needed for release packaging.
- [x] Verify targeted tests and `npm run build`.
- [x] Record root cause, TDD evidence, and closeout status.

## Expected Verification

- `npm test -- --run <targeted test>`
- `npm run build`
- Bug regression evidence validation with `validate_bug_regression.py`

## Current Status

Completed.

## Completion Notes

- Code fix is in `D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\script\deploy\publish-int-ruoyi.ps1`: release packaging now sends Website Vite output to the package-owned `website/dist` directory instead of default `D:\ProjectPackage\Website\dist`.
- Website source code was not changed; local `npm run build` still writes to `dist` and passes.
- The locked default dist failure is avoided for release-package builds without adding retry, fallback, or silent downgrade behavior.

## Cleanup Keep

- `doc/tasks/20260529-website-build-ebusy-dist/bug-regression-evidence.md`

## Constraints

- Preserve unrelated working tree changes.
- Do not add fallback or silent downgrade paths.
- Fail fast if a required build prerequisite remains locked or missing.
