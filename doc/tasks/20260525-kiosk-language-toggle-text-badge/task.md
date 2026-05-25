# 任务：语言切换按钮改为文字型图标

## 任务目标

- 将医疗展厅语音栏中的中英文切换图标从图形 SVG 改为文字型按钮。
- 当前语言为中文时按钮显示 `中`。
- 当前语言为英文时按钮显示 `ENG`。

## 前置任务检查

- 最近同仓任务：`20260525-card-label-color-voice-text-slider`。
- 前置任务状态：Completed，任务文档记录已通过验证并完成提交。
- 结论：前置任务已完成，本任务可在现有语言切换组件上做最小展示调整。

## 范围

- `src/medical-kiosk.js`
- `src/medical-kiosk.css`
- `src/medical-kiosk.test.js`
- `tests/kiosk-detail.spec.js`
- `doc/tasks/20260525-kiosk-language-toggle-text-badge/**`

## 非目标

- 不修改语言存储 key、切换逻辑、音频同步、路由、后端 API 或 IntRuoyi 数据。
- 不新增 fallback、兼容分支、mock 成功或静默降级。
- 不重设计语音栏和其他按钮。

## BDD 场景

- BDD: 中文状态显示文字型语言按钮 -> Given 用户进入医疗展厅且当前语言为中文 / When 语音栏渲染语言切换按钮 / Then 按钮不再渲染语言 SVG，按钮文字显示 `中`。
- BDD: 英文状态显示文字型语言按钮 -> Given 用户点击语言切换按钮切换到英文 / When 语音栏重新渲染 / Then 按钮不再渲染语言 SVG，按钮文字显示 `ENG`。

## 里程碑

- [x] M1：确认前置任务完成，读取前端样式基线并建立任务记录。
- [x] M2：先补 RED 测试，证明现有按钮仍显示 SVG/`EN` 而非 `中`/`ENG`。
- [x] M3：最小实现文字型按钮标记和样式。
- [x] M4：运行定向单测、构建、证据校验和 closeout 预览。
- [x] M5：验证通过后整理本任务改动用于单独提交。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js --testNamePattern "renders the language toggle as a text badge"`
- `npm test -- --run src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-detail.spec.js --grep "opens a kiosk product detail page in English" --reporter=line`
- `npm run build`
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-kiosk-language-toggle-text-badge/frontend-feature-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-kiosk-language-toggle-text-badge --mode preview`

## 当前状态

- 状态：completed
- 已完成：
  - 已确认前置任务完成。
  - 已读取 `D:\ProjectPackage\Int\IntPP\FRONTEND_STYLE.md`。
  - 已记录 BDD 场景和预期验证。
  - 已补充 RED 测试，确认当前按钮仍渲染旧 SVG 图标。
  - 已实现文字型语言按钮：中文显示 `中`，英文显示 `ENG`，并移除旧语言 SVG 专用样式。
  - 已完成定向单测、完整 kiosk 单测、Playwright 真实路径验证、生产构建和前端功能证据校验。
  - 已执行 task closeout 预览，结果为 ready，无删除项、阻塞或警告。
- 阻塞与影响：
  - 暂无阻塞。

## 最终验证结果

- `npm test -- --run src/medical-kiosk.test.js --testNamePattern "renders the language toggle as a text badge"`：PASS。
- `npm test -- --run src/medical-kiosk.test.js`：PASS。
- `npx playwright test tests/kiosk-detail.spec.js --grep "opens a kiosk product detail page in English" --reporter=line`：PASS。
- `npm run build`：PASS。
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-kiosk-language-toggle-text-badge/frontend-feature-evidence.md`：PASS。
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-kiosk-language-toggle-text-badge --mode preview`：PASS，status ready。

## Cleanup Keep

- `doc/tasks/20260525-kiosk-language-toggle-text-badge/frontend-feature-evidence.md`
