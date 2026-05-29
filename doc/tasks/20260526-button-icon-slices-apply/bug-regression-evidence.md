# Bug Regression Evidence: voice header 移动端按钮尺寸不一致

## Bug

用户截图显示 kiosk voice header 中，中/ENG 与声音控制按钮仍明显小于右侧展开按钮。

## Expected

中/ENG、声音控制、展开/收起讲解按钮在同一顶部工具区内应使用相同 `54px` 方形视觉尺寸，内部 PNG icon 等比例缩放，不被移动端媒体查询缩小。

## Reproduction

`npm test -- --run src/button-control-icons.test.js -t "same visible size"`

## Root Cause

`src/medical-kiosk.css` 的移动端媒体查询仍覆盖 `.kiosk-icon-button` 为 `40px`，并覆盖 `.kiosk-icon-button__icon` 为 `24px`；右侧 `.kiosk-voice__panel-toggle` 已是 `54px`，因此窄屏下左侧两个按钮视觉更小。

## RED

RED: `npm test -- --run src/button-control-icons.test.js -t "same visible size"` -> FAIL, expected reason: 测试捕获到移动端 `.kiosk-icon-button` 的 `40px` 覆盖规则。

## GREEN

GREEN: `npm test -- --run src/button-control-icons.test.js -t "same visible size"` -> PASS, 移动端语言、声音和展开/收起讲解按钮统一为 `54px`。

## Verification

- GREEN: `npm test -- --run src/button-control-icons.test.js` -> PASS, 8 tests passed。
- GREEN: `npm test -- --run src/medical-kiosk.test.js src/showroom-app.test.js src/runtime-playback-button.test.js` -> PASS, 47 tests passed。
- GREEN: `npm test -- --run` -> PASS, 8 files / 77 tests passed。
- GREEN: `npm run build` -> PASS。

## Blockers

真实浏览器 ready 路径仍被 `/showroom/release/current` HTTP 500 阻断；本次 CSS 回归已通过本地测试与构建，但当前任务仍不提交。
