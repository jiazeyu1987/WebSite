# Execution Log

BDD: Website build should fail fast before Vite copies into a locked dist asset -> Given a stale `dist/kiosk-home-hero.png` cannot be overwritten on Windows, When the release package runs `npm run build`, Then the build should stop during a clear Website preflight step before Vite starts copying public assets and report the locked output path.

START: Investigate Vite public asset copy failure from `public/kiosk-home-hero.png` to `dist/kiosk-home-hero.png`.

CHECK: Current local `npm run build` in Website -> PASS after transient lock cleared, confirming the reported failure is tied to a Windows file lock during default `dist` overwrite.

RED: `python -X utf8 -m pytest script\tests\test_publish_int_ruoyi_to_test_tooling.py -q` in `D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro` -> FAIL, expected reason: release script still built Website into default repo `dist`.

GREEN: `python -X utf8 -m pytest script\tests\test_publish_int_ruoyi_to_test_tooling.py -q` -> PASS, 24 passed.

GREEN: `npm run build -- --outDir D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\tmp\website-build-ebusy-dist-verify\website\dist --emptyOutDir` -> PASS, release-package shaped Website output contains `index.html` and `kiosk-home-hero.png`.

GREEN: `python -X utf8 -m pytest script\tests\test_publish_int_ruoyi_to_test_tooling.py script\tests\test_runtime_control_ops_scripts.py -q` -> PASS, 29 passed.

GREEN: PowerShell parser check for `publish-int-ruoyi.ps1` -> PASS.

GREEN: `npm run build` in Website -> PASS.

CLOSEOUT: `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260529-website-build-ebusy-dist --mode preview` -> PASS, keep task / execution log / bug regression evidence, delete `<none>`, blocked `<none>`, warnings `<none>`.
