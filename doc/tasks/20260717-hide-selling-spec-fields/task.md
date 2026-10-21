# 20260717 产品详情隐藏卖点与型号字段

## Task Goal

隐藏展厅产品详情中的 `卖点文案` / `Selling Points` 与 `型号规格` / `Model Specification` 字段；中文和英文都不显示。仅调整前端展示字段，不删除后端字段、发布数据或管理端能力。

## Milestones

- [x] 建立任务记录并完成经验门禁。
- [x] 补充失败回归测试。
- [x] 实现字段隐藏。
- [x] 运行目标测试和构建验证。

## Expected Verification

- 产品详情中文不显示 `core_selling_points`、`model_specification`。
- 产品详情英文不显示对应字段。
- 其它字段仍显示且保持中英文字段集合一致。

## 经验门禁

- BDD + TDD：先失败测试，再最小实现，最后回归验证。
- 前端展示边界：本次是展示隐藏，不删除后端能力或数据。
- 编码：PowerShell/中文文件读写使用 UTF-8。

## Current Status

completed

## Verification

- RED：目标测试先失败，页面仍显示 `卖点文案`。
- GREEN：目标隐藏用例与英文字段集合用例通过。
- GREEN：`npm test -- --run` 通过，163 tests。
- GREEN：`npm run build` 通过，生成 `dist/assets/index-PGVWNQn3.js`。
- 正式静态站已按用户授权发布，HTTP 首页引用 `/assets/index-PGVWNQn3.js`。
- 正式 Playwright 验证通过：`product-detail-741` 中英文产品详情行均不显示红框字段。
