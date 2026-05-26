# 20260526 Product Card Label Size Match

## 任务目标

按用户提供的当前图与目标图，只调整非首页产品卡片底部蓝色标题条的高度和标题字体大小，使当前卡片更接近目标图；不改整体布局、图片、点击行为、数据/API 边界。

## 前置任务检查

- 最近相关任务目录：`doc/tasks/20260526-product-card-blue-label-strip/`
- 最近相关任务状态：completed
- 结论：前置产品卡片蓝条任务已完成，本次在其基础上继续微调尺寸。

## 受保护边界

- 不修改 `src/showroom-api.js`、`src/showroom-release-runtime.js` 或任何后端/API 数据契约。
- 不修改产品卡片点击、详情加载、语音播放或展厅切换逻辑。
- 不新增 mock 数据、默认成功值、静默降级或隐藏错误的 fallback。
- 不改首页公司 hero 卡片样式。

## 允许改动范围

- `src/medical-kiosk.css`：产品卡片底部文字条高度与字体。
- `src/medical-kiosk.test.js`：产品卡片文字条尺寸回归测试。
- `doc/tasks/20260526-product-card-label-size-match/`：任务记录和验证证据。

## 里程碑

- [x] M1：创建任务文档，确认前置任务完成。
- [x] M2：先写失败测试，锁定目标蓝条高度和字体大小。
- [x] M3：最小修改 CSS，使蓝条高度和字体接近目标图。
- [x] M4：运行验证、closeout 预览并提交。

## BDD 场景

BDD: 产品卡片标题条尺寸匹配目标图 -> Given 用户在非首页展厅看到产品卡片 / When 产品名称渲染在底部蓝色标题条内 / Then 标题条应比当前更高，文字应更大更接近目标图，同时产品图片区域继续避让标题条且首页 hero 不受影响。

## 预期验证

- RED：产品卡片标题条尺寸测试先失败，说明当前仍是 `48px` 高和 `14px` 字号。
- GREEN：focused 产品卡片尺寸测试通过。
- REGRESSION：运行 `src/medical-kiosk.test.js`、完整单元测试和生产构建。
- 浏览器验证：若真实后端数据源不可用，记录缺失前置，不使用 mock 替代。

## 当前状态

- 状态：completed
- 已完成：
  - 已确认前置产品卡片蓝条任务完成。
  - 已记录 BDD 场景。
  - 已更新产品卡片标题条尺寸测试，并确认 RED 失败。
  - 已将产品卡片标题条调整为 `56px`，标题字体调整为 `18px/22.5px`。
  - 已完成 focused test、`src/medical-kiosk.test.js`、完整单元回归与生产构建验证。
  - 已完成 task-closeout-cleanup 预览，确认无可清理临时文件。
- 阻塞与影响：
  - 真实浏览器数据验证前置缺失：`http://127.0.0.1:48081/showroom/release/current` 当前无法连接，`http://127.0.0.1:4173/` 真实入口显示 `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: request failed with 500.`，无法进入产品卡片页面截图验证；未使用 mock 数据替代。

## 最终验证结果

- `npm test -- --run src/medical-kiosk.test.js -t "centered white label"` -> PASS
- `npm test -- --run src/medical-kiosk.test.js` -> PASS，32 tests passed
- `npm test -- --run` -> PASS，69 tests passed
- `npm run build` -> PASS
- 真实后端探测：`http://127.0.0.1:48081/showroom/release/current` -> FAIL，无法连接到远程服务器。
- Playwright 真实入口探测：`http://127.0.0.1:4173/` -> productCards `0`，页面显示 `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: request failed with 500.`
- closeout 预览：ready，delete `<none>`、blocked `<none>`、warnings `<none>`。
