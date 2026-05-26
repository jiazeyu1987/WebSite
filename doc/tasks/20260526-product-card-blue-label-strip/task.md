# 20260526 Product Card Blue Label Strip

## 任务目标

按用户提供的产品卡片参考图，将当前非首页产品卡片的文字区域调整为底部蓝色背景条，文字居中并显示为白色；保留现有产品图片、点击行为、数据来源和详情跳转逻辑。

## 前置任务检查

- 最近任务目录：`doc/tasks/20260526-playback-pill-button-style/`
- 最近任务状态：completed
- 工作区现状：存在上一任务文档的未提交证据补充，本任务不修改、不提交该文档改动。
- 结论：前置任务已完成，不阻塞本次产品卡片样式调整。

## 受保护边界

- 不修改 `src/showroom-api.js`、`src/showroom-release-runtime.js` 或任何后端/API 数据契约。
- 不修改产品卡片点击、详情加载、语音播放或展厅切换逻辑。
- 不新增 mock 数据、默认成功值、静默降级或隐藏错误的 fallback。
- 不改首页公司 hero 卡片样式。

## 允许改动范围

- `src/medical-kiosk.css`：产品卡片底部文字条视觉样式。
- `src/medical-kiosk.test.js`：产品卡片底部文字条样式回归测试。
- `doc/tasks/20260526-product-card-blue-label-strip/`：任务记录和 BDD/TDD 证据。

## 里程碑

- [x] M1：创建任务文档，确认前置任务状态，记录 BDD 场景。
- [x] M2：先写失败测试，锁定底部蓝色文字条视觉。
- [x] M3：最小修改产品卡片 CSS，使图片在上、底部蓝条白字居中。
- [x] M4：运行 focused test、相关回归和构建验证，并记录证据。
- [x] M5：执行真实浏览器核验或按缺失前置失败记录，并完成 closeout 预览与提交。

## BDD 场景

BDD: 产品卡片底部蓝条白字居中 -> Given 用户进入任一非首页展厅并看到产品卡片 / When 产品卡片渲染产品图片和名称 / Then 产品名称应位于卡片底部蓝色背景条内，文字白色、水平垂直居中，且首页公司 hero 卡片不受影响。

## 预期验证

- RED：产品卡片底部文字条样式测试先失败，说明当前文字仍是透明叠加/蓝色文字。
- GREEN：focused 产品卡片样式测试通过。
- REGRESSION：运行 `src/medical-kiosk.test.js`、完整单元测试和生产构建。
- 浏览器验证：打开真实前端入口检查产品卡片外观；若真实后端数据源缺失，按 no-fallback 规则记录缺失前置和影响。

## 当前状态

- 状态：completed
- 已完成：
  - 已确认前置任务完成。
  - 已记录 BDD 场景。
  - 已新增产品卡片底部蓝条白字居中样式回归测试，并确认 RED 失败。
  - 已最小修改 `src/medical-kiosk.css`，让产品图片区避让底部文字条，并将名称条改为蓝底白字居中。
  - 已完成 focused test、`src/medical-kiosk.test.js`、完整单元回归与生产构建验证。
  - 已完成 task-closeout-cleanup 预览，确认无可清理临时文件。
- 阻塞与影响：
  - 真实浏览器数据验证前置缺失：`http://127.0.0.1:48081/showroom/release/current` 当前无法连接，`http://127.0.0.1:4173/` 真实入口显示 `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: request failed with 500.`。影响：本轮未用真实后端数据打开产品卡片页面做浏览器截图验证；未使用 mock 数据替代。

## Current Status

completed
