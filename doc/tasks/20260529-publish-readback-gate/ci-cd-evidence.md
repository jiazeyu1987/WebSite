# CI/CD Evidence

## Scope

IntRuoyi Website deployment tooling and nginx smoke checks.

## Contract

Deployment validation must verify the scoped current-release endpoint through the Website public origin and fail if it returns Website HTML or a mismatched release.

## Environment

- Target script: `D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\script\deploy\publish-int-ruoyi.ps1`
- Target compose file: `D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\script\deploy\int-ruoyi-test\docker-compose.yml`
- Public Website origin is configured through `showroom.release.public-website-origin`.

## Commands

- `python -m pytest script/tests/test_publish_int_ruoyi_to_test_tooling.py -k public_website_scoped_current_release -q`
- `python -m pytest script/tests/test_publish_int_ruoyi_to_test_tooling.py -q`

## Secrets

- No new secret is introduced.
- The public Website origin uses host and port deployment parameters, not credentials.

## Pipeline

The deployment script now runs scoped current-release read-back after public HTTP readiness checks and before cleanup. It compares backend and Website public `releaseId` and `manifestHash`.

## RED

`python -m pytest script/tests/test_publish_int_ruoyi_to_test_tooling.py -k public_website_scoped_current_release -q` -> FAIL before implementation because the publish script lacked scoped Website current read-back.

## GREEN

`python -m pytest script/tests/test_publish_int_ruoyi_to_test_tooling.py -q` -> PASS, 26 tests.

## Rollback

Revert deployment script/config changes and restore prior deployment command behavior.

## Verification

Deployment script now checks backend and Website public scoped current URLs after HTTP readiness and fails with `SHOWROOM_WEBSITE_CURRENT_READBACK_FAILED` when the Website public origin does not return JSON matching backend `releaseId` and `manifestHash`.

## Blockers

- None for deployment tooling targeted verification.
