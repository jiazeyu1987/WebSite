# 产品详情附件内联展示

## 任务目标

按用户截图要求调整 Website 产品详情附件展示：附件资料不再作为单独卡片显示；产品有附件时显示在产品详情右侧标题与标签下方区域；产品没有附件时不显示附件资料区域和空状态文案。

## BDD 场景

- BDD: 有附件产品在标题下方显示附件资料 -> Given 产品详情存在图片、视频和文本附件 / When 用户打开该产品详情 / Then 附件资料显示在产品标题与产品标签下方的同一产品摘要区域，且仍可点击打开附件。
- BDD: 无附件产品不显示附件资料 -> Given 产品详情附件列表为空 / When 用户打开该产品详情 / Then 页面不渲染附件资料区域，也不显示“当前产品未发布附件资料”空状态。

## 里程碑

- [x] M1：确认上一任务已完成并创建本任务文档。
- [x] M2：新增 RED 回归测试复现附件仍作为单独卡片且空附件仍显示。
- [x] M3：实现附件内联展示与空附件隐藏。
- [x] M4：运行验证、更新证据并提交本任务改动。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-detail.spec.js`
- `npm run build`

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否。本次只调整已加载附件数据的展示位置和空列表显示规则。
- `是否从根因和长期维护角度解决`：是。附件展示作为产品摘要区域的条件内容渲染，不再依赖独立卡片和空状态。
- `是否存在临时补丁或绕过`：否。

## 当前状态

completed

## 完成记录

- 产品详情附件区移入产品摘要内容区域，即产品标题和产品编码标签下方，不再作为 `data-product-detail-main` 下的独立卡片。
- 无附件产品不再渲染附件标题、附件区域或空状态文案。
- 附件打开命令与 Win7 shell 错误提示逻辑保持不变。
- 验证通过：`npm test -- --run src/medical-kiosk.test.js`，56 tests passed。
- 验证通过：`npx playwright test tests/kiosk-detail.spec.js`，3 tests passed。
- 验证通过：`npm run build`。

## Cleanup Keep

- `doc/tasks/20260606-product-detail-inline-attachments/frontend-feature-evidence.md`
