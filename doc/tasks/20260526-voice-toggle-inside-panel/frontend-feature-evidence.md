# Frontend Feature Evidence: 语音面板展开按钮移入面板内

## Feature Goal

将语音面板展开/收起按钮移动到语音面板卡片内部左侧控制槽，匹配用户截图红框位置。

## Non-Goals

- 不修改音频播放、静音、语言切换或展开收起状态机。
- 不修改 API 契约、发布运行时或数据来源。
- 不新增 fallback、mock 成功值或兼容分支。

## Requirements And Acceptance

- A1: 手机竖屏下 `[data-voice-panel-toggle]` 位于 `[data-voice-panel]` 内部左侧控制槽。
- A2: 语言切换、静音和声波控件仍在面板内部右侧。
- A3: 点击展开/收起按钮后 `data-voice-panel-expanded` 正常切换。
- A4: 桌面端不显示该展开/收起按钮的既有行为保持不变。

## UI Entry Points And Owned Files

- Entry points: `/` kiosk 首页和展厅页语音面板。
- Components/modules: `createVoicePanelMarkup`。
- Owned files: `src/medical-kiosk.js`, `src/medical-kiosk.css`, `src/medical-kiosk.test.js`, `tests/kiosk-gallery.spec.js`。

## API Contracts And Data States

- No API contract change.
- Uses existing voice panel state: `data-voice-panel-expanded`.
- Loading, empty, error, and audio data states unchanged.

## BDD Scenarios

- BDD: 展开按钮位于语音面板左侧内部 -> Given 用户在手机竖屏打开首页或展厅页 / When 语音面板处于收起状态 / Then 展开按钮应渲染在语音面板内部左侧控制槽，语言、静音与声波控件仍在右侧。
- BDD: 展开收起行为保持不变 -> Given 展开按钮已移入面板内部 / When 用户点击该按钮 / Then `data-voice-panel-expanded` 正常切换，预览和正文显示规则保持不变。

## RED

- RED: `npm test -- --run src/medical-kiosk.test.js -t "places the voice panel toggle inside the left side of the voice card"` -> FAIL，旧 DOM 没有 `[data-voice-panel-toggle-slot]` 左侧槽位。

## GREEN

- GREEN: `npm test -- --run src/medical-kiosk.test.js -t "places the voice panel toggle inside the left side of the voice card"` -> PASS。
- GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS，36 tests passed。
- GREEN: `npx playwright test tests/kiosk-gallery.spec.js -g "mobile portrait voice panel starts compact"` -> PASS，1 test passed。
- GREEN: `npm test -- --run` -> PASS，81 tests passed。
- GREEN: `npm run build` -> PASS。

## Responsive Accessibility Loading Empty Error Permission Checks

- Responsive: Mobile portrait Playwright check confirms the button is inside the voice panel, on the left, before the right-side controls.
- Accessibility: Existing aria-label/title on the icon button remains.
- Loading: Existing loading state unchanged.
- Empty: Existing no-audio behavior unchanged.
- Error: Existing playback errors unchanged.
- Permission: No permission behavior involved.

## E2E Or Component Verification Path

- Component/unit: `src/medical-kiosk.test.js` verifies DOM ownership and order for left slot and right controls.
- E2E: `tests/kiosk-gallery.spec.js` verifies mobile portrait geometry and expand/collapse behavior.

## Blockers And Follow-Up Skills

- Commit is blocked by mixed uncommitted changes in the same production/test files from prior tasks.
