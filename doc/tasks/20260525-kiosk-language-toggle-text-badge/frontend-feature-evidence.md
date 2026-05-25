# Frontend Feature Evidence：语言切换按钮改为文字型图标

## Feature Goal

- 将医疗展厅语音栏中的语言切换按钮从装饰性 SVG 图形改为文字型状态图标。
- 中文状态显示 `中`，英文状态显示 `ENG`。

## Non-goals

- 不修改语言切换状态机、持久化逻辑、音频同步逻辑、API contract 或路由。
- 不调整语音栏整体布局和其他按钮。

## Requirements And Acceptance

- A1：中文状态下 `[data-language-toggle-button]` 的可见文字为 `中`。
- A2：英文状态下 `[data-language-toggle-button]` 的可见文字为 `ENG`。
- A3：语言按钮内部不再渲染 `.kiosk-icon-button__icon--language` SVG。

## UI Entry Points And Owned Files

- Entry point：医疗展厅语音栏 `[data-voice-panel]` 内的 `[data-language-toggle-button]`。
- Owned files：
  - `src/medical-kiosk.js`
  - `src/medical-kiosk.css`
  - `src/medical-kiosk.test.js`
  - `tests/kiosk-detail.spec.js`

## API Contracts And Data States

- 不涉及 API contract 变更。
- 状态仍使用现有 `medical-kiosk-language` 持久化 key 和 `zh`/`en` 语言值。

## BDD Scenarios

- BDD: 中文状态显示文字型语言按钮 -> Given 用户进入医疗展厅且当前语言为中文 / When 语音栏渲染语言切换按钮 / Then 按钮不再渲染语言 SVG，按钮文字显示 `中`。
- BDD: 英文状态显示文字型语言按钮 -> Given 用户点击语言切换按钮切换到英文 / When 语音栏重新渲染 / Then 按钮不再渲染语言 SVG，按钮文字显示 `ENG`。

## RED Command And Expected Failure

- RED: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "renders the language toggle as a text badge"` -> FAIL，当前按钮仍渲染 `.kiosk-icon-button__icon--language` SVG，未显示纯文字 `中`/`ENG`。

## GREEN Command And Passing Result

- GREEN: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "renders the language toggle as a text badge"` -> PASS。

## Responsive Accessibility Loading Empty Error Permission Checks

- Accessibility：保留现有 `aria-label` 和 `title`。
- Responsive：按钮沿用现有固定 icon button 尺寸，文字在中文和英文状态均不改变按钮尺寸。
- Loading/empty/error/permission：本次不触及对应状态。

## E2E Or Component Verification Path

- `npm test -- --run src/medical-kiosk.test.js --testNamePattern "renders the language toggle as a text badge"`
- `npm test -- --run src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-detail.spec.js --grep "opens a kiosk product detail page in English" --reporter=line`
- `npm run build`

## Blockers And Follow-up Skills

- 暂无阻塞。
