# Frontend Feature Evidence

## Feature Goal And Non-Goals

- Goal: 在现有公司详情设置面板中新增图片文字大小 slider，控制顶部标题条 `[data-active-category-title]` 的文字大小，并将所有文字大小 slider 的下限改为 `1`。
- Non-goals:
  - 不修改后端 API、release contract、IntRuoyi 数据或 `/showroom` 独立页面。
  - 不改变公司详情字段来源、路由、播放按钮或语音音量 slider 范围。
  - 不新增 fallback、mock 成功路径或静默降级。

## Requirements And Acceptance IDs

- `AC-IMAGE-TEXT-1`: 设置面板显示 `imageTextFontSize` range slider。
- `AC-IMAGE-TEXT-2`: 调整 `imageTextFontSize` 后，顶部标题条 `[data-active-category-title]` 的 computed font-size 实时更新。
- `AC-IMAGE-TEXT-3`: `titleFontSize`、`cardTitleFontSize`、`detailTextFontSize`、`imageTextFontSize` 的 `min` 都为 `1`。
- `AC-IMAGE-TEXT-4`: 新 slider 设置保存到 `localStorage` 并在刷新后恢复。
- `AC-IMAGE-TEXT-5`: 语音音量 slider 继续保持 `0-100`。

## UI Entry Points, Routes, Components, And Owned Files

- Route: `/`
- Entry: 首页公司入口 `[data-home-company-entry-card]`
- Settings panel: `[data-company-detail-settings-panel]`
- Target text: `[data-active-category-title]`
- Runtime component: `src/medical-kiosk.js`
- Styles: `src/medical-kiosk.css`
- Tests: `src/medical-kiosk.test.js`, `tests/kiosk-gallery.spec.js`

## API Contracts And Data States

- API contracts: None changed.
- Data states:
  - Company detail settings now persist five settings in `medical-kiosk-company-detail-settings`.
  - Old four-setting localStorage values fail explicitly because the newly required image text size is missing.

## BDD

- `BDD: 设置图片文字大小 -> Given 用户进入公司详情并打开设置面板 / When 调整图片文字大小 slider / Then 顶部标题条 [data-active-category-title] 的 computed font-size 实时更新`
- `BDD: 文字大小下限为 1 -> Given 设置面板已打开 / When 查看所有文字大小 slider / Then 标题、卡片标题、详情正文、图片文字大小 slider 的 min 都为 1`
- `BDD: 旧本机设置可明确失败 -> Given 浏览器保存的是旧版本四项设置 / When 应用启动 / Then 因缺少新增图片文字大小设置而暴露 KIOSK_COMPANY_DETAIL_SETTINGS_INVALID，不静默补默认值`

## RED

RED: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"` -> FAIL, expected reason: settings panel still has 4 sliders and `imageTextFontSize` is missing.
RED: `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line` -> FAIL, expected reason: `[data-company-setting-slider]` count is 4 instead of 5.

## GREEN

GREEN: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"` -> PASS
GREEN: `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line` -> PASS
GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS
GREEN: `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-company-detail-image-fill.spec.js --reporter=line` -> PASS
GREEN: `npm run build` -> PASS

## Responsive, Accessibility, Loading, Empty, Error, And Permission Checks

- Responsive: no new layout container; the existing settings grid handles the fifth slider with the current responsive columns.
- Accessibility: the new slider uses the same label and `aria-label` pattern as existing sliders.
- Loading: no new loading branch.
- Empty: no new empty state.
- Error: missing persisted `imageTextFontSize` fails explicitly through existing settings validation.
- Permission: not changed.

## E2E Or Component Verification Path

- Open `/`.
- Enter company detail from `[data-home-company-entry-card]`.
- Open `[data-company-detail-settings-panel]`.
- Confirm five sliders, set `imageTextFontSize`, and verify `[data-active-category-title]` font-size updates.
- Reload and confirm the slider value persists.

## Blockers

- None.
