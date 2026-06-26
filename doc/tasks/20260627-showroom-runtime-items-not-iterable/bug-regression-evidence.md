# Bug 回归证据：Showroom Runtime showroom.items is not iterable

## Bug Summary

用户反馈 `/showroom` 显示 `Showroom Runtime / 展厅数据加载失败 / showroom.items is not iterable`。

## Expected

打开 `/showroom` 应加载最新真实发布包并正常渲染展厅数据。

## Reproduction

- Deterministic reproduction: mutate an installed release cache so `website-index.showrooms[0].items` is missing, then start the runtime with the same current releaseId.
- RED command: `npm test -- --run src/showroom-api.test.js -t "repairs an active release when the cached website index omits mixed items"`.
- Browser observation: local `http://localhost:8083/` began downloading current TEST release documents/assets with no page errors; full first install was not completed within 30 seconds because the package is about 717MB.

## Root Cause

The current backend release document includes `showrooms[].items`, but an already installed browser cache can contain a stale or corrupted `website-index` where `items` is absent. The runtime boot path and same-release sync path read the active cached release and called `mapInstalledReleaseDocumentsToShowroomConfig`; that mapper iterated `showroom.items` directly, producing the native TypeError `showroom.items is not iterable`. Because the error was not classified as `SHOWROOM_RELEASE_BROKEN`, the runtime did not clear and reinstall the cached release.

## Regression Test

Added `repairs an active release when the cached website index omits mixed items` in `src/showroom-api.test.js`. It installs a valid release, deletes `showrooms[0].items` from the cached `website-index`, restarts the runtime, and expects a `cache-corrupted` status plus a reinstall from the authoritative current release.

## RED

RED: npm test -- --run src/showroom-api.test.js -t "repairs an active release when the cached website index omits mixed items" -> FAIL, cached website-index without showrooms[0].items throws TypeError `showroom.items is not iterable`.

`npm test -- --run src/showroom-api.test.js -t "repairs an active release when the cached website index omits mixed items"` -> FAIL with `TypeError: showroom.items is not iterable`.

## GREEN

GREEN: npm test -- --run src/showroom-api.test.js -t "repairs an active release when the cached website index omits mixed items" -> PASS.

- `npm test -- --run src/showroom-api.test.js -t "repairs an active release when the cached website index omits mixed items"` -> PASS.
- `npm test -- --run src/showroom-api.test.js` -> PASS, 51 tests passed.

## Verification

- `npm run build` -> PASS.
- Playwright helper wrote browser evidence under `output/playwright/20260627-showroom-runtime-items-not-iterable/`; the current local page made release/document/asset requests without page errors or failed requests during the sampled window.

## Risk And Regression Scope

Scope is limited to installed release cache recovery. Mapping errors while building config from a newly installed network release still fail fast, so real server package contract problems are not hidden. Regression risk is around release cache boot and same-release polling; covered by existing cache repair tests and the new missing-items cache test.

## Blockers

当前无阻塞。
