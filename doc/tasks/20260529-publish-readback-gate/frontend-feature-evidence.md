# Frontend Feature Evidence

## Scope

Website showroom release runtime startup and current-release sync behavior.

## Contract

Website must not render an old cached active release as current when the scoped current-release endpoint fails or returns invalid content.

## BDD

BDD: Cached release is not silently activated -> Given an old active release is cached, When current-release probing fails during startup, Then `onStatusChange` reports an error and `onActiveConfig` is not called with the stale cached release as the current page state.
BDD: Confirmed current release activates normally -> Given current-release probing succeeds, When a new release is available, Then Website activates the new release normally.

## RED

RED: `npm test -- --run src/showroom-api.test.js -t "fails fast when current probing fails"` -> FAIL, startup resolved successfully and activated cached data.

## GREEN

GREEN: `npm test -- --run src/showroom-api.test.js -t "fails fast when current probing fails"` -> PASS.

GREEN: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js` -> PASS, 38 tests.

## Verification

The runtime now waits for current probing before activating cached release data. If current probing fails, it records an update-failed status and rejects startup instead of calling `onActiveConfig` with the stale cached release. If the probe confirms the cached release is still current, it activates that cached release.

## Acceptance

- Startup rejects when the scoped current endpoint is unavailable and no stale cached release is rendered as current.
- Startup still activates the cached release after the scoped current endpoint confirms it is the current release.
- New releases still activate through the existing install path when current probing succeeds.

## Blockers

- No blocker for targeted frontend verification.
- Broader Website suite still has one pre-existing kiosk narration assertion failure in `src/medical-kiosk.test.js`, outside this task scope.
