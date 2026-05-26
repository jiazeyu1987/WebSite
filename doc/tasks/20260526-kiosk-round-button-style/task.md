# 20260526 Kiosk Round Button Style

## 任务目标

按用户提供的目标图，将 medical kiosk 的语言按钮与音量按钮调整为白底、蓝色圆形描边、蓝色文字/图标风格；本次不改整体布局、不改数据/API 边界。

## 前置任务检查

- 最近任务目录：`doc/tasks/20260526-ui-reference-style-analysis/`
- 最近任务状态：completed
- 结论：前置任务已完成，不阻塞本次按钮风格调整。

## 受保护边界

- 不修改 `src/showroom-api.js`。
- 不修改 `src/showroom-release-runtime.js`。
- 不修改后端接口、请求参数、响应 schema、数据源或缓存发布逻辑。
- 不通过 mock、默认成功值或静默降级掩盖缺失数据。

## 允许改动范围

- `src/medical-kiosk.css`：语言按钮、音量按钮的视觉样式。
- `src/medical-kiosk.test.js`：按钮风格回归测试。
- 必要时仅补充验证文档。

## 里程碑

- [x] M1：创建任务文档，确认前置任务完成，记录 BDD 场景。
- [x] M2：先写失败测试，锁定圆形按钮视觉。
- [x] M3：最小修改 CSS，使语言/音量按钮接近目标图。
- [x] M4：运行验证并记录证据。
- [x] M5：closeout 预览并单独提交本任务改动。

## BDD 场景

BDD: kiosk 控制按钮匹配目标圆形按钮风格 -> Given 用户在 kiosk 展厅页面看到语言切换和音量控制按钮 / When 页面渲染语音控制区 / Then 语言按钮和音量按钮应为白底、蓝色圆形描边、蓝色文字或图标，并保持现有控件位置与交互语义。

## 预期验证

- RED：按钮风格测试先失败，说明当前样式仍是方形/浅色填充。
- GREEN：按钮风格测试通过。
- REGRESSION：运行相关单元测试和构建。
- 浏览器验证：若真实运行环境可用，打开根路径 `/` 检查按钮外观；若缺少真实后端或运行前置条件，按失败快原则记录 blocker 与影响。

## 当前状态

- 状态：completed
- 已完成：
  - 已确认前置任务完成。
  - 已记录 BDD 场景。
  - 已新增按钮圆形蓝描边风格测试，并确认 RED 失败。
  - 已最小修改 `src/medical-kiosk.css`，将 kiosk 图标按钮改为白底蓝色圆形描边风格。
  - 已完成 focused GREEN、完整单元回归和生产构建验证。
  - 已完成 task-closeout-cleanup 预览，确认无可清理临时文件。
- 阻塞与影响：
  - 真实浏览器数据验证前置缺失：`http://127.0.0.1:48081/showroom/release/current` 当前无法连接。影响：本轮未用真实后端数据打开根路径做浏览器截图验证；未切换到 mock 数据替代。

## 最终验证结果

- `npm test -- --run src/medical-kiosk.test.js -t "round blue outline"` -> PASS
- `npm test -- --run src/medical-kiosk.test.js` -> PASS，31 tests passed
- `npm test -- --run` -> PASS，66 tests passed
- `npm run build` -> PASS
- 真实后端探测：`http://127.0.0.1:48081/showroom/release/current` -> FAIL，无法连接到远程服务器；按 no-fallback 规则未使用 mock 页面冒充真实浏览器验证。
- closeout 预览：ready，delete `<none>`、blocked `<none>`、warnings `<none>`。
