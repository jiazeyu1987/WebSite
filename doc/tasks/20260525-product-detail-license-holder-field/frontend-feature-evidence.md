# Frontend Feature Evidence：产品详情显示持证人字段

## Feature Goal And Non-Goals

- Goal: 产品详细信息中将 `product_owner_type` 按 IntRuoyi 展厅产品管理列表口径显示为“持证人 / 瑛泰医疗”。
- Goal: 移除用户可见的旧标签“产品归属/类型”。
- Non-goal: 不修改 IntRuoyi 后端合同，不新增接口，不改变产品详情布局。
- Non-goal: 不用 mock 成功、fallback 或静默隐藏缺失字段。

## Requirements And Acceptance IDs

- AC-1: 产品详情字段 `product_owner_type` 的中文标签显示为“持证人”。
- AC-2: 旧标签“产品归属/类型”不出现在产品详情。
- AC-3: `YINGTAI`、`SUBSIDIARY`、`盈泰产品`、`子公司产品` 等既有后端值按管理列表展示为“瑛泰医疗”。
- AC-4: 英文界面同步显示 `License Holder / Yingtai Medical`。

## UI Entry Points, Routes, Components, And Owned Files

- Route: `/` medical kiosk root product detail path.
- Route: `/showroom` shares the same normalized product data contract through Website showroom config.
- Component: `src/medical-kiosk.js` product detail field renderer.
- Owned files:
  - `src/showroom-api.js`
  - `src/showroom-api.test.js`
  - `src/medical-kiosk.test.js`
  - `tests/kiosk-detail.spec.js`

## API Contracts And Data States

- Input contract remains `bilingualPublicFields[]` with `fieldCode`, `labelZh`, `labelEn`, `valueZh`, `valueEn`.
- `product_owner_type` is normalized in Website adapter only:
  - old labels: `产品归属/类型`, `Product Ownership / Type`
  - visible labels: `持证人`, `License Holder`
  - known values: `YINGTAI`, `SUBSIDIARY`, `盈泰产品`, `子公司产品`, `Yingtai Product`, `Subsidiary Product`
  - visible values: `瑛泰医疗`, `Yingtai Medical`
- Empty values remain empty and are filtered by existing product detail rendering.

## BDD Scenarios

- `BDD: 产品详情显示持证人 -> Given IntRuoyi aggregate/release 产品详情包含 product_owner_type / When 用户打开产品详情 / Then 页面显示“持证人”和对应持证人名称`
- `BDD: 产品详情不显示旧归属标签 -> Given 用户打开产品详情 / When 详情字段渲染 / Then 页面不得出现“产品归属/类型”`

## RED

- `RED: npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js --testNamePattern "maps company|installs the first release|loads product detail" -> FAIL, expected reason: aggregate and release mappings still returned 产品归属/类型 / 盈泰产品`

## GREEN

- `GREEN: npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js --testNamePattern "maps company|installs the first release|loads product detail" -> PASS`
- `GREEN: npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js -> PASS`
- `GREEN: npx playwright test tests/kiosk-detail.spec.js --reporter=line -> PASS`
- `GREEN: npm run build -> PASS`
- `GREEN: node --input-type=module live release read-only probe -> PASS, current product-detail-1 raw owner field is 产品归属/类型 / 盈泰产品 and Website adapter maps it to 持证人 / 瑛泰医疗`
- `GREEN: npm test -- --run -> PASS`

## Responsive, Accessibility, Loading, Empty, Error, And Permission Checks

- Responsive: no layout or CSS change; existing product detail responsive structure remains unchanged.
- Accessibility: no role or focus behavior changed; field text changes only.
- Loading: existing release/runtime loading behavior unchanged.
- Empty: empty normalized values continue to be filtered by the existing field renderer.
- Error: missing `bilingualPublicFields` still fails fast through existing contract checks.
- Permission: public Website display has no permission-gated branch in this path.

## E2E Or Component Verification Path

- Component path: `src/medical-kiosk.test.js` opens product detail and confirms `License Holder / Yingtai Medical` renders.
- Adapter path: `src/showroom-api.test.js` verifies both legacy aggregate and installed release data normalize `product_owner_type`.
- E2E path: `tests/kiosk-detail.spec.js` opens `/`, switches to product detail, and confirms old English label/value are absent.
- Live read-only path: `GET http://127.0.0.1:48081/showroom/release/current` plus current `product-detail-1` confirms the real backend still emits the old field label/value and the Website adapter maps it to the requested display.

## Blockers And Follow-Up Skills

- Blockers: none.
- Follow-up: none required unless IntRuoyi later changes the holder contract to expose multiple distinct holder names.
