# 20260529-local-release-quota-policy

## Task Goal

Stabilize the local Website preview runtime so large showroom releases can be installed without quota failures, by setting an explicit local preview cache policy instead of relying on the generic 1GB browser-default runtime ceiling.

## Milestones

- [x] Create task record before code changes.
- [x] Capture RED evidence that the current local preview launcher still leaves release runtime under-sized for atomic upgrades.
- [x] Update the local preview launcher contract with explicit cache-capacity and retention settings.
- [x] Restart local Website preview and verify the latest release can become active.
- [x] Record final verification and completion status.

## Expected Verification

- `npx vitest run tests/run-website-bat.test.js`
- `powershell -ExecutionPolicy Bypass -File .\run-website.bat`
- Playwright real-path probe on `http://127.0.0.1:4173/showroom`

## Current Status

Completed.
