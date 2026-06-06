# Frontend Feature Evidence

## Feature

产品详情附件资料内联展示：有附件时显示在产品标题与标签下方；无附件时不显示附件区域。

## Acceptance Criteria

- 有附件产品打开详情后，`data-product-attachments-section` 位于 `data-product-summary-content` 内。
- 有附件产品仍按图片、视频、文本分组展示，并保留点击打开附件命令。
- 无附件产品打开详情后，不渲染 `data-product-attachments-section`、`data-product-attachments-title` 和 `data-product-attachments-empty`。

## BDD

- BDD: 有附件产品在标题下方显示附件资料 -> Given 产品详情存在图片、视频和文本附件 / When 用户打开该产品详情 / Then 附件资料显示在产品标题与产品标签下方的同一产品摘要区域，且仍可点击打开附件。
- BDD: 无附件产品不显示附件资料 -> Given 产品详情附件列表为空 / When 用户打开该产品详情 / Then 页面不渲染附件资料区域，也不显示“当前产品未发布附件资料”空状态。

## Evidence

- RED: `npm test -- --run src/medical-kiosk.test.js` -> FAIL, 当前实现缺少 `data-product-summary-content` 且空附件产品仍显示 `data-product-attachments-section`。
- GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS, 56 tests passed。
- GREEN: `npx playwright test tests/kiosk-detail.spec.js` -> PASS, 3 tests passed。
- GREEN: `npm run build` -> PASS。

## Verification

- `npm test -- --run src/medical-kiosk.test.js` -> PASS, 56 tests passed。
- `npx playwright test tests/kiosk-detail.spec.js` -> PASS, 3 tests passed。
- `npm run build` -> PASS。

## Blockers

- None.
