# 20260529-stable-website-preview-readback

## Task Goal

Replace the local Website readback runtime on `4173` with a production-like stable preview flow so manual showroom publish verification no longer depends on the Vite dev server event loop.

## Milestones

- [x] Create task record before code changes.
- [x] Capture RED evidence that the current launcher still uses unstable dev-server semantics.
- [x] Switch the Website launcher from dev runtime to stable preview runtime by default.
- [x] Update local IntRuoyi restart/runtime-control tooling so Website startup waits for the stable preview runtime to become ready.
- [x] Re-run targeted tests and live probes, then record final status.

## Expected Verification

- `npx vitest run tests/run-website-bat.test.js`
- `powershell -ExecutionPolicy Bypass -File .\run-website.bat`
- `Invoke-WebRequest http://127.0.0.1:4173/showroom/sites/yingtai-showroom/stages/TEST/release/current`

## Current Status

Completed.
