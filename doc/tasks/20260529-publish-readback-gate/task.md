# 20260529-publish-readback-gate

## Task Goal

Make a manual showroom publish report success only after the Website public entry can read the newly published release, and make Website fail fast instead of silently rendering a stale cached release when current-release loading fails.

## Milestones

- [x] Record BDD scenarios and regression evidence before production changes.
- [x] Add failing backend/deployment tests for public Website read-back validation.
- [x] Add failing Website runtime test for stale cache fail-fast behavior.
- [x] Implement minimal backend publish read-back gate and deployment smoke check.
- [x] Implement minimal Website runtime fail-fast behavior.
- [x] Run targeted verification and record RED/GREEN evidence.
- [x] Run task closeout cleanup preview.

## Expected Verification

- Backend publish path verifies the public Website current-release endpoint returns JSON for the new `releaseId` and `manifestHash` before returning success.
- Deployment tooling verifies `/showroom/sites/<siteKey>/stages/<stage>/release/current` through the Website origin, preventing nginx proxy regressions.
- Website runtime does not silently render an old cached active release when current-release probing/parsing fails.

## Current Status

Completed.

## Cleanup Keep

- `doc/tasks/20260529-publish-readback-gate/bug-regression-evidence.md`
- `doc/tasks/20260529-publish-readback-gate/backend-api-evidence.md`
- `doc/tasks/20260529-publish-readback-gate/frontend-feature-evidence.md`
- `doc/tasks/20260529-publish-readback-gate/ci-cd-evidence.md`

## Final Verification

- PASS: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js` -> 38 tests passed.
- PASS: `python -m pytest script/tests/test_publish_int_ruoyi_to_test_tooling.py -q` -> 26 tests passed.
- PASS: `mvn -pl yudao-module-showroom -am "-Dtest=ShowroomPublicReleaseReadbackVerifierTest,ShowroomReleaseAdminPublishIntegrationTest,ShowroomReleaseCurrentApiTest" "-Dsurefire.failIfNoSpecifiedTests=false" test` -> 12 tests passed.
- PASS: `python -X utf8 C:/Users/BJB110/.codex/skills/task-closeout-cleanup/scripts/task_closeout.py --task-id 20260529-publish-readback-gate --mode preview` -> no deletes, no blockers.
- NOTE: broader `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/medical-kiosk.test.js` still has one existing kiosk narration assertion failure outside this release-publish scope.

## Constraints

- No fallback success, no mock publish success, no silent downgrade.
- Use strict BDD/TDD: RED before GREEN.
- Do not mutate IntRuoyi business data during implementation or tests.
- Preserve unrelated working tree changes.
