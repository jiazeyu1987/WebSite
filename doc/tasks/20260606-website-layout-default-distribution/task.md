# 任务：Website 缺失布局默认均分展柜空间

## 任务目标

修复缺失产品布局 fallback 导致单个产品占满整个展柜空间的问题。产品布局完全缺失时仍允许使用默认值，但默认值必须按同一展柜内产品数量和顺序分配矩形，避免多个产品全部使用 full-canvas 互相覆盖。部分布局字段缺失或非法布局仍继续失败。

## Previous Task Check

- 上一 Website 任务：`doc/tasks/20260606-website-layout-missing-default/task.md`。
- 检查结果：状态为 `completed`。

## BDD 场景

- BDD: 多个旧产品缺失布局时均分空间 -> Given 同一展柜内两个产品完全缺失布局 / When Website 映射并渲染产品墙 / Then 两个产品分别占据左右 50% 空间，而不是任一产品占满全部空间。
- BDD: 单个旧产品缺失布局时仍占满空间 -> Given 展柜内只有一个产品且完全缺失布局 / When Website 渲染产品墙 / Then 该产品使用 full-canvas 默认矩形。
- BDD: 部分或非法布局仍失败 -> Given 产品只缺少部分布局字段或布局越界 / When Website 映射该产品 / Then 继续 fail fast，不用默认均分掩盖坏数据。

## 里程碑

- [x] M1：确认上一任务已完成并创建本任务文档。
- [x] M2：补 RED 测试复现多产品缺失布局互相覆盖。
- [x] M3：实现按展柜产品数量生成默认布局。
- [x] M4：运行目标测试、构建和证据校验。
- [x] M5：更新证据并提交 Website 改动。

## 预期验证

- `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run`
- `pnpm build`
- `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc\tasks\20260606-website-layout-default-distribution\bug-regression-evidence.md`

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：是。延续用户明确批准的“布局非必须，缺失时用默认值”。触发条件限定为布局整体缺失；默认值改为按同展柜产品数量水平均分；部分缺失或非法布局仍失败。
- `是否从根因和长期维护角度解决`：是。新版发布仍输出精确布局；Website 仅为旧数据缺失布局提供可见、确定、不会互相覆盖的默认布局。
- `是否存在临时补丁或绕过`：是。仅限旧数据兼容 fallback；移除策略是确认所有线上发布包和缓存均补齐布局字段后删除 fallback。

## 当前状态

completed

## 完成记录

- aggregate payload 与 release website-index 多产品完全缺失布局时，默认矩形按产品数量水平均分。
- runtime config 多产品缺失 `product.layout` 时，产品卡片按默认均分矩形渲染。
- 单产品缺失布局仍使用 full-canvas 默认矩形。
- 部分缺失或非法布局仍继续失败。
- Playwright 真实浏览器验证通过，截图 `output/playwright/showroom-layout-default-distribution.png`。

## Cleanup Keep

- `doc/tasks/20260606-website-layout-default-distribution/bug-regression-evidence.md`
