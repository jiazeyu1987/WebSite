# 20260529-run-website-default-8081

## Task Goal

Preserve the Website local startup script default on port `4173` while allowing an explicit environment override for future local runs.

## Milestones

- [x] Create task record before changing the launcher.
- [x] Update `run-website.bat` default port behavior.
- [x] Verify the launcher resolves the expected URL and reports port conflicts clearly.

## Expected Verification

- `run-website.bat` defaults to `http://127.0.0.1:4173/`.
- Setting `WEBSITE_PORT` before launch overrides the default.
- If the selected port is occupied by another process, the script fails fast and reports the conflict.

## Current Status

Completed.
