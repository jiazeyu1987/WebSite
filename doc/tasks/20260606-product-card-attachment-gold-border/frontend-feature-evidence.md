# Frontend Feature Evidence

## Feature

产品列表中含任意附件的产品卡片增加金色边框。

## Acceptance Criteria

- `attachments.length > 0` 的产品卡片输出附件状态标记并显示金色边框。
- `attachments.length === 0` 的产品卡片不输出附件状态标记且保持普通边框。
- 点击含附件卡片进入详情的行为不变。

## BDD

- BDD: 含附件产品卡片显示金色边框 -> Given 展厅产品列表中某个产品 `attachments` 至少包含 1 条记录 / When 用户进入该展厅产品列表 / Then 对应产品卡片显示金色边框。
- BDD: 无附件产品卡片保持普通边框 -> Given 展厅产品列表中某个产品 `attachments` 为空数组 / When 用户进入该展厅产品列表 / Then 对应产品卡片不显示金色边框。

## Evidence

- RED: `npm test -- --run src/medical-kiosk.test.js` -> FAIL, 当前实现没有给含附件产品卡片输出附件状态 class/data 标记。
- GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS, 57 tests passed。
- GREEN: `npx playwright test tests/kiosk-product-card-attachments.spec.js` -> PASS, 1 test passed。
- GREEN: `npm run build` -> PASS。

## Verification

- `npm test -- --run src/medical-kiosk.test.js` -> PASS, 57 tests passed。
- `npx playwright test tests/kiosk-product-card-attachments.spec.js` -> PASS, 1 test passed。
- `npm run build` -> PASS。

## Blockers

- None.

## Residual Risk

- `npx playwright test tests/kiosk-gallery.spec.js` currently fails in an existing state-isolation path at `tests/kiosk-gallery.spec.js:923`; the failure is outside this feature and the file had pre-existing unstaged edits.
