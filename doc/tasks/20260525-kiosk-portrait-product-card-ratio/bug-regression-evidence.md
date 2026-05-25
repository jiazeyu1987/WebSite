# Bug Regression Evidence: 产品卡片图片未铺满

## Bug Summary And Expected Behavior

- Symptom: 非首页展厅产品卡片保持 `16 / 9` 后，卡片内图片仍被 `.kiosk-card__image` 的 `max-height: 96px` 与 `object-fit: contain` 限制，不能铺满卡片。
- Expected: 产品卡片图片覆盖整张卡片视觉区域，保持图片长宽比，允许裁切，不拉伸变形。

## Reproduction Command Or Path

- Path: 打开 `/`，切换到第一个非首页展厅，观察 `[data-product-card] .kiosk-card__image`。
- Command: `npx playwright test tests/kiosk-gallery.spec.js --grep=portrait --reporter=line`

## Root Cause

- `.kiosk-card__art` 使用内部 padding 给图片留白。
- `.kiosk-card__image` 使用 `max-height: 96px` 与 `object-fit: contain`，只保证完整显示图片，没有覆盖卡片区域。

## Regression Test Added Or Updated

- Updated: `tests/kiosk-gallery.spec.js`
- The portrait gallery test now asserts the first product image dimensions cover the card dimensions and computed `object-fit` is `cover`.

## RED Command And Expected Failure

RED: `npx playwright test tests/kiosk-gallery.spec.js --grep=portrait --reporter=line` -> FAIL, expected reason: `imageObjectFit` is `contain` and image height is below card height.

## GREEN Command And Passing Result

GREEN: `npx playwright test tests/kiosk-gallery.spec.js --grep=portrait --reporter=line` -> PASS
GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS
GREEN: `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js --reporter=line` -> PASS
GREEN: `npm run build` -> PASS

## Verification

- The updated Playwright regression checks that the first product image covers the card content area and uses `object-fit: cover`.
- Unit tests, affected browser tests, and production build passed after the CSS fix.

## Risk And Regression Scope

- Scope is limited to root `/` non-home product cards.
- Home hero, company detail image, product detail image, `/showroom`, API contracts, and runtime data flow are unchanged.

## Blockers And Follow-Up Actions

- None.
