# 产品卡片附件金边标识

## 任务目标

按用户要求调整 Website 展厅产品列表：任意产品只要包含一个或多个附件，该产品卡片增加金色边框；没有附件的产品卡片保持原样。

## BDD 场景

- BDD: 含附件产品卡片显示金色边框 -> Given 展厅产品列表中某个产品 `attachments` 至少包含 1 条记录 / When 用户进入该展厅产品列表 / Then 对应产品卡片显示金色边框。
- BDD: 无附件产品卡片保持普通边框 -> Given 展厅产品列表中某个产品 `attachments` 为空数组 / When 用户进入该展厅产品列表 / Then 对应产品卡片不显示金色边框。

## 里程碑

- [x] M1：确认上一任务已完成并创建本任务文档。
- [x] M2：新增 RED 回归测试复现含附件卡片缺少金边标记。
- [x] M3：实现含附件卡片金色边框。
- [x] M4：运行验证、更新证据并提交本任务改动。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-product-card-attachments.spec.js`
- `npm run build`

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否。只使用已校验的产品 `attachments` 数组判断展示状态。
- `是否从根因和长期维护角度解决`：是。将附件状态作为产品卡片自身 class/data 属性输出，样式由 CSS 统一控制。
- `是否存在临时补丁或绕过`：否。

## 当前状态

completed

## 完成记录

- 产品卡片根据 `attachments.length > 0` 输出 `kiosk-card--has-attachments` 和 `data-product-has-attachments="true"`。
- 含附件产品卡片使用 `2px solid #f2b600` 金色边框；悬停时保持金色系边框和阴影。
- 无附件产品卡片不输出附件状态标记，保持普通边框。
- 验证通过：`npm test -- --run src/medical-kiosk.test.js`，57 tests passed。
- 验证通过：`npx playwright test tests/kiosk-product-card-attachments.spec.js`，1 test passed。
- 验证通过：`npm run build`。
- 诊断记录：`npx playwright test tests/kiosk-gallery.spec.js` 存在非本任务失败，`tests/kiosk-gallery.spec.js:923` reload 后等待 `[data-home-company-entry-card]` 超时；该文件已有未提交改动，本任务未纳入提交。

## Cleanup Keep

- `doc/tasks/20260606-product-card-attachment-gold-border/frontend-feature-evidence.md`
