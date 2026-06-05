# Frontend Feature Evidence

## Goal

- 将产品详情右侧讲解栏播放按钮移动到顶部左侧主按钮位置，并将面板播放按钮主色从深蓝色改成深绿色。

## Non-goals

- 不修改后端接口、release contract、音频播放实现、公司详情页或展柜主页布局。
- 不新增 mock 数据、fallback 或兼容分支。

## Requirements

- REQ-1: 产品详情页右侧讲解栏内的 `[data-speech-toggle]` 位于讲解栏顶部左侧，先于讲解文本渲染。
- REQ-2: 产品详情讲解栏的面板播放按钮使用深绿色主色，不再使用深蓝色。
- REQ-3: 播放/暂停语义、`aria-label`、`title` 和图标状态保持不变。

## Acceptance

- AC-1: 产品详情页 `[data-product-detail-narration-panel] [data-voice-panel-toggle-slot] [data-speech-toggle]` 只渲染一个播放按钮。
- AC-2: 产品详情页左侧详情区不包含 `[data-speech-toggle]`，右侧讲解栏底部不重复渲染播放按钮。
- AC-3: 产品详情讲解栏播放按钮背景色为 `rgb(31, 111, 74)`。
- AC-4: 点击播放后按钮仍切换到暂停语义和 pause 图标状态。

## UI Entry Points And Owned Files

- Route/entry: 展柜产品详情页，通过展柜页点击产品卡片进入。
- Components/files: `src/medical-kiosk.js`, `src/medical-kiosk.css`, `src/runtime-playback-button.css`, `src/medical-kiosk.test.js`, `src/runtime-playback-button.test.js`, `tests/kiosk-detail.spec.js`。

## API Contracts And States

- API contract unchanged: 继续使用现有产品 `subtitleZh/subtitleEn` 与 `audioZh/audioEn` 字段。
- States unchanged: idle、playing、paused、failed 语义不变。

## BDD Scenarios

- BDD: 产品详情讲解按钮顶部左侧绿色主按钮 -> Given 用户进入展柜产品详情页；When 右侧讲解栏渲染完成；Then 播放按钮位于讲解栏顶部左侧的主按钮位置，讲解文本位于按钮下方，按钮使用深绿色主色而不是深蓝色。

## RED

- RED: `npm test -- --run src/medical-kiosk.test.js -t "places the product narration play button at the top-left of the narration panel with green panel styling"` -> FAIL, 播放按钮仍在讲解正文后方，`toggleSlot.contains(playbackButton)` 断言失败。

## GREEN

- GREEN: `npm test -- --run src/medical-kiosk.test.js -t "places the product narration play button at the top-left of the narration panel with green panel styling"` -> PASS。
- GREEN: `npm test -- --run src/runtime-playback-button.test.js src/medical-kiosk.test.js` -> PASS, 47 tests passed。
- GREEN: `npx playwright test tests/kiosk-detail.spec.js --reporter=line` -> PASS, 3 tests passed。
- GREEN: `npm run build` -> PASS。
- GREEN: `npm test -- --run` -> PASS, 109 tests passed。

## Verification

- Unit target: `npm test -- --run src/medical-kiosk.test.js -t "places the product narration play button at the top-left of the narration panel with green panel styling"` -> PASS。
- Unit regression: `npm test -- --run src/runtime-playback-button.test.js src/medical-kiosk.test.js` -> PASS。
- E2E regression: `npx playwright test tests/kiosk-detail.spec.js --reporter=line` -> PASS。
- Full unit regression: `npm test -- --run` -> PASS。
- Build: `npm run build` -> PASS。
- Evidence validation: `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-product-detail-play-button-top-left-green/frontend-feature-evidence.md` -> PASS。

## Checks

- Responsive: Playwright 覆盖 459x720 竖屏产品详情路径和 1366x768 桌面产品详情路径，确认按钮位于右侧讲解栏顶部左侧。
- Accessibility: 播放/暂停按钮继续使用既有 `aria-label`、`title` 和 `data-playback-icon` 状态。
- Loading/empty/error/permission: 本任务不改变数据加载、空状态、错误状态或权限状态；完整 Vitest 回归通过。
- E2E path: `tests/kiosk-detail.spec.js` 已验证真实用户路径、按钮位置和深绿色背景。

## Blockers

- 当前无。
