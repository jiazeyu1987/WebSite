# Task: Publish Frontend And Backend Code

## Goal

Publish the requested frontend and backend code only after the deployment target, release scope, required credentials, verification gates, and rollback path are explicit.

## Current Status

Blocked on missing release prerequisites.

## Milestones

- [x] Inspect repository policy and CI/CD delivery contract.
- [x] Check the previous task directory state.
- [x] Inspect frontend package scripts and local publish helper.
- [x] Inspect related frontend/backend repository Git state at a high level.
- [ ] Confirm release scope, target environment, deployment commands, credentials, and rollback expectations.
- [ ] Run required build/test/deploy verification.
- [ ] Publish the approved frontend/backend scope.
- [ ] Record final verification and commit only current-task changes if verification passes.

## Expected Verification

- Frontend: `npm test`, `npm run build`, and Playwright real user path verification when a real target is available.
- Backend: service-specific test/build/deploy commands for the selected backend repository or repositories.
- CI/CD evidence: deployment target, artifacts, secrets/owners, manual gates, rollback procedure, and post-deploy validation.

## BDD Scenarios

BDD: Explicit release target required -> Given a request to publish frontend and backend code / When no target environment, service list, credentials, deployment command, or rollback expectation is provided / Then the agent must stop and report the exact missing prerequisites instead of guessing or using a fallback target.

BDD: Verified release only -> Given a release scope and deployment target are explicit / When build, test, deploy, and post-deploy readback run / Then failures must block the release and no mock success may be recorded.

## Findings

- `D:\ProjectPackage\Website` is a Vite frontend with `npm test`, `npm run build`, and `run-website.bat` for local stable preview.
- Related backend repositories exist under `D:\ProjectPackage\Int\...`, but this request does not specify which backend service or deployment target to publish.
- Several frontend/backend repositories have existing uncommitted changes, so publishing or committing all changes blindly would risk including unrelated work.

## Blocker

Missing required deployment inputs:

- Target environment or URL.
- Exact frontend/backend repositories or services to publish.
- Deployment command or CI/CD pipeline to invoke.
- Required credentials/secrets or confirmation they are already configured.
- Rollback procedure and post-deploy validation path.

## Impact

No frontend/backend deployment, push, or release activation was performed. Proceeding without these inputs would violate the repository no-fallback and fail-fast policies.
