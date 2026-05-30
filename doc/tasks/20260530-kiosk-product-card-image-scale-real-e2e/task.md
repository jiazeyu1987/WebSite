# 20260530-kiosk-product-card-image-scale-real-e2e

## Task Goal

Run a real-data E2E verification for the kiosk product-card image-scale slider on the live local Website runtime.

## Previous Task Check

- `20260530-kiosk-product-card-image-scale` is `Completed`.
- This verification task does not change production behavior; it only validates the completed feature against the real local runtime.

## Verification Scope

- Real Website entry: `http://127.0.0.1:4173/`
- Real backend release source: `http://127.0.0.1:48081`
- Real scoped release contract: `siteKey=yingtai-showroom`, `stage=TEST`

## Deliverables

- [x] Create verification task record.
- [x] Verify the local runtime is serving a real current release.
- [x] Run a real-browser E2E path that changes the slider and checks product-card image scaling.
- [x] Record pass/fail evidence in `verification-report.md`.

## Expected Verification

- `GET http://127.0.0.1:4173/showroom/sites/yingtai-showroom/stages/TEST/release/current`
- Playwright real-browser verification against `http://127.0.0.1:4173/`

## Final Verification

- PASS: `GET http://127.0.0.1:4173/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> `releaseId=20260529T164139Z-9968d48ea3c2`
- PASS: real `website-index` probe -> `showroomCount=8`, `firstShowroom=心内介植入展柜`, `firstProductCount=24`
- PASS: Playwright real-browser verification on `http://127.0.0.1:4173/` -> slider `1.4 -> 0.7`, real product-card image transform `matrix(0.7, 0, 0, 0.7, 0, 0)`, refresh preserved both value and transform
- PASS: `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --workspace D:\ProjectPackage\Website --task-id 20260530-kiosk-product-card-image-scale-real-e2e --mode preview`

## Current Status

Completed.
