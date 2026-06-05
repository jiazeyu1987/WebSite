# 旧展厅产品详情附件字段兼容执行日志

## BDD

- BDD: 历史 product-detail 文档缺附件字段可加载 -> Given 已发布 release 的 product-detail 文档缺少 `attachments` 字段 / When Website 安装并映射该 release / Then 产品详情配置应加载成功且该产品附件为 `[]`。
- BDD: 聚合配置缺附件字段可加载 -> Given 当前 website-config 聚合产品缺少 `attachments` 字段 / When Website 映射聚合配置 / Then 产品应加载成功且附件为 `[]`。

## TDD

- RED: `npm test -- --run src/showroom-api.test.js` -> FAIL, 新增 2 个用例分别失败于 `showrooms[0].products[0].attachments is required.` 与 `attachments is required.`，确认缺字段仍被强制必填。
- GREEN: `npm test -- --run src/showroom-api.test.js` -> PASS, 37 tests passed。
- GREEN: `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js` -> PASS, 92 tests passed。
- GREEN: `npm run build` -> PASS。

## 变更记录

- 任务启动：确认上一任务 `20260605-showroom-product-attachments` 已 completed；本任务只处理 Website 历史 release 文档兼容。
- 实现完成：`attachments` 字段按用户要求改为可选，缺失或为 `null` 时映射为空数组，字段存在时仍严格校验附件项。
