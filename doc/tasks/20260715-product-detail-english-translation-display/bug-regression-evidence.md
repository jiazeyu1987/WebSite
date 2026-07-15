# Bug Regression Evidence

## Bug Summary And Expected Behavior

- Bug: 产品详情英文页按 `valueEn` 过滤字段，导致英文显示字段可能与中文不同。
- Expected: 英文页沿用中文详情字段集合和顺序，只把标题和值切换为英文翻译内容。

## Reproduction

- Command: `npm test -- --run src/medical-kiosk.test.js -t "renders English product details from the same field set as Chinese details"`。
- Initial result: FAIL，英文详情额外显示 `English-only Note: This field should not be displayed`。

## Root Cause

- `getVisibleBilingualFields` 原先在英文状态直接映射 `labelEn/valueEn` 后按 `valueEn` 过滤，字段集合被当前语言值决定。
- 该逻辑会隐藏中文有值但英文缺值的字段，也会显示中文无值但英文有值的字段。

## Regression Test

- Added: `src/medical-kiosk.test.js` 中 `renders English product details from the same field set as Chinese details`。
- Coverage: 英文产品详情应包含中文有值字段的英文翻译，并排除中文无值的英文独有字段。

## RED / GREEN

- RED: `npm test -- --run src/medical-kiosk.test.js -t "renders English product details from the same field set as Chinese details"` -> FAIL。
- GREEN: `npm test -- --run src/medical-kiosk.test.js -t "renders English product details from the same field set as Chinese details"` -> PASS。
- GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS，75 tests passed。
- GREEN: `npx playwright test tests/kiosk-detail.spec.js` -> PASS，3 tests passed。

## Risk And Regression Scope

- Scope: Website 展厅产品详情字段渲染。
- Risk: 已发布数据若中文字段有值但英文翻译为空，会从“静默隐藏”变为显式错误；这是预期 fail-fast，避免英文页继续展示不完整内容。

## Verification

- PASS: `npm test -- --run src/medical-kiosk.test.js`，75 tests passed。
- PASS: `npx playwright test tests/kiosk-detail.spec.js`，3 tests passed。

## Blockers And Follow-Up

- 无代码阻塞。
- 数据侧仍需确保一键翻译产出的 `*_en` 字段随产品发布和展厅 release 一起发布。
