# 任务：Website 缺失布局默认二维网格

## 任务目标

修复缺失产品布局 fallback 导致旧数据产品全横排的问题。产品布局完全缺失时仍使用默认值，但默认矩形必须按产品数量生成二维网格，避免几十个产品被压成一排窄条。部分布局字段缺失或非法布局仍继续失败。

## Previous Task Check

- 上一 Website 任务：`doc/tasks/20260606-website-layout-default-distribution/task.md`。
- 检查结果：状态为 `completed`。

## BDD 场景

- BDD: 多个旧产品缺失布局时生成二维网格 -> Given 同一展柜内 6 个产品完全缺失布局 / When Website 映射并渲染产品墙 / Then 产品按 3 列 2 行网格分布，而不是全部横向一排。
- BDD: 两个旧产品缺失布局时仍左右分布 -> Given 同一展柜内 2 个产品完全缺失布局 / When Website 渲染产品墙 / Then 两个产品分别占据左右 50%。
- BDD: 部分或非法布局仍失败 -> Given 产品只缺少部分布局字段或布局越界 / When Website 映射该产品 / Then 继续 fail fast，不用默认网格掩盖坏数据。

## 里程碑

- [x] M1：确认上一任务已完成并创建本任务文档。
- [x] M2：补 RED 测试复现多产品全横排。
- [x] M3：实现缺失布局二维网格分配。
- [x] M4：运行目标测试、构建和浏览器验证。
- [x] M5：更新证据并提交 Website 改动。

## 预期验证

- `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run`
- `pnpm build`
- Playwright 真实浏览器验证 6 个缺失 layout 产品按 3 列 2 行渲染。
- `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc\tasks\20260606-website-layout-default-grid\bug-regression-evidence.md`

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：是。延续用户明确批准的“布局非必须，缺失时用默认值”。触发条件限定为布局整体缺失；默认值改为按产品数量生成二维网格；部分缺失或非法布局仍失败。
- `是否从根因和长期维护角度解决`：是。新版发布仍输出精确布局；Website 仅为旧数据缺失布局提供可见、确定、可换行的默认布局。
- `是否存在临时补丁或绕过`：是。仅限旧数据兼容 fallback；移除策略是确认所有线上发布包和缓存均补齐布局字段后删除 fallback。

## 当前状态

completed

## 完成记录

- 缺失布局默认值从一维横向均分改为二维网格，列数为 `ceil(sqrt(productCount))`，行数为 `ceil(productCount / columns)`。
- 6 个缺失布局产品会渲染为 3 列 2 行；2 个产品仍保持左右均分；1 个产品仍占满展柜。
- aggregate payload、release website-index 和 runtime config 三条路径均覆盖该默认网格。
- 部分缺失或非法布局仍继续失败。

## Cleanup Keep

- `doc/tasks/20260606-website-layout-default-grid/bug-regression-evidence.md`
