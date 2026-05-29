# 任务: 切片透明按钮图标并替换系统按钮

## 任务目标

将 `public/button-control-icons-sprite.png` 去除白色背景后切割成单个透明 PNG icon，并用单个 icon 替换系统内对应按钮视觉，保持按钮原有业务行为、aria-label/title、路由、数据加载和点击逻辑不变。

## 影响范围

- `public/button-control-icons/`
- `src/medical-kiosk.js`
- `src/medical-kiosk.css`
- `src/showroom-app.js`
- `src/showroom-app.css`
- 相关 Vitest 测试

## 约束

- 每个切片源自已生成的 `public/button-control-icons-sprite.png`，单片尺寸保持 `128x128`。
- 白色背景必须转为透明；蓝色圆形描边与内部图形保留。
- 替换时必须使用单个 icon 资产，不使用 CSS sprite 背景定位。
- icon 在按钮内使用等比例缩放，不拉伸、不裁切。
- voice header 内的中/ENG、声音控制、展开/收起讲解按钮必须使用同一视觉尺寸。
- 不引入 mock 数据、fallback、兼容分支或静默降级。

## 里程碑

1. 已完成: 创建任务文档并记录 BDD 场景。
2. 已完成: 编写失败测试，验证切片资产和按钮 icon 引用缺失时失败。
3. 已完成: 生成透明单 icon 切片。
4. 已完成: 替换 kiosk 与 `/showroom` 对应按钮视觉并保持交互。
5. 已完成: 对齐 voice header 中/ENG、声音控制、展开/收起讲解按钮尺寸。
6. 已完成: 修复移动端媒体查询中语言/声音按钮被二次缩小的问题。
7. 阻塞: 执行真实浏览器 ready 路径验证、收尾清理并提交。

## 预期验证

- `npm test -- --run src/button-control-icons.test.js`
- `npm test -- --run src/medical-kiosk.test.js src/showroom-app.test.js src/runtime-playback-button.test.js`
- `npm test -- --run`
- `npm run build`
- 使用 Playwright 打开真实页面，确认可见按钮 icon 以单独 PNG 渲染、尺寸等比、点击行为仍有效。

## 当前状态

blocked，真实浏览器 ready 路径验证前置条件缺失，暂不提交。

## 阻塞说明

真实浏览器 ready 路径验证被发布运行时接口阻断：`/showroom/release/current` 经真实后端返回 HTTP 500，页面显示 `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: request failed with 500.`。

影响: 图标切片、代码替换、单元/集成回归和生产构建均已通过，但 kiosk 与 `/showroom` 的真实 ready 用户路径无法在当前环境完成验证；按仓库提交规则，验证前置条件缺失时不提交。

## 2026-05-26 后续任务前置检查

本任务仍因真实发布运行时接口返回 HTTP 500 而 blocked。后续用户要求将所有播放按钮改为参考图蓝色胶囊样式，与本任务中播放按钮 PNG 切片方向存在视觉冲突；新任务将在不回退其他单 icon 控件替换的前提下，仅覆盖共享播放按钮实现与测试。

## 已完成验证

- RED: `npm test -- --run src/button-control-icons.test.js` 失败，原因是 `src/button-control-icons.js` 尚不存在。
- GREEN: `npm test -- --run src/button-control-icons.test.js` 通过，7 tests passed。
- 受影响回归: `npm test -- --run src/medical-kiosk.test.js src/showroom-app.test.js src/runtime-playback-button.test.js` 通过，47 tests passed。
- 尺寸对齐补充: `npm test -- --run src/button-control-icons.test.js -t "same visible size"` 先失败于 `46px`，调整后通过。
- 移动端尺寸回归: `npm test -- --run src/button-control-icons.test.js -t "same visible size"` 先失败于移动端 `.kiosk-icon-button` 被覆盖为 `40px`、内部 icon 被覆盖为 `24px`，调整后通过。
- 全量回归: `npm test -- --run` 通过，8 files / 77 tests passed。
- 构建: `npm run build` 通过。
- Evidence: frontend-feature、bug-regression 与 image-processing validator 均通过。
- 收尾预览: `task-closeout-cleanup` preview 通过，保留 task/frontend/image/bug 证据文件，无删除项、无阻塞、无警告。
- 浏览器错误态: 真实页面进入 error 时，重试按钮渲染 `retry-cn` 单 PNG icon。

## Cleanup Keep

- `doc/tasks/20260526-button-icon-slices-apply/frontend-feature-evidence.md`
- `doc/tasks/20260526-button-icon-slices-apply/image-processing-evidence.md`
- `doc/tasks/20260526-button-icon-slices-apply/bug-regression-evidence.md`
