# Frontend Feature Evidence

## Feature Goal And Non-Goals

- Goal: 在根路径 `/` kiosk 公司详情面板内增加设置按钮和 slider 设置面板，支持本机保存标题文字大小、信息卡标题文字大小、信息卡正文文字大小和语音音量。
- Non-goals:
  - 不修改后端 API、release contract、IntRuoyi 数据或 `/showroom` 独立页面。
  - 不改变公司详情字段来源、路由或现有播放按钮语义。
  - 不新增 fallback、mock 成功路径或静默降级。

## Requirements And Acceptance IDs

- `AC-SETTINGS-1`: 公司详情 header 显示 icon-only 设置按钮。
- `AC-SETTINGS-2`: 点击设置按钮后显示包含四个 `input[type="range"]` 的设置面板。
- `AC-SETTINGS-3`: 标题、信息卡标题、信息卡正文 slider 实时更新对应字体大小。
- `AC-SETTINGS-4`: slider 设置保存到 `localStorage`，刷新或重新进入公司详情后恢复。
- `AC-SETTINGS-5`: 语音音量 slider 写入当前和后续 audio controller 的 `volume`。
- `AC-SETTINGS-6`: 非法保存设置和缺少 `volume` 的 audio controller 必须暴露明确错误，不静默降级。

## UI Entry Points, Routes, Components, And Owned Files

- Route: `/`
- Entry: 首页公司入口 `[data-home-company-entry-card]`
- Runtime component: `src/medical-kiosk.js`
- Styles: `src/medical-kiosk.css`
- Tests: `src/medical-kiosk.test.js`, `tests/kiosk-gallery.spec.js`, `tests/kiosk-detail.spec.js`

## API Contracts And Data States

- API contracts: None changed.
- Data states:
  - Company detail: shows settings toggle and slider panel.
  - Persisted settings: stored under `medical-kiosk-company-detail-settings`.
  - Audio: public narration playback requires an audio controller with writable `volume`.

## BDD

- `BDD: 打开公司详情设置面板 -> Given 用户进入公司详情 / When 点击设置按钮 / Then 弹出包含四个 slider 的设置面板`
- `BDD: 文字大小实时生效并保存 -> Given 设置面板已打开 / When 调整三个文字 slider / Then 标题、卡片标题、详情正文 computed font-size 更新且刷新后保持`
- `BDD: 语音音量实时生效 -> Given 公司详情语音可播放 / When 调整音量 slider / Then 当前 audio.volume 和后续 audio.volume 使用该值`

## RED

RED: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"` -> FAIL, expected reason: settings toggle/sliders do not exist, invalid saved settings do not fail, audio without `volume` still appears to play.
RED: `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line` -> FAIL, expected reason: `[data-company-detail-settings-toggle]` is missing.

## GREEN

GREEN: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"` -> PASS
GREEN: `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line` -> PASS
GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS
GREEN: `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-company-detail-image-fill.spec.js --reporter=line` -> PASS
GREEN: `npx playwright test tests/kiosk-detail.spec.js --reporter=line` -> PASS
GREEN: `npm run build` -> PASS
GREEN: `npm test -- --run` -> PASS

## Responsive, Accessibility, Loading, Empty, Error, And Permission Checks

- Responsive: settings grid uses four columns on wide screens, two columns on narrower layouts, and one column on small mobile width.
- Accessibility: settings toggle uses `aria-label`, `title`, `aria-expanded`, and `aria-controls`; each slider has an `aria-label`.
- Loading: no new loading branch.
- Empty: company detail empty state remains data-driven.
- Error: invalid settings and missing audio volume contract are explicit errors.
- Permission: not changed.

## E2E Or Component Verification Path

- Open `/`.
- Click the company hero to enter company detail.
- Click `[data-company-detail-settings-toggle]`.
- Adjust `titleFontSize`, `cardTitleFontSize`, `detailTextFontSize`, and `audioVolume`.
- Verify computed font sizes, audio volume, and persisted slider values after reload.

## Blockers

- None.
