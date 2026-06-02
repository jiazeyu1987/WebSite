# Bug Regression Evidence

## Bug Summary

手机竖屏非首页展厅中，产品卡片行间距可能被桌面隐式行高撑大，导致截图红框处出现不一致空白。

## Expected Behavior

手机竖屏产品网格应使用实际卡片高度排列，相邻行的可见垂直间距应等于 CSS row gap。

## Reproduction

`npx playwright test kiosk-gallery.spec.js --grep "portrait non-home gallery keeps landscape card ratio"`

## Root Cause

桌面规则 `.kiosk-shell[data-kiosk-screen="gallery"] .kiosk-gallery__grid` 的 `grid-auto-rows: minmax(132px, auto)` 特异性高于手机端 `.kiosk-gallery__grid` 覆盖，手机端仍保留 132px 隐式行高。

## Regression Test

更新 `tests/kiosk-gallery.spec.js` 的手机竖屏用例，断言 computed `grid-auto-rows` 为 `auto`，并断言可见行距与 CSS row gap 一致。

## RED

RED: `npx playwright test kiosk-gallery.spec.js --grep "portrait non-home gallery keeps landscape card ratio"` -> FAIL，收到 `minmax(132px, auto)`，预期 `auto`。

## GREEN

GREEN: `npx playwright test kiosk-gallery.spec.js --grep "portrait non-home gallery keeps landscape card ratio"` -> PASS。

## Verification

- `npm test -- --run src/medical-kiosk.test.js` -> PASS。
- `npm run build` -> PASS。

## Blockers

无。
