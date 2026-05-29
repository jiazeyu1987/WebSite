# Frontend Feature Evidence: 切片透明按钮图标并替换系统按钮

## Acceptance Criteria

- kiosk 与 `/showroom` 的目标按钮使用单个透明 PNG icon 渲染。
- icon 以等比例方式缩放，不改变现有按钮业务行为。
- 现有 aria-label/title、状态切换和点击路径保持可测。

## Evidence

## Feature Goal And Non-goals

- Goal: 用单个透明 PNG icon 替换 kiosk 与 `/showroom` 对应按钮视觉，保持原有业务行为与 aria/title。
- Non-goals: 不改后端接口、发布运行时、真实数据来源、路由和音频播放契约。

## Requirements And Acceptance IDs

- A1: 22 个按钮 icon 均来自 `public/button-control-icons-sprite.png` 的透明切片。
- A2: 按钮引用单个 PNG，不使用 CSS sprite 背景定位。
- A3: icon 使用 `aspect-ratio: 1 / 1` 与 `object-fit: contain` 等比缩放。
- A4: kiosk 与 `/showroom` 的目标按钮保留点击行为和可访问标签。
- A5: kiosk voice header 的中/ENG、声音控制、展开/收起讲解按钮在桌面和移动端都统一为 `54px` 方形视觉尺寸。

## UI Entry Points And Owned Files

- Routes: `/`, `/showroom`
- Components/files: `src/medical-kiosk.js`, `src/showroom-app.js`, `src/runtime-playback-button.js`, `src/button-control-icons.js`
- Styles: `src/button-control-icons.css`, `src/medical-kiosk.css`, `src/showroom-app.css`, `src/runtime-playback-button.css`

## API Contracts And Data States

- 不修改 API contract。
- Ready 状态依赖真实 `/showroom/release/current`；当前环境该接口返回 HTTP 500。
- Error 状态已验证重试按钮 icon 渲染。

## BDD Scenarios

- 见 `execution-log.md` 的 BDD 场景。
- BDD: 雪碧图切片生成透明单 icon -> Given `public/button-control-icons-sprite.png` 是 6x4 网格, When 生成单 icon 资产, Then 每个对应按钮都有透明 `128x128` PNG。
- BDD: kiosk 和 `/showroom` 按钮使用单 icon -> Given 目标按钮渲染, When 用户查看或点击按钮, Then 视觉来自单 PNG 且行为保持不变。
- BDD: voice header 控件尺寸一致 -> Given 中/ENG、声音控制、展开/收起讲解按钮并排显示, When 用户查看顶部工具区, Then 三个按钮及内部 icon 使用相同 `54px` 方形尺寸。
- BDD: 移动端 voice header 控件尺寸一致 -> Given 窄屏媒体查询生效, When 用户查看顶部工具区, Then 语言、声音和展开按钮不会被媒体查询缩小，仍为相同 `54px` 方形尺寸。

## RED

- RED: `npm test -- --run src/button-control-icons.test.js` -> FAIL, `src/button-control-icons.js` 缺失。
- RED: `npm test -- --run src/button-control-icons.test.js -t "same visible size"` -> FAIL, 控件仍为 `46px`。
- RED: `npm test -- --run src/button-control-icons.test.js -t "same visible size"` -> FAIL, 移动端媒体查询仍把语言/声音按钮覆盖为 `40px`，内部 icon 覆盖为 `24px`。

## GREEN

- GREEN: `npm test -- --run src/button-control-icons.test.js` -> PASS。
- GREEN: `npm test -- --run src/button-control-icons.test.js -t "same visible size"` -> PASS。
- GREEN: `npm test -- --run src/button-control-icons.test.js -t "same visible size"` -> PASS，移动端覆盖已移除，三类控件统一为 `54px`。
- GREEN: `npm test -- --run src/medical-kiosk.test.js src/showroom-app.test.js src/runtime-playback-button.test.js` -> PASS。
- GREEN: `npm test -- --run` -> PASS。
- GREEN: `npm run build` -> PASS。

## Responsive, Accessibility, Loading, Empty, Error, Permission

- Responsive: voice header 内中/ENG、声音控制、展开/收起讲解按钮在移动端仍保持 `54px` 方形 icon，不再被窄屏规则缩小。
- Accessibility: icon-only buttons 保留 `aria-label` / `title`，隐藏文本保留原按钮文案。
- Loading: 未改动 loading 状态。
- Empty: 未改动 empty 状态。
- Error: 真实浏览器验证显示错误态重试按钮使用 `retry-cn` icon。
- Permission: 未涉及权限状态。

## E2E Or Browser Verification Path

- Blocked: `/`、`/showroom` ready 路径因真实发布运行时 `/showroom/release/current` HTTP 500 无法进入。

## Blockers And Follow-up Skills

- Blocker: 修复或恢复真实发布运行时 current release 接口，使页面能进入 `data-load-state="ready"`。
