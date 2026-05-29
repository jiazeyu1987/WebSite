# 20260529-browser-stale-runtime-state-hardening

## Task Goal

Make stale browsers self-heal after a Website shell update so end users do not need to manually clear cache, site data, or IndexedDB to see the latest showroom layout and release content.

## Previous Task Check

- `20260529-admin-translate-cors-noise` is already recorded as `Blocked` because its original task record is missing.
- Impact: that blocked record remains unrelated to this runtime-cache regression and is not treated as verified work.

## Milestones

- [x] Identify the regression boundary and record the observable symptom before code changes.
- [x] Reproduce the stale-browser failure with a deterministic regression test.
- [x] Add runtime self-healing for incompatible persisted Website client state.
- [x] Harden the local Website entry-shell cache policy so browsers revalidate the latest shell.
- [x] Verify with unit tests, Playwright E2E, and local preview.
- [x] Update evidence and mark the task completed.

## Expected Verification

- `npm test -- --run src/runtime-client-state.test.js src/main-entry.test.js src/vite-config.test.js`
- `npx playwright test tests/stale-browser-runtime-reset.spec.js`
- `powershell -ExecutionPolicy Bypass -File .\run-website.bat`

## Final Verification

- PASS: `npm test -- --run src/runtime-client-state.test.js src/main-entry.test.js src/vite-config.test.js`
- PASS: `npx playwright test tests/stale-browser-runtime-reset.spec.js`
- PASS: local preview restart on `4173`, followed by root-header probe returning `Cache-Control: no-store, no-cache, must-revalidate, max-age=0`
- PASS: preview stale-state self-heal probe restored `心内介植入展柜`, cleared Website-owned stale settings, and restored `--kiosk-company-detail-title-font-size=30px`
- PASS: `python C:\\Users\\BJB110\\.codex\\skills\\task-closeout-cleanup\\scripts\\task_closeout.py --workspace D:\\ProjectPackage\\Website --task-id 20260529-browser-stale-runtime-state-hardening --mode preview`

## Current Status

Completed.
