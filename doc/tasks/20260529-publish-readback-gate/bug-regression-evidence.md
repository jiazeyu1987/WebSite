# Bug Regression Evidence

## Bug Summary

Manual showroom publish can report success while the public Website keeps showing old data because the Website public entry may not be able to read the scoped current release and the runtime can keep rendering a cached active release.

## Expected Behavior

Publish success must mean the public Website entry can read the newly published scoped release, and Website must fail fast when current release loading fails instead of hiding the failure with stale cache.

## Reproduction

RED commands:

- `npm test -- --run src/showroom-api.test.js -t "fails fast when current probing fails"` failed because the runtime resolved instead of rejecting when current probing failed.
- `python -m pytest script/tests/test_publish_int_ruoyi_to_test_tooling.py -k public_website_scoped_current_release -q` failed because the deploy script had no Website scoped current smoke check.
- `mvn -pl yudao-module-showroom "-Dtest=ShowroomReleaseAdminPublishIntegrationTest,ShowroomReleaseCurrentApiTest" test` failed because the new public read-back verifier was not implemented.

## Root Cause

The Website runtime activated cached release data before proving the scoped current endpoint was readable. The manual publish API also returned success after backend release persistence/current-pointer switching without verifying the public Website origin could read the same release. Deployment readiness checked `/showroom` but not the scoped release API path that the Website bundle actually uses.

## Regression Tests

- `src/showroom-api.test.js` covers current-probe failure with cached release and asserts no stale activation.
- `ShowroomReleaseAdminPublishIntegrationTest` covers publish read-back verifier invocation and fail-fast propagation.
- `ShowroomReleaseCurrentApiTest` covers `Cache-Control: no-store` on scoped current.
- `ShowroomPublicReleaseReadbackVerifierTest` covers valid public read-back and HTML instead of JSON.
- `test_publish_int_ruoyi_to_test_tooling.py` covers deployment scoped current smoke check.

## RED

RED: `npm test -- --run src/showroom-api.test.js -t "fails fast when current probing fails"` -> FAIL, runtime resolved instead of rejecting when current probing failed.
RED: `python -m pytest script/tests/test_publish_int_ruoyi_to_test_tooling.py -k public_website_scoped_current_release -q` -> FAIL, deployment script had no Website scoped current smoke check.
RED: `mvn -pl yudao-module-showroom "-Dtest=ShowroomReleaseAdminPublishIntegrationTest,ShowroomReleaseCurrentApiTest" test` -> FAIL, public read-back verifier was not implemented.

## GREEN

GREEN: `npm test -- --run src/showroom-api.test.js -t "fails fast when current probing fails"` -> PASS.
GREEN: `python -m pytest script/tests/test_publish_int_ruoyi_to_test_tooling.py -q` -> PASS, 26 tests.
GREEN: `mvn -pl yudao-module-showroom -am "-Dtest=ShowroomPublicReleaseReadbackVerifierTest,ShowroomReleaseAdminPublishIntegrationTest,ShowroomReleaseCurrentApiTest" "-Dsurefire.failIfNoSpecifiedTests=false" test` -> PASS, 12 tests.
GREEN: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js` -> PASS, 38 tests.

## Verification

The regression is covered at Website runtime, backend publish API, backend public read-back verifier, current-release cache headers, and deployment smoke-check levels.

## Blockers

- No blocker for the targeted release-publish regression fix.
- Broader Website suite still has one pre-existing kiosk narration assertion failure in `src/medical-kiosk.test.js`, outside this task scope.

## Risk

Manual publish now requires `showroom.release.public-website-origin`; missing or broken Website public routing fails fast instead of reporting success. Existing offline cached browsing is intentionally blocked when current probing fails.
