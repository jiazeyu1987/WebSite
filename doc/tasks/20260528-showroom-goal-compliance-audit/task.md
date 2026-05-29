# 20260528-showroom-goal-compliance-audit

## Task Goal

Verify whether the current showroom-related functionality matches `D:\ProjectPackage\Int\IntRuoyi\实现目标\展厅目标最新.txt`.

## Milestones

- [x] Extract observable requirements from the latest showroom target file.
- [x] Inspect current showroom frontend/backend implementation and tests.
- [x] Run available verification commands without mock success or fallback.
- [x] Record requirement-by-requirement pass/fail evidence.

## Expected Verification

- Build/test commands from the showroom frontend repository.
- Existing Playwright or Vitest coverage for showroom product, company, audio, AI, file, and showcase management behavior.
- Runtime or code evidence for integration points where live services cannot safely be mutated during this audit.

## Current Status

Completed - verification result: FAIL / BLOCKED.

The current showroom implementation has broad product/company/hall management coverage, but it is not fully compliant with `D:\ProjectPackage\Int\IntRuoyi\实现目标\展厅目标最新.txt`. Release assembly can silently skip halls or products instead of blocking with an exact reason, backend targeted verification fails because tenant context is missing in release/narration tests, and the TEST public release pointer is currently unavailable.

## Constraints

- Use real paths and existing implementation evidence.
- Do not modify IntRuoyi data during this audit.
- Treat missing service credentials, missing backend endpoints, or uncovered behavior as not verified.

## Final Verification

- Website unit/build verification passed.
- Admin showroom static behavior scripts passed.
- Backend targeted showroom Maven verification failed with missing tenant context in narration and release publisher tests.
- TEST environment health is up, but `http://172.30.30.58:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current` returns `503 SHOWROOM_RELEASE_UNAVAILABLE`, so the current public release cannot be verified.

See `verification-report.md` for the requirement-by-requirement evidence.

## Cleanup Keep

- `doc/tasks/20260528-showroom-goal-compliance-audit/verification-report.md`
