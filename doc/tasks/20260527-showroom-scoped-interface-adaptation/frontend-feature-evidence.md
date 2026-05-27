# Frontend Feature Evidence: scoped IntRuoyi showroom release adaptation

## Feature Goal

Adapt Website showroom runtime to IntRuoyi's scoped public release contract so real pages load with explicit `siteKey=yingtai-showroom` and `stage=TEST`.

## Non-Goals

- Do not re-enable old `/showroom/release/current` or `/showroom/display/website-config` as fallback paths.
- Do not mock release success or hide backend failures.
- Do not change unrelated kiosk/showroom UI behavior.

## Requirements And Acceptance

- AC-SCOPE-1: Runtime requests must use `/showroom/sites/{siteKey}/stages/{stage}/release/current`.
- AC-SCOPE-2: Missing `siteKey/stage` must still fail before network access.
- AC-SCOPE-3: Direct Website config loading must assemble config from active release manifest/documents/assets.
- AC-SCOPE-4: Real IntRuoyi publish must update current scoped release and Website must read it.

## Entry Points And Owned Files

- Routes: `/`, `/showroom`.
- Components/runtime: `src/showroom-api.js`, `src/showroom-release-runtime.js` consumers.
- Tests: `src/showroom-api.test.js`.
- Config: `.env.local`.

## API Contracts And Data States

- Required scope: `siteKey=yingtai-showroom`, `stage=TEST`.
- Current endpoint: `/showroom/sites/yingtai-showroom/stages/TEST/release/current`.
- Manifest base: `/showroom/sites/yingtai-showroom/stages/TEST/release`.
- Asset base: `/showroom/sites/yingtai-showroom/stages/TEST/assets`.
- New published release: `20260527T082021Z-60d387398364`.

## BDD Scenarios

- BDD: Website 使用显式站点阶段加载发布接口 -> Given Website 运行在真实 IntRuoyi 后端 / When `/showroom` 或 kiosk runtime 启动 / Then 前端必须使用配置的 `siteKey` 和 `stage` 请求 scoped release current，且不得访问旧 release current。
- BDD: 缺少站点阶段时仍快速失败 -> Given 发布运行时没有可解析的 `siteKey` 或 `stage` / When 前端准备请求公开展厅接口 / Then 请求必须在发出网络请求前失败并显示 `SHOWROOM_SITE_SELECTOR_REQUIRED`。
- BDD: 重新发布后 Website 可读取 active release -> Given IntRuoyi 已为目标 scope 完成一次发布 / When Website 调用 scoped release current / Then 返回 `200` 与当前 release 元数据。

## RED:

- `npm test -- --run src/showroom-api.test.js -t "loads and maps the scoped active release documents"` -> FAIL, current code requested obsolete scoped `display/website-config` and received 404.
- Live API probe against new release -> FAIL, direct config loader recomputed manifest content hash with fixture ordering assumptions and rejected real manifest.
- `npm test -- --run src/showroom-api.test.js -t "accepts the live backend manifest when the declared manifestHash matches current but entry order differs"` -> FAIL, reproduced manifest order/hash mismatch.

## GREEN:

- `POST /admin-api/showroom/release/publish` -> PASS, current release changed to `20260527T082021Z-60d387398364`.
- Live Website API probe -> PASS, mapped company `16`, 8 showrooms, first showroom 24 products, first product `product_002`.
- `npm test -- --run src/showroom-api.test.js` -> PASS, 25 tests.
- `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/medical-kiosk.test.js` -> PASS, 74 tests.
- `npm run build` -> PASS.

## Responsive, Accessibility, Loading, Empty, Error, Permission

- Loading/error: real Playwright check confirmed `/` and `/showroom` reached `data-load-state="ready"` with no `SHOWROOM_SITE_SELECTOR_REQUIRED` or runtime error text.
- Permission/auth: publish used real IntRuoyi admin login with `tenant-id=1`; public scoped release endpoints remained anonymous.
- Empty states: unchanged; no fallback or mock data added.

## E2E / Browser Path

- Playwright opened `http://127.0.0.1:5188/showroom` and `http://127.0.0.1:5188/`.
- Both pages reached ready state.
- Observed release requests used scoped URLs for release current, manifest, documents, and assets.

## Verification

- Focused RED/GREEN tests, scoped API regression, affected app/kiosk tests, production build, real IntRuoyi publish, live API probe, and Playwright browser ready-state check all completed.

## Blockers And Follow-Up

- Initial publish attempt crashed local IntRuoyi JVM due insufficient native memory. After stopping a stale `vite build --mode test` process and restarting backend, publish passed.
