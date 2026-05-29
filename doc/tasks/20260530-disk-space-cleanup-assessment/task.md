# Task: Disk Space Cleanup Assessment

## Goal

Identify deletable or regenerable files under `D:\ProjectPackage\Website` to recover D drive space without deleting source code or required project records.

## Current Status

Completed. The repository was scanned without deleting files. The main safe cleanup candidates are ignored/regenerable artifacts totaling about 76.41 MB.

## Milestones

- [x] Confirm previous same-repository task is completed.
- [x] Create task record before cleanup assessment.
- [x] Measure large directories and files under the Website repository.
- [x] Classify cleanup candidates by safety and regeneration path.
- [x] Record final recommendation and verification result.

## Expected Verification

- Directory size scan for top-level folders.
- Large file scan for files above practical cleanup thresholds.
- Git status check to avoid recommending deletion of untracked source changes as cleanup.
- No deletion performed unless explicitly requested by the user.

## Final Recommendation

Safe ignored/regenerable cleanup candidates:

- `node_modules/` -> 53.90 MB. Regenerate with `npm ci`.
- `output/` -> 15.68 MB. Playwright/manual screenshot output.
- `dist/` -> 6.78 MB. Regenerate with `npm run build`.
- `test-results/`, `.codex/`, `*.log`, `__pycache__/`, and old launcher logs -> about 0.05 MB.

Conditional cleanup candidate:

- `doc/tasks/20260521-int-medical-col14-extract/artifacts/` -> 33.64 MB. This directory is tracked by Git, so deleting it is a repository content change rather than temporary cleanup. Delete only if the old evidence attachments are no longer needed and the deletion should be committed.

Do not delete:

- `src/`, `public/`, `tests/`, `docs/`, `package.json`, `package-lock.json`, config files, or `.git/`.
- `public/kiosk-home-hero.png` is a source asset even though `dist/kiosk-home-hero.png` is a generated copy.

## Final Verification

- Top-level size scan completed: largest folders are `node_modules` 53.90 MB, `.git` 39.58 MB, `doc` 34.77 MB, `output` 15.68 MB, `dist` 6.78 MB, and `public` 6.65 MB.
- `git clean -ndX` completed: ignored cleanup candidates include `.codex/`, logs, `dist/`, `node_modules/`, `output/`, `test-results/`, `__pycache__/`, and old launcher logs.
- D drive free space check completed: D drive has about 0.74 GB free.
- Git status check completed: only this task record is untracked; no deletion or cleanup was performed.
