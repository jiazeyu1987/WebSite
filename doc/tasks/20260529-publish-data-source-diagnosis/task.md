# 20260529-publish-data-source-diagnosis

## Task Goal

Diagnose whether the Website data mismatch after manual showroom publish is caused by the exported release package containing stale product data, or by Website loading an older release/cache instead of the newly published release.

## Milestones

- [x] Create task record before investigation.
- [x] Inspect release/export and Website loading code paths.
- [x] Find deterministic evidence for `product_002` and `product_001` name source.
- [x] Record conclusion, verification evidence, and blockers.
- [x] Run task closeout cleanup preview.

## Expected Verification

- Identify whether the published release package contains `product_002`.
- Identify whether the published release package contains `product_001` with name `三通旋塞`.
- Identify which release/current pointer Website should load and where stale data can still enter.

## Current Status

Completed.

## Findings

- Local backend current release `20260529T062609Z-2c8e98f943b3` contains both `product_001` and `product_002`; `product_001` is `三通旋塞-OFF`, `product_002` is `三通旋塞-ON`.
- Local source table `showroom_hall_product` still has active tenant `122` mapping `hall_01 -> product_002`, so the exporter is expected to include it.
- Test backend current release `20260528T213138Z-0bd139dadc8f` also contains `product_002`, and `product_001` is stale test text.
- Test Website public origin `172.30.30.58:8083` returns `index.html` for the scoped current-release endpoint, so public Website loading/proxy is also broken there.

## Final Conclusion

The `product_002` symptom is primarily an export/source-data issue because the backend release package already contains `product_002`. There is also a Website loading/proxy problem on the test Website origin, but that is a separate defect and cannot by itself explain `product_002` being present in the backend package.

## Cleanup Keep

- `doc/tasks/20260529-publish-data-source-diagnosis/bug-regression-evidence.md`

## Final Verification

- PASS: `python -X utf8 C:/Users/BJB110/.codex/skills/bug-regression-fix-loop/scripts/validate_bug_regression.py --evidence doc/tasks/20260529-publish-data-source-diagnosis/bug-regression-evidence.md`
- PASS: `python -X utf8 C:/Users/BJB110/.codex/skills/task-closeout-cleanup/scripts/task_closeout.py --task-id 20260529-publish-data-source-diagnosis --mode preview` -> no deletes, no blockers.

## Constraints

- No fallback success or silent downgrade.
- Do not mutate live IntRuoyi business data during diagnosis.
- Preserve unrelated working tree changes.
