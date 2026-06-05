# Frontend Feature Evidence

## Goal

- 将非详情页右侧语音面板播放按钮从底部移动到顶部左侧槽位，并与详情页顶部播放按钮保持相同位置、大小和深绿色样式。

## Non-goals

- 不修改后端接口、release contract、音频播放实现、详情页布局或展厅数据来源。
- 不新增 mock 数据、fallback 或兼容分支。

## Requirements

- REQ-1: 有音频的通用语音面板必须在 `[data-voice-panel-toggle-slot]` 内渲染播放按钮。
- REQ-2: `[data-voice-copy]` 后不再渲染底部播放按钮。
- REQ-3: 通用语音面板播放按钮使用与详情页一致的 `kiosk-detail__speak` 和 `kiosk-voice__toggle-slot--product-playback` 样式。
- REQ-4: 播放/暂停语义、`aria-label`、`title` 和图标状态保持不变。

## Acceptance

- AC-1: `[data-voice-panel-toggle-slot] [data-speech-toggle]` 数量为 1。
- AC-2: `[data-voice-copy] + [data-speech-toggle]` 不存在。
- AC-3: 播放按钮背景色为 `rgb(31, 111, 74)`，宽度、高度与详情页顶部播放按钮范围一致。
- AC-4: 点击播放后按钮仍切换到暂停语义和 pause 图标状态。

## UI Entry Points And Owned Files

- Route/entry: 首页加载后的右侧语音面板；移动端展开语音面板路径。
- Components/files: `src/medical-kiosk.js`, `src/medical-kiosk.css`, `src/medical-kiosk.test.js`, `tests/kiosk-gallery.spec.js`。

## API Contracts And States

- API contract unchanged: 继续使用现有讲解音频字段与 release 数据。
- States unchanged: idle、playing、paused、failed 语义不变。

## BDD Scenarios

- BDD: 通用语音面板播放按钮在顶部槽位 -> Given 用户打开首页或展厅等非详情页并看到右侧语音面板；When 语音面板存在讲解音频；Then 播放按钮位于语音面板顶部左侧槽位，底部文案后不再出现播放按钮，并且按钮尺寸、位置和深绿色样式与详情页语音面板播放按钮一致。

## RED

- RED: `npm test -- --run src/medical-kiosk.test.js -t "places the public voice panel play button in the header slot matching detail playback"` -> FAIL。
- Expected reason: old implementation only将产品/公司详情播放按钮渲染到顶部槽位，通用语音面板仍把 `[data-speech-toggle]` 放在 `[data-voice-copy]` 后面。

## GREEN

- GREEN: `npm test -- --run src/medical-kiosk.test.js -t "places the public voice panel play button in the header slot matching detail playback"` -> PASS。
- GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS，48 个测试通过。
- GREEN: `npx playwright test tests/kiosk-gallery.spec.js -g "mobile portrait voice panel starts compact and can expand on demand|public voice panel keeps playback in the header slot" --reporter=line` -> PASS，2 个移动端真实路径测试通过。

## Verification

- `npm run build` -> PASS，生成 `dist/assets/index-CA-eD_gw.js` 与 `dist/assets/index-DU8JGlpM.css`。
- `npm test -- --run` -> PASS，112 个测试通过。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-voice-panel-play-button-header/frontend-feature-evidence.md` -> PASS。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-voice-panel-play-button-header --mode preview` -> PASS。

## Checks

- Responsive: Playwright 390x844 移动端真实路径通过；播放按钮在顶部槽位，宽度在 74-128px 范围内，高度不小于 54px。
- Accessibility: `aria-label` 播放前为 `播放讲解`，点击播放后切换为 `暂停讲解`，图标状态从 `play` 切换为 `pause`。
- Loading/empty/error/permission: 本任务不改变数据加载、空状态、错误状态或权限状态；完整 Vitest 回归通过。
- E2E path: `tests/kiosk-gallery.spec.js` 中首页移动端语音面板真实用户路径。

## Blockers

- 当前无。
