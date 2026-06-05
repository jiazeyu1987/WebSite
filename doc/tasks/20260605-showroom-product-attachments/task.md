# 展厅 Website 产品详情附件展示

## 任务目标

扩展 Website release contract 映射与产品详情页，在产品字段下方展示已发布产品附件。附件按图片、视频、文本分组显示；Win7 壳环境点击发送结构化打开命令，普通浏览器点击显示明确错误，不提供下载兜底。

## BDD 场景

- BDD: release document 映射附件 -> Given product-detail document 包含附件数组 / When Website 安装并映射 release / Then 产品详情状态应包含附件的 assetId、contentHash、文件名、类型和大小。
- BDD: 产品详情渲染附件 -> Given 产品存在图片、视频、文本附件 / When 用户进入产品详情 / Then 附件资料区按类型分组展示可点击条目。
- BDD: Win7 壳点击附件发送打开命令 -> Given Website 运行在 Win7 原生壳 UA 中 / When 用户点击附件 / Then 页面发送 `win7_native_command` 结构化命令。
- BDD: 普通浏览器点击附件显示错误 -> Given Website 不在 Win7 原生壳环境 / When 用户点击附件 / Then 页面显示明确错误且不下载附件。

## 里程碑

- [x] M1：创建任务文档。
- [x] M2：新增 RED Website 测试。
- [x] M3：实现 release 映射、详情渲染和点击行为。
- [x] M4：运行验证、更新证据并收尾提交。

## 预期验证

- `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js`
- `npm run build`
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-showroom-product-attachments/frontend-feature-evidence.md`

## 当前状态

completed

## Current Status

completed

## 完成记录

- release product-detail document 和聚合配置映射新增 `attachments`，包含 assetId、contentHash、assetType、原文件名、MIME、大小和排序。
- 产品详情字段区下方新增附件资料区，按图片、视频、文本分组展示。
- Win7 壳 UA 点击附件发送 `win7_native_command {"command":"openReleaseAsset",...}`；普通浏览器点击显示明确错误，不提供下载兜底。
- Win7 native 回传 `win7_native_open_result` 失败事件时，页面显示壳返回的错误。
- 验证通过：`npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js`，91 tests passed。
- 验证通过：`npm run build`。
