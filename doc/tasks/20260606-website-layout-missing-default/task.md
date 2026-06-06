# 任务：Website 缺失产品布局使用默认值

## 任务目标

修复 Showroom Runtime 因旧展厅数据缺少产品布局而加载失败的问题。产品布局不再是运行时必填项；当发布数据或缓存配置完全缺失产品布局时，Website 使用明确默认矩形 `{ x: 0, y: 0, width: 1, height: 1 }`。部分布局字段缺失、非数字、越界或宽高非法仍继续失败，不得吞掉坏数据。

## Previous Task Check

- 上一 Website 任务：`doc/tasks/20260606-showroom-publish-hall-layout/task.md`。
- 检查结果：状态为 `completed`。

## BDD 场景

- BDD: 旧展厅数据缺失布局时可加载 -> Given 产品发布数据完全没有 `layoutX/layoutY/layoutWidth/layoutHeight` / When Website 映射并渲染展厅 / Then 产品使用默认 full-canvas 矩形且页面不显示 `KIOSK_PRODUCT_LAYOUT_MISSING`。
- BDD: 部分或非法布局仍失败 -> Given 产品发布数据只缺少部分布局字段或布局越界 / When Website 映射该产品 / Then 显示明确错误，不使用默认值掩盖坏数据。
- BDD: 缓存配置缺失 layout 时可渲染 -> Given 运行时缓存中的产品没有 `product.layout` / When 展柜产品墙渲染 / Then 产品使用默认 full-canvas 矩形并记录兼容 fallback 日志。

## 里程碑

- [x] M1：确认上一任务已完成并创建本任务文档。
- [x] M2：补 RED 测试复现缺失布局加载失败。
- [x] M3：实现受限默认布局 fallback。
- [x] M4：运行目标测试、构建和证据校验。
- [x] M5：更新证据并提交 Website 改动。

## 预期验证

- `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run`
- `pnpm build`
- `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc\tasks\20260606-website-layout-missing-default\bug-regression-evidence.md`

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：是。用户明确要求“这个非必须，如果没有用默认值”。触发条件限定为布局整体缺失；默认值为 `{ x: 0, y: 0, width: 1, height: 1 }`；风险是多个缺失布局产品可能重叠；移除策略是确认所有线上发布包和缓存均补齐布局字段后删除 fallback。
- `是否从根因和长期维护角度解决`：是。新版发布仍输出布局；Website 仅为旧数据兼容提供显式默认值。
- `是否存在临时补丁或绕过`：是。仅限旧数据兼容 fallback，代码和日志需明确标注触发条件。

## 当前状态

completed

## 完成记录

- aggregate payload 与 release website-index 在四个布局字段完全缺失时使用默认 full-canvas 布局。
- 运行时 internal config 缺失 `product.layout` 时使用默认 full-canvas 布局并输出 console fallback 日志。
- 部分布局字段缺失、非法数值、越界或宽高非正仍继续失败。

## Cleanup Keep

- `doc/tasks/20260606-website-layout-missing-default/bug-regression-evidence.md`
