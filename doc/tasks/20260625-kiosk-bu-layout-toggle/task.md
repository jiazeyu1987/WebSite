# 20260625 展柜画布 BU 重排切换

## 任务目标

在 Website 展柜页 `medical-kiosk` 中新增一个标题条按钮，用于在“原始发布画布”和“按 BU 重排画布”之间切换：

- 仅对当前展柜中的 `PRODUCT` 卡片生效。
- 同一 BU 的产品在当前展柜内连续排布。
- 组内按产品编码排序。
- 参与重排的产品使用等尺寸 grid 卡片。
- `AWARD` 奖项保持原始画布位置，不参与 BU 分组。

## 前置任务检查

- 最近 Website 任务：`20260613-showroom-awards-import-display`
- 状态：`COMPLETED`
- 结论：允许开始本任务。

## 里程碑

1. M1 审计：确认当前展柜标题条、画布布局、BU 字段来源与测试入口。`COMPLETED`
2. M2 RED：新增 BU 重排按钮、分组排序、缺失 BU、奖项保位与恢复原图测试。`COMPLETED`
3. M3 GREEN：实现标题条切换、BU 分组坐标计算与画布渲染切换。`COMPLETED`
4. M4 REGRESSION：运行 Website 目标 Vitest、全量测试与构建。`COMPLETED`
5. M5 收尾：更新证据、运行 closeout 预览并提交本任务改动。`COMPLETED`

## 预期验证

- 展柜页标题条在 `gallery` 视图显示 `BU重排 / 恢复原图` 或 `BU Layout / Original Layout` 按钮。
- 点击按钮后切换到 `data-gallery-layout="bu-grid"`，再次点击恢复 `data-gallery-layout="canvas"`。
- `PRODUCT` 按 BU 分组并在组内按 `product.code` 排序。
- 缺失 BU 的产品进入 `未分类 / Uncategorized` 组。
- 参与重排的产品卡片使用统一尺寸坐标。
- `AWARD` 奖项在 BU 重排模式下仍保持原始 `layout`。
- 切馆、进入详情、返回展柜、重新加载配置后，默认回到原始画布。

## 经验门禁

- 来源：`D:\ProjectPackage\Int\IntRuoyi\docs\experience-index.md`
- 命中文档：
  - `D:\ProjectPackage\Int\IntPP\FRONTEND_STYLE.md`
- 适用强制门禁：
  - 展柜页新增按钮与分组标题必须延续现有蓝白中控视觉，不做无关重设计。
  - 本次为前端本地实现与 Vitest 验证，不涉及真实 E2E、发布、服务器写入或高风险动作。
  - 原始画布模式必须保持现有行为，不得为 BU 重排隐藏运行时错误或引入 fallback。

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否；缺少布局或必需字段时继续保持现有显式错误行为。
- `是否从根因和长期维护角度解决`：是；BU 来源固定复用 `pipeline_layout`，不引入重复字段或文案推断。
- `是否存在临时补丁或绕过`：否。

## BDD 场景

- `BDD: 展柜画布切换 BU 重排 -> Given 用户进入某个展柜画布 When 点击标题条 BU 重排按钮 Then 当前展柜切换到按 BU 分组的等尺寸画布，再次点击可恢复原始发布画布。`
- `BDD: BU 分组排序与缺失 BU 归组 -> Given 展柜内存在多个 BU 和缺失 BU 的产品 When 进入 BU 重排画布 Then 分组按 BU 名称排序、组内按产品编码排序，缺失 BU 的产品归入未分类组。`
- `BDD: 奖项与视图状态保持边界 -> Given 展柜内同时存在产品和奖项 When 用户启用 BU 重排并切馆或进入详情 Then 奖项保持原始位置，切馆和详情返回后默认恢复原始画布。`

## 当前状态

- 状态：`COMPLETED`
- 已完成：
  - `medical-kiosk` 展柜标题条新增 `BU重排 / 恢复原图`、`BU Layout / Original Layout` 文本切换按钮，仅在展柜 gallery 视图显示。
  - 新增 BU 分组、缺失 BU 归类、组内编码排序与等尺寸 grid 坐标算法；BU 视图中产品按组连续布局，奖项保持原始 absolute 坐标。
  - 切馆、进入产品详情、从详情返回、运行时配置刷新时都会重置为原始画布。
  - 测试数据补充 `pipeline_layout` bilingual field，覆盖多 BU 和缺失 BU 场景；本地 mock 配置同步补齐 BU 字段。
- 验证结果：
  - `npm test -- --run src/medical-kiosk.test.js`：通过，63 tests passed。
  - `npm run build`：通过。
  - `npm test`：未完全通过；现存无关阻塞为 `src/button-control-icons.test.js` 中透明 PNG 切片生成用例在 5000ms 内启动 Chromium 超时。

## 验证证据

- 目标用例：`npm test -- --run src/medical-kiosk.test.js`
- 构建验证：`npm run build`
- 全量回归：`npm test`
- 收尾预览：`python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260625-kiosk-bu-layout-toggle --mode preview`

## Current Status

completed
