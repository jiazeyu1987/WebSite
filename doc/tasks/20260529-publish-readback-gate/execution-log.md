# Execution Log

BDD: Public read-back gates publish success -> Given an operator manually publishes showroom scope `yingtai-showroom/TEST`, When backend switches the current release pointer, Then publish success is returned only after the Website public entry returns JSON for the same `releaseId` and `manifestHash`.

BDD: Deployment catches missing scoped proxy -> Given Website is deployed behind nginx, When deployment smoke checks the scoped current-release URL through the Website origin, Then returning `index.html` or a non-matching release fails the deployment.

BDD: Website does not hide current-load failure with stale cache -> Given a browser has an old active release cached, When the current-release endpoint fails or returns non-release content, Then Website surfaces a release-load error instead of rendering the old release as current.

START: Created task record before production code changes.

RED: `npm test -- --run src/showroom-api.test.js -t "fails fast when current probing fails"` -> FAIL, expected reason: current runtime resolved successfully and rendered cached release instead of rejecting.

RED: `mvn -pl yudao-module-showroom "-Dtest=ShowroomReleaseAdminPublishIntegrationTest,ShowroomReleaseCurrentApiTest" test` -> FAIL, expected reason: `ShowroomPublicReleaseReadbackVerifier` did not exist yet; command also showed module-scope Maven must run with `-am` for DCC/Lombok dependencies.

RED: `python -m pytest script/tests/test_publish_int_ruoyi_to_test_tooling.py -k public_website_scoped_current_release -q` -> FAIL, expected reason: publish script had no public Website scoped current release smoke check.

GREEN: `npm test -- --run src/showroom-api.test.js -t "fails fast when current probing fails"` -> PASS.

GREEN: `python -m pytest script/tests/test_publish_int_ruoyi_to_test_tooling.py -k public_website_scoped_current_release -q` -> PASS.

GREEN: `mvn -pl yudao-module-showroom -am -DskipTests compile` -> PASS.

GREEN: `mvn -pl yudao-module-showroom -am "-Dtest=ShowroomPublicReleaseReadbackVerifierTest,ShowroomReleaseAdminPublishIntegrationTest,ShowroomReleaseCurrentApiTest" "-Dsurefire.failIfNoSpecifiedTests=false" test` -> PASS, 12 tests.

GREEN: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js` -> PASS, 38 tests.

GREEN: `python -m pytest script/tests/test_publish_int_ruoyi_to_test_tooling.py -q` -> PASS, 26 tests.

REGRESSION: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/medical-kiosk.test.js` -> FAIL, existing unrelated kiosk narration test expected product narration but received hall narration.

GREEN: `python -X utf8 C:/Users/BJB110/.codex/skills/bug-regression-fix-loop/scripts/validate_bug_regression.py --evidence doc/tasks/20260529-publish-readback-gate/bug-regression-evidence.md` -> PASS.

GREEN: `python -X utf8 C:/Users/BJB110/.codex/skills/backend-api-delivery/scripts/validate_backend_api.py --evidence doc/tasks/20260529-publish-readback-gate/backend-api-evidence.md` -> PASS.

GREEN: `python -X utf8 C:/Users/BJB110/.codex/skills/frontend-feature-delivery/scripts/validate_frontend_feature.py --evidence doc/tasks/20260529-publish-readback-gate/frontend-feature-evidence.md` -> PASS.

GREEN: `python -X utf8 C:/Users/BJB110/.codex/skills/ci-cd-environment-delivery/scripts/validate_cicd_environment.py --evidence doc/tasks/20260529-publish-readback-gate/ci-cd-evidence.md` -> PASS.

GREEN: `python -X utf8 C:/Users/BJB110/.codex/skills/task-closeout-cleanup/scripts/task_closeout.py --task-id 20260529-publish-readback-gate --mode preview` -> PASS, no deletes and no blockers.
