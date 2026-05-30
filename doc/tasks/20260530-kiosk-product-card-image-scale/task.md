# 20260530-kiosk-product-card-image-scale

## Task Goal

Add a settings-panel slider that controls the product-card image scale ratio with centered scaling, allowing a range from `0.1` to `2`.

## Previous Task Check

- `20260530-remote-website-image-failure-analysis` is `Completed`.
- `20260529-admin-translate-cors-noise` remains explicitly `Blocked` and is unrelated to this feature slice.

## Milestones

- [x] Create the task record before code changes.
- [x] Add failing unit and browser tests for the new product-card image-scale slider.
- [x] Implement the new centered image-scale setting in the kiosk settings panel.
- [x] Verify persistence, CSS application, and real user-path behavior.
- [x] Update evidence and mark the task completed.

## Expected Verification

- `npm test -- --run src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-gallery.spec.js -g "company detail settings controls product card image scale"`

## Final Verification

- PASS: `npm test -- --run src/medical-kiosk.test.js`
- PASS: `npx playwright test tests/kiosk-gallery.spec.js -g "company detail settings controls product card image scale"`
- PASS: `npm run build`
- PASS: `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence D:\ProjectPackage\Website\doc\tasks\20260530-kiosk-product-card-image-scale\frontend-feature-evidence.md`
- PASS: `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --workspace D:\ProjectPackage\Website --task-id 20260530-kiosk-product-card-image-scale --mode preview`

## Current Status

Completed.
