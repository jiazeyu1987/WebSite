# Execution Log

BDD: stale browser self-heals after a Website shell update -> Given a browser still holds incompatible Website local runtime state from an older shell / When it loads the new Website shell / Then the shell must automatically discard only the incompatible Website client state and render the latest showroom layout without requiring manual cache clearing.

BDD: Website entry shell revalidates on refresh -> Given the Website shell has been rebuilt and redeployed / When a browser refreshes the root entry document / Then the browser must revalidate the latest shell instead of continuing to render a stale cached entry page.

INVESTIGATION: `http://127.0.0.1:4173/showroom/sites/yingtai-showroom/stages/TEST/release/current` returns `20260529T144008Z-9968d48ea3c2`.

INVESTIGATION: `website-index` for release `20260529T144008Z-9968d48ea3c2` contains `8` showrooms, so the published release data still includes hall content.

INVESTIGATION: The stale-browser symptom is therefore in the Website client shell or persisted browser state, not in the published release payload itself.

RED: `npm test -- --run src/runtime-client-state.test.js vite.config.test.js` -> FAIL, `src/runtime-client-state.test.js` cannot import `./runtime-client-state.js` because the stale-browser self-healing module does not exist yet.

RED: `npx playwright test tests/stale-browser-runtime-reset.spec.js` -> FAIL, the browser kept stale local state (`Cardiology Hall` stayed English after reload) and the root entry response still returned `Cache-Control: no-cache` instead of `no-store`.

GREEN: `npm test -- --run src/runtime-client-state.test.js src/main-entry.test.js src/vite-config.test.js` -> PASS, 5 tests.

GREEN: `npx playwright test tests/stale-browser-runtime-reset.spec.js` -> PASS, 2 tests.

GREEN: `Start-Process -FilePath cmd.exe -ArgumentList '/c','D:\\ProjectPackage\\Website\\run-website.bat' -WindowStyle Hidden` -> PASS, local preview restarted on `4173`.

GREEN: `Invoke-WebRequest http://127.0.0.1:4173/` -> PASS, root entry now returns `Cache-Control: no-store, no-cache, must-revalidate, max-age=0`, `Pragma: no-cache`, `Expires: 0`.

GREEN: Playwright probe against `http://127.0.0.1:4173/` after forcing `showroom-runtime-client-state-version=legacy-v0` -> PASS, the preview self-healed to `心内介植入展柜`, `productCards=24`, `companyDetailSettings=null`, `titleFontVar=30px`.

GREEN: `python C:\\Users\\BJB110\\.codex\\skills\\bug-regression-fix-loop\\scripts\\validate_bug_regression.py --evidence D:\\ProjectPackage\\Website\\doc\\tasks\\20260529-browser-stale-runtime-state-hardening\\bug-regression-evidence.md` -> PASS.
