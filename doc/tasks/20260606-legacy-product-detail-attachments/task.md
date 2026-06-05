# 旧展厅产品详情附件字段兼容

## 任务目标

修复 Website 运行时报错 `product-detail-1.attachments is required.`。产品 `attachments` 字段改为可选；聚合配置和已发布 product-detail release 文档缺少该字段时，Website 都应解释为该产品没有附件。

## BDD 场景

- BDD: 历史 product-detail 文档缺附件字段可加载 -> Given 已发布 release 的 product-detail 文档缺少 `attachments` 字段 / When Website 安装并映射该 release / Then 产品详情配置应加载成功且该产品附件为 `[]`。
- BDD: 聚合配置缺附件字段可加载 -> Given 当前 website-config 聚合产品缺少 `attachments` 字段 / When Website 映射聚合配置 / Then 产品应加载成功且附件为 `[]`。

## 里程碑

- [x] M1：确认上一任务已完成并创建本任务文档。
- [x] M2：新增 RED 回归测试复现附件字段仍必填。
- [x] M3：实现可选附件字段映射。
- [x] M4：运行验证、更新证据并提交本任务改动。

## 预期验证

- `npm test -- --run src/showroom-api.test.js`
- `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js`
- `npm run build`

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否。用户明确调整契约为 `attachments` 不必填；缺字段按无附件处理。非法附件项、非法类型和资产完整性错误仍 fail fast。
- `是否从根因和长期维护角度解决`：是。将附件字段建模为可选集合，兼容没有附件的产品与历史已发布文档。
- `是否存在临时补丁或绕过`：否。本次是正式契约调整，不绕过校验错误或资产完整性校验。

## 当前状态

completed

## 完成记录

- `attachments` 字段改为可选集合；聚合配置、release product-detail 文档和已安装 release detail 缺字段或为 `null` 时映射为 `[]`。
- 附件字段存在时仍逐项校验附件资产引用、类型、文件名、大小和排序。
- 验证通过：`npm test -- --run src/showroom-api.test.js`，37 tests passed。
- 验证通过：`npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js`，92 tests passed。
- 验证通过：`npm run build`。
