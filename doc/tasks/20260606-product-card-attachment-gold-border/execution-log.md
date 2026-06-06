# 产品卡片附件金边标识执行日志

## BDD

- BDD: 含附件产品卡片显示金色边框 -> Given 展厅产品列表中某个产品 `attachments` 至少包含 1 条记录 / When 用户进入该展厅产品列表 / Then 对应产品卡片显示金色边框。
- BDD: 无附件产品卡片保持普通边框 -> Given 展厅产品列表中某个产品 `attachments` 为空数组 / When 用户进入该展厅产品列表 / Then 对应产品卡片不显示金色边框。

## TDD

- RED: `npm test -- --run src/medical-kiosk.test.js` -> FAIL, 新增用例失败于含附件产品卡片缺少 `kiosk-card--has-attachments`，确认当前产品卡片没有附件状态标记。
- GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS, 57 tests passed。
- GREEN: `npx playwright test tests/kiosk-product-card-attachments.spec.js` -> PASS, 1 test passed。
- GREEN: `npm run build` -> PASS。

## 变更记录

- 任务启动：上一任务 `20260606-product-detail-inline-attachments` 已 completed；本任务只处理产品列表卡片的附件状态视觉标识。
- 实现完成：含附件卡片输出 class/data 状态并使用金色边框，无附件卡片保持普通样式。
- 诊断记录：`npx playwright test tests/kiosk-gallery.spec.js` -> FAIL, `tests/kiosk-gallery.spec.js:923` 在既有用例 reload 后等待 `[data-home-company-entry-card]` 超时；该失败与本次金边逻辑无直接关系，且 `tests/kiosk-gallery.spec.js` 已有未提交改动，本任务未修改或提交该文件。
