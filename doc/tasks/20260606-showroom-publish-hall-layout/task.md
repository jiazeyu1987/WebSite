# 任务：Website 按发布矩形布局渲染展柜产品

## 任务目标

Website 读取展厅发布包后，展柜产品必须按每个产品携带的 `layoutX`、`layoutY`、`layoutWidth`、`layoutHeight` 作为显示区域渲染。发布数据缺失或非法布局时必须暴露错误，不得静默回退到平均网格。

## Previous Task Check

- 上一 Website 任务：`doc/tasks/20260606-apk-shell-investigation/task.md`。
- 检查结果：状态为 `completed`。

## BDD 场景

- BDD: Website 按发布矩形显示产品 -> Given 发布包中展柜产品包含合法矩形布局 / When 用户打开展柜产品墙 / Then 产品卡片按发布矩形定位和缩放。
- BDD: Website 暴露非法布局 -> Given 发布包中任一展柜产品缺失或包含非法布局 / When Website 渲染该展柜 / Then 页面显示明确错误状态，不得使用默认平均网格。

## 里程碑

- [x] M1：确认上一任务已完成并创建本任务文档。
- [x] M2：补 RED 测试覆盖矩形布局渲染与非法布局错误。
- [x] M3：实现 Website 布局消费和渲染。
- [x] M4：运行目标测试、构建和浏览器验证。
- [x] M5：更新证据并提交 Website 改动。

## 预期验证

- Website 目标单元/集成测试。
- Website 构建或现有测试命令。
- Playwright 打开本地 Website 页面验证产品按矩形区域渲染。

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否。缺失或非法布局必须暴露错误。
- `是否从根因和长期维护角度解决`：是。Website 使用后端发布契约，不在前端推导替代布局。
- `是否存在临时补丁或绕过`：否。

## 当前状态

completed

## 完成记录

- aggregate payload 与 release document 两条路径均要求 `layoutX/layoutY/layoutWidth/layoutHeight` 并映射为内部 `product.layout`。
- 产品墙使用 `product.layout` 生成百分比 `left/top/width/height`，不再用平均 grid 自动排布。
- 缺失、非数字、越界、宽高非正布局会抛错并进入现有错误页，不静默降级。

## Cleanup Keep

- `doc/tasks/20260606-showroom-publish-hall-layout/frontend-feature-evidence.md`
- `doc/tasks/20260606-showroom-publish-hall-layout/verification-report.md`
