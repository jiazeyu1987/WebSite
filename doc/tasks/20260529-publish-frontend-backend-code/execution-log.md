# Execution Log: Publish Frontend And Backend Code

BDD: Explicit release target required -> Given a request to publish frontend and backend code / When no target environment, service list, credentials, deployment command, or rollback expectation is provided / Then the agent must stop and report the exact missing prerequisites instead of guessing or using a fallback target.

BDD: Verified release only -> Given a release scope and deployment target are explicit / When build, test, deploy, and post-deploy readback run / Then failures must block the release and no mock success may be recorded.

CHECK: `package.json` -> Website exposes `npm test`, `npm run build`, and `npm run preview`; no production deploy script is defined.

CHECK: `run-website.bat` -> Local stable preview helper builds the frontend and starts Vite preview on `http://127.0.0.1:4173/`; this is not a backend deploy path.

CHECK: Related repositories -> Website and multiple Int service repositories contain existing uncommitted changes; release scope must be explicit before staging, committing, pushing, or deploying.

BLOCKED: Missing deployment target and scope -> FAIL FAST, no deploy/push/release activation performed.

IMPACT: Cannot truthfully publish frontend/backend code or record a green release without explicit target, service list, credentials or configured pipeline, rollback path, and post-deploy validation.

GREEN: `python -X utf8 -c "<read task files as utf-8>"` -> PASS, task records can be read with explicit UTF-8.

GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260529-publish-frontend-backend-code --mode preview` -> PASS, keep task.md and execution-log.md; delete none; blocked none; warnings none.
