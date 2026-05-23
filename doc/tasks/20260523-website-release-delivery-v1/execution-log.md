INFO: Previous Website task `20260523-intruoyi-release-doc-review` is completed, so Website release delivery implementation can start.
BDD: First install blocks until a full verified release exists -> Given no active release / When initial sync fails / Then app does not enter showroom route.
BDD: Existing active release survives update failure -> Given active release exists / When new release verify fails / Then current active remains visible and failure is surfaced.
BDD: Offline boot uses only verified active release -> Given network is offline and active release exists / When app boots / Then app renders from local release without changing active pointer.
BDD: GC only removes unreferenced assets -> Given active and retained releases exist / When new release activates / Then GC keeps assets still referenced by active or retained releases.
BDD: Release runtime installs only verified releases -> Given no active release / When probe, manifest, documents, and assets all pass integrity verification / Then runtime stores the release and atomically marks it active.
BDD: First install fails fast on quota overflow -> Given no active release and installBytes exceeds local policy / When runtime prechecks storage / Then install stops with a blocking quota error and the page does not render partial content.
BDD: Ready UI exposes release sync state -> Given a verified active release is already visible / When background update fails / Then the current UI remains visible and an explicit update-failed banner is rendered.
INFO: Started frontend implementation in owned files: `src/showroom-api.js`, `src/showroom-release-runtime.js`, `src/showroom-release-fixture.js`, `src/showroom-app.js`, `src/medical-kiosk.js`, `src/showroom-app.css`, `src/medical-kiosk.css`, `vite.config.js`, `src/showroom-api.test.js`, `src/showroom-app.test.js`.
RED: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/main-entry.test.js` -> FAIL, legacy showroom-api assertion still matched the pre-release payload expectation and failed with `expected 'target_market' to be 'name'`.
RED: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/main-entry.test.js` -> FAIL, new release runtime tests exposed unresolved update-failure retention, offline boot, and retention/GC cases (3 failing tests).
GREEN: `npm test -- --run src/showroom-app.test.js src/main-entry.test.js` -> PASS
GREEN: `npm test -- --run src/showroom-api.test.js -t "installs the first release only after manifest, documents, and assets verify successfully"` -> PASS
REGRESSION: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/main-entry.test.js` -> FAIL, regression surface narrowed to 1 remaining failing test: `createShowroomReleaseRuntime > keeps the current active release and records the failure when a new asset fails verification`; current fixture corruption still does not preserve the active-release expectation end to end.
GREEN: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/main-entry.test.js` -> PASS
REGRESSION: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/main-entry.test.js` -> PASS, focused release runtime + showroom UI suite is green after fixing the update-failure-retains-active path.
INFO: Focused release runtime suite is green. Build, full Vitest, and Playwright remain pending and should be the next verification gates.
GREEN: `npm test -- --run` -> PASS, 6 files / 39 tests passed.
GREEN: `npm run build` -> PASS, Vite production build completed successfully; emitted browser-compatibility warning that `node:crypto` was externalized from `src/showroom-api.js`, but the build did not fail.
INFO: Before rerunning Playwright, cleaned the residual listener left on `127.0.0.1:4174` by the previously aborted browser run to avoid a false port-conflict failure.
RED: `npx playwright test` -> FAIL/TIMEOUT, command timed out after `244032ms` without a normal test summary or per-spec completion result.
RED: `npx playwright test --reporter=line --workers=1 --max-failures=1` -> FAIL, timeout narrowed to `tests/kiosk-company-detail-image-fill.spec.js:87:1`; the spec waited 120s for `[data-home-company-entry-card]` because the page entered error state after the test still mocked only legacy `website-config`. Evidence: `test-results/kiosk-company-detail-image-b5dbb-fills-the-desktop-hero-card/error-context.md`.
GREEN: `npx playwright test tests/kiosk-company-detail-image-fill.spec.js --reporter=line --workers=1` -> PASS after switching the spec to release-route mocks.
RED: `npx playwright test --reporter=line --workers=1 --max-failures=1` -> FAIL again, next blocker narrowed to `tests/kiosk-gallery.spec.js:422:1`; the spec evaluated layout while the page was still on the loading screen, so `voiceScrollHeight` remained `0`. Evidence: `test-results/kiosk-gallery-desktop-dual-93372-arration-scrolls-internally/error-context.md`.
GREEN: `npx playwright test tests/kiosk-gallery.spec.js --reporter=line --workers=1 --max-failures=1` -> PASS after waiting for `[data-home-company-entry-card]` before measuring layout; the whole `kiosk-gallery.spec.js` file passed.
RED: `npx playwright test --reporter=line --workers=1` -> FAIL, remaining failures narrowed to `tests/showroom-app.spec.js`:
  - `keeps the kiosk homepage on root and renders the bilingual showroom company flow on /showroom`
    - old assertion expected a legacy CDN audio URL, but runtime provided a `blob:` URL backed by the installed release cache.
    - evidence: `test-results/showroom-app-keeps-the-kio-49ea9-om-company-flow-on-showroom/error-context.md`
  - `mobile showroom landing uses wide controls for language switch and company entry`
    - layout was measured before the page reached ready state, so measured widths were `0`.
    - evidence: `test-results/showroom-app-mobile-showro-c35f7-ge-switch-and-company-entry/error-context.md`
GREEN: `npx playwright test tests/showroom-app.spec.js --reporter=line --workers=1` -> PASS after relaxing the audio-source assertion to accept the release-backed `blob:` URL and waiting for the landing UI before measuring geometry.
GREEN: `npx playwright test` -> PASS, 23 browser tests passed in `8.1s`.
REGRESSION: Browser gate is now green after migrating legacy Playwright mocks to release routes and tightening ready-state waits before geometry assertions.
