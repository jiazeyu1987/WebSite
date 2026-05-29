# 20260526 All Playback Pill Buttons

## 任务目标

按用户提供的参考图，将网站内所有语音播放按钮统一为蓝色胶囊底、居中白色播放/暂停图标样式；保留现有点击行为、aria-label/title、播放状态切换、数据/API 和路由边界。

## 前置任务检查

- 最近任务目录：`doc/tasks/20260526-product-card-label-opaque/`
- 最近任务状态：已完成，等待提交。
- 未完成相关任务：`doc/tasks/20260526-button-icon-slices-apply/` 已明确标记 blocked，原因是真实发布运行时接口返回 HTTP 500，无法完成真实 ready 路径验证和提交。
- 冲突说明：图标切片任务把播放按钮改成透明底 PNG 图标；本次用户明确要求参考图蓝色胶囊按钮，因此本任务仅覆盖共享播放按钮的视觉实现与测试，不回退其他控制按钮 icon 替换。

## 受保护边界

- 不修改音频加载、播放/暂停业务逻辑、错误处理、API 请求、响应 schema 或数据源。
- 不新增 mock 成功值、fallback、兼容分支或静默降级。
- 不为 E2E 额外增加前端控件或说明文案。

## 影响范围

- `src/runtime-playback-button.js`
- `src/runtime-playback-button.css`
- `src/runtime-playback-button.test.js`
- `src/button-control-icons.test.js`
- `doc/tasks/20260526-button-icon-slices-apply/task.md`
- `doc/tasks/20260526-all-playback-pill-buttons/`

## 里程碑

1. 已完成: 创建任务文档，确认前置任务状态，记录 BDD 场景。
2. 已完成: 先写失败测试，锁定所有共享播放按钮为蓝色胶囊底与白色居中图标。
3. 已完成: 最小修改共享播放按钮 markup/CSS。
4. 阻塞: focused test、相关回归、全量回归、构建与组件浏览器验证通过；真实用户路径被发布运行时接口错误阻断。
5. 待完成: 运行 task-closeout-cleanup 预览；真实路径验证恢复后再按任务隔离提交。

## BDD 场景

BDD: 所有播放按钮匹配参考图蓝色胶囊样式 -> Given 用户在 kiosk 或 `/showroom` 页面看到语音播放按钮 / When 共享播放控件渲染播放或暂停状态 / Then 按钮应显示蓝色胶囊底、居中白色播放或暂停图标，并保持原有 aria-label/title 与点击切换行为。

## 预期验证

- RED：`npm test -- --run src/runtime-playback-button.test.js src/button-control-icons.test.js -t "blue reference pill"` 先失败，说明当前按钮仍是透明底 PNG 图标。
- GREEN：focused 测试通过。
- REGRESSION：运行 `src/runtime-playback-button.test.js`、相关 showroom/kiosk/button-control 测试、完整单元回归和生产构建。
- 浏览器验证：若真实发布运行时接口仍不可用，记录缺失前置，不使用 mock 替代真实用户路径。

## 当前状态

blocked，代码与自动化验证已完成，但真实用户路径验证前置条件缺失，暂不提交。

## 已完成验证

- RED: `npm test -- --run src/runtime-playback-button.test.js src/button-control-icons.test.js -t "blue reference pill"` -> FAIL，当前实现仍为透明 PNG 播放图标。
- GREEN: `npm test -- --run src/runtime-playback-button.test.js src/button-control-icons.test.js -t "blue reference pill"` -> PASS，3 tests passed。
- REGRESSION: `npm test -- --run src/runtime-playback-button.test.js src/button-control-icons.test.js src/medical-kiosk.test.js src/showroom-app.test.js` -> PASS，55 tests passed。
- REGRESSION: `npm test -- --run` -> PASS，77 tests passed。
- BUILD: `npm run build` -> PASS。
- EVIDENCE: frontend-feature evidence validator -> PASS。
- COMPONENT_BROWSER: Chromium 渲染共享播放控件 hero/panel/mobile/pause -> PASS，背景 `rgb(37, 88, 167)`、圆角 `999px`、图标 `svg`、文字色 `rgb(255, 255, 255)`。
- REAL_BROWSER_PRECONDITION: `http://127.0.0.1:48081/showroom/release/current` -> FAIL，无法连接到远程服务器。
- REAL_BROWSER: `http://127.0.0.1:5178/` 与 `/showroom` -> FAIL，页面进入 `data-load-state="error"`，错误为 `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: request failed with 500.`，无法看到真实数据路径下的播放按钮；未使用 mock 数据替代。
- CLOSEOUT: task-closeout-cleanup preview -> PASS，delete `<none>`、blocked `<none>`、warnings `<none>`。

## 阻塞与影响

- 阻塞：真实发布运行时接口不可用，导致 kiosk 和 `/showroom` 真实 ready 用户路径无法进入。
- 影响：本次未提交；待真实接口恢复后需重新打开真实路径验证播放按钮外观与点击路径，再执行收尾和提交。

## Cleanup Keep

- `doc/tasks/20260526-all-playback-pill-buttons/frontend-feature-evidence.md`
