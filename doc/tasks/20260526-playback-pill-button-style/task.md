# 20260526 Playback Pill Button Style

## 任务目标

按用户提供的参考图，将共享语音播放按钮调整为蓝色胶囊底、居中白色播放/暂停图标风格；保留现有点击行为、可访问标签、按钮入口和数据/API 边界。

## 前置任务检查

- 最近任务目录：`doc/tasks/20260526-kiosk-round-button-style/`
- 最近任务状态：completed
- 工作区现状：存在上一任务留下的未提交 `src/medical-kiosk.css`、`src/medical-kiosk.test.js` 与任务文档改动，本任务不回退、不合并其语义，只在提交时隔离本任务文件。
- 结论：前置任务已完成，不阻塞本次播放按钮样式调整。

## 受保护边界

- 不修改播放按钮点击逻辑、音频加载逻辑、API 请求、响应 schema 或数据源。
- 不增加 fallback、mock 成功值或静默降级。
- 不额外增加前端测试控件或说明文案。

## 允许改动范围

- `src/runtime-playback-button.css`：共享播放按钮视觉样式。
- `src/runtime-playback-button.test.js`：共享播放按钮样式回归测试。
- `doc/tasks/20260526-playback-pill-button-style/`：任务记录、BDD/TDD 证据与前端证据。

## 里程碑

- [x] M1：创建任务文档，确认前置任务状态，记录 BDD 场景。
- [x] M2：先写失败测试，锁定蓝色胶囊播放按钮视觉。
- [x] M3：最小修改共享播放按钮 CSS。
- [x] M4：运行 focused test、相关回归与构建验证，并记录证据。
- [x] M5：运行 task-closeout-cleanup 预览并单独提交本任务改动。

## BDD 场景

BDD: 播放按钮匹配目标蓝色胶囊风格 -> Given 用户在展厅页面看到语音播放按钮 / When 页面渲染共享播放控件 / Then 播放按钮应为蓝色胶囊底、居中白色播放或暂停图标，并保留现有可访问标签和点击语义。

## 预期验证

- RED：播放按钮风格测试先失败，说明当前共享播放按钮仍是浅底绿色图标。
- GREEN：播放按钮风格测试通过。
- REGRESSION：运行共享播放按钮测试、相关 kiosk/showroom 测试与生产构建。
- 浏览器验证：打开真实前端入口检查按钮外观；若运行前置条件缺失，按失败快原则记录 blocker 与影响。

## 当前状态

- 状态：completed
- 已完成：
  - 已确认前置任务完成。
  - 已记录 BDD 场景。
  - 已新增共享播放按钮蓝色胶囊样式测试。
  - 已将共享播放按钮调整为蓝底、白色居中图标、胶囊圆角样式。
  - 已完成 focused test、共享按钮测试、完整单元回归与生产构建验证。
  - 已完成 task-closeout-cleanup 预览与应用，清理临时 RED 基线目录和临时前端证据文件。
- 阻塞与影响：
  - 真实浏览器数据验证前置缺失：`http://127.0.0.1:48081/showroom/release/current` 当前无法连接，Vite 真实入口显示 `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: request failed with 500.`。影响：本任务以组件样式测试、完整单元回归与构建验证收口，未用真实后端数据打开完整用户路径做浏览器截图验证，也未使用 mock 数据冒充真实浏览器路径。

## Cleanup Candidates

- `output/tmp/playback-red-baseline/`

## Current Status

completed
