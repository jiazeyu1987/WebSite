# 任务: 公司详情纵向顶部信息单行排布

## 任务目标

按用户截图要求，将纵向排版下公司详情顶部黄框内的返回首页按钮、公司名称、设置按钮与播放状态改为一行排布，保留现有按钮、状态文案、点击行为、数据/API 与路由逻辑不变。

## 前置任务检查

- 最近任务目录：`doc/tasks/20260526-button-icon-slices-apply/`
- 最近任务状态：blocked。
- 阻塞原因：真实发布运行时接口 `/showroom/release/current` 返回 HTTP 500，导致真实 ready 用户路径验证无法完成。
- 本任务处理方式：本次为局部 CSS 响应式布局修复，先执行可运行的单元/CSS 回归与构建；真实 ready 路径若仍不可用，将按缺失前置记录为阻塞，不使用 mock 替代。

## 影响范围

- `src/medical-kiosk.css`
- `src/medical-kiosk.test.js`
- `doc/tasks/20260526-company-detail-portrait-header-row/`

## 约束

- 不修改音频播放、暂停、错误处理、后端/API 契约、发布数据源或路由。
- 不新增 mock 成功值、fallback、兼容分支、测试专用前端控件或说明文案。
- 不回退当前工作区已有的按钮图标和播放按钮样式改动。

## 里程碑

1. 已完成: 创建任务文档并记录 BDD 场景。
2. 已完成: 编写失败测试，证明纵向公司详情 header 目前不是单行排布且返回首页按钮在窄屏被撑满。
3. 已完成: 最小修改公司详情 header 的纵向 CSS。
4. 阻塞: focused test、相关路径 focused 回归、构建与组件浏览器验证通过；完整回归存在既有失败，真实 ready 路径前置不可用。
5. 阻塞: 不提交，等待既有失败测试/真实接口前置处理后再按任务隔离提交。

## BDD 场景

BDD: 纵向公司详情顶部信息保持一行 -> Given 用户在纵向屏幕打开公司详情 / When 顶部区域渲染返回首页、公司名称、设置按钮和播放状态 / Then 四个信息应在同一行内排列，播放状态不单独换行，且原有按钮语义和状态文案保持不变。

## 预期验证

- RED: `npm test -- --run src/medical-kiosk.test.js -t "keeps company detail header in one row on portrait layout"` 先失败，原因是纵向 CSS 将播放状态设置为整行或 header actions 设置为整行。
- GREEN: focused 测试通过。
- REGRESSION: `npm test -- --run src/medical-kiosk.test.js`
- BUILD: `npm run build`
- EVIDENCE: frontend-feature evidence validator 通过。
- CLOSEOUT: task-closeout-cleanup preview 通过。

## 阻塞记录

- 2026-05-26: 当前任务缺少完整 GREEN/REGRESSION 验证证据，且工作区已有未提交的旧任务改动。为避免将旧任务误判为完成或把旧任务改动混入新任务提交，先将本任务明确标记为 blocked。
- 影响：该任务不能按“已完成”提交；后续恢复时需要重新确认旧任务改动范围，补齐通过验证与提交记录。
- 2026-05-26: 已补齐本任务 focused GREEN、相关路径 focused 回归、构建和组件级浏览器验证；完整回归仍被既有未完成公司介绍单段测试阻塞，真实 ready 路径仍因 `127.0.0.1:48081` 无法连接而不可验证。
- 影响：本任务布局代码已完成，但不提交；后续需先处理既有失败测试或恢复真实后端前置。

## 已完成验证

- RED: `npm test -- --run src/medical-kiosk.test.js -t "keeps company detail header in one row on portrait layout"` -> FAIL，先失败于 `.kiosk-company-detail__headerbar` 仍为 `flex-wrap: wrap`。
- RED: 同一命令补充返回按钮断言后 -> FAIL，原因是 `760px` 纵向规则仍使公司详情返回按钮继承产品详情返回按钮的整行宽度。
- GREEN: `npm test -- --run src/medical-kiosk.test.js -t "keeps company detail header in one row on portrait layout"` -> PASS，1 test passed。
- RELATED: `npm test -- --run src/medical-kiosk.test.js -t "opens company detail from backend config|keeps company detail header in one row"` -> PASS，2 tests passed。
- BUILD: `npm run build` -> PASS。
- COMPONENT_BROWSER: Playwright 纵向 `550x900` 组件渲染 -> PASS，header `flex-wrap: nowrap`，返回按钮宽 `46px`，标题、设置按钮、状态文案同一行居中。

## Cleanup Keep

- `doc/tasks/20260526-company-detail-portrait-header-row/frontend-feature-evidence.md`

## 当前状态

blocked
