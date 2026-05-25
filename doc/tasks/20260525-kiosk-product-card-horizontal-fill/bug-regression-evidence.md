# Bug Regression Evidence: 产品卡片图片左右留白

## Bug Summary And Expected Behavior

- Symptom: 产品图片源文件带有内部白边时，即使 `<img>` 元素已 `object-fit: cover`，视觉上仍会出现左右留白。
- Expected: 产品卡片图片整体居中放大，裁掉图片内部白边，让左右边缘不留明显空白，主体保持居中。

## Reproduction Command Or Path

- Path: 打开 `/`，切换到第一个非首页展厅，观察 `[data-product-card] .kiosk-card__image`。
- Command: `npx playwright test tests/kiosk-gallery.spec.js --grep=portrait --reporter=line`

## Root Cause

- 当前 CSS 只让 `<img>` 元素覆盖卡片内容区，不能裁掉图片文件内部自带的左右空白。

## Regression Test Added Or Updated

- Updated: `tests/kiosk-gallery.spec.js`
- The portrait gallery test will assert that the rendered image width is at least `1.3x` the card content width while remaining centered and using `object-fit: cover`.

## RED Command And Expected Failure

- RED: `npx playwright test tests/kiosk-gallery.spec.js --grep=portrait --reporter=line` -> expected FAIL before CSS scale because rendered image width is only the card content width.

## GREEN Command And Passing Result

- GREEN: `npx playwright test tests/kiosk-gallery.spec.js --grep=portrait --reporter=line` -> PASS
- GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS
- GREEN: `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js --reporter=line` -> PASS
- GREEN: `npm run build` -> PASS

## Verification

- The updated Playwright regression checks that the first product image renders at least `1.3x` wider than the card content width, keeps `object-fit: cover`, and remains clickable through to product detail.
- Unit tests, affected browser tests, and production build passed after the CSS fix.

## Risk And Regression Scope

- Scope is limited to root `/` non-home product cards.
- `/showroom`, home hero, company detail image, product detail image, API contracts, and image assets are unchanged.

## Blockers And Follow-Up Actions

- None.
