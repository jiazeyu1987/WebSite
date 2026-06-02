# Feature Evidence

## Feature

手机竖屏非首页展厅产品卡片网格行距一致，避免桌面隐式行高在手机端撑出额外空白。

## Acceptance

- 手机 390px 竖屏进入第一个展厅后，产品卡片网格 computed `grid-auto-rows` 为 `auto`。
- 相邻两行产品卡片的可见垂直间距等于 CSS row gap。
- 产品卡仍保持 16:9 横向比例，并能点击进入产品详情。

## Entry Points

- UI route: `/`
- Component/style scope: `src/medical-kiosk.css`
- Regression test: `tests/kiosk-gallery.spec.js`

## BDD

BDD: 手机端产品卡片行距一致 -> Given 用户在手机竖屏进入非首页展厅；When 产品卡片以两列网格展示；Then 相邻行可见间距等于 CSS row gap，且卡片仍可进入详情页。

## RED

RED: `npx playwright test kiosk-gallery.spec.js --grep "portrait non-home gallery keeps landscape card ratio"` -> FAIL, computed `grid-auto-rows` 为 `minmax(132px, auto)`。

## GREEN

GREEN: `npx playwright test kiosk-gallery.spec.js --grep "portrait non-home gallery keeps landscape card ratio"` -> PASS。

## Verification

- `npm test -- --run src/medical-kiosk.test.js` -> PASS。
- `npm run build` -> PASS。
- Loading/empty/error/permission states were not changed; the fix is limited to responsive layout row sizing.

## Blockers

无。
