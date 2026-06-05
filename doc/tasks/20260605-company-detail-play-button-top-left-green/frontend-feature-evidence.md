# Frontend Feature Evidence

## Goal

- 将首页公司详情页播放按钮移动到公司介绍面板顶部左侧，并将按钮主色从深蓝色改成深绿色。

## Non-goals

- 不修改后端接口、release contract、音频播放实现、产品详情页或展厅讲解页。
- 不新增 mock 数据、fallback 或兼容分支。

## Requirements

- REQ-1: 公司详情页 `[data-company-detail-playback-button]` 位于右侧公司介绍面板顶部左侧，并先于介绍正文渲染。
- REQ-2: 公司详情底部 `[data-company-detail-play-dock]` 不再渲染播放按钮区域。
- REQ-3: 公司详情播放按钮使用深绿色主色，不再使用深蓝色。
- REQ-4: 播放/暂停语义、`aria-label`、`title` 和图标状态保持不变。

## Acceptance

- AC-1: `[data-company-detail-cards-panel="right"] [data-company-detail-playback-button]` 只渲染一个播放按钮。
- AC-2: `[data-company-detail-play-dock]` 不再存在。
- AC-3: 公司详情播放按钮背景色为 `rgb(31, 111, 74)`。
- AC-4: 点击播放后按钮仍切换到暂停语义和 pause 图标状态。

## UI Entry Points And Owned Files

- Route/entry: 首页点击 `[data-home-company-entry-card]` 进入公司详情页。
- Components/files: `src/medical-kiosk.js`, `src/medical-kiosk.css`, `src/medical-kiosk.test.js`, `tests/kiosk-gallery.spec.js`。

## API Contracts And States

- API contract unchanged: 继续使用现有 `company.subtitleZh/subtitleEn` 与 `audioZh/audioEn` 字段。
- States unchanged: idle、playing、paused、failed 语义不变。

## BDD Scenarios

- BDD: 首页公司详情播放按钮顶部左侧绿色主按钮 -> Given 用户从首页进入公司详情页；When 公司详情介绍面板渲染完成；Then 播放按钮位于公司介绍面板顶部左侧，介绍正文位于按钮下方，按钮使用深绿色主色而不是深蓝色，底部不再显示大播放按钮区域。

## RED

- RED: `npm test -- --run src/medical-kiosk.test.js -t "places the company detail play button at the top-left of the introduction panel with green styling"` -> FAIL, 首页公司详情播放按钮仍在底部 `data-company-detail-play-dock` 内。

## GREEN

- GREEN: `npm test -- --run src/medical-kiosk.test.js -t "places the company detail play button at the top-left of the introduction panel with green styling"` -> PASS。
- GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS, 46 tests passed。
- GREEN: `npx playwright test tests/kiosk-gallery.spec.js -g "company detail keeps the top-left playback button|reference polish keeps company detail" --reporter=line` -> PASS, 2 tests passed。
- GREEN: `npm run build` -> PASS。
- GREEN: `npm test -- --run` -> PASS, 110 tests passed。

## Verification

- Unit target: `npm test -- --run src/medical-kiosk.test.js -t "places the company detail play button at the top-left of the introduction panel with green styling"` -> PASS。
- Unit regression: `npm test -- --run src/medical-kiosk.test.js` -> PASS。
- E2E regression: `npx playwright test tests/kiosk-gallery.spec.js -g "company detail keeps the top-left playback button|reference polish keeps company detail" --reporter=line` -> PASS。
- Full unit regression: `npm test -- --run` -> PASS。
- Build: `npm run build` -> PASS。
- Evidence validation: `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-company-detail-play-button-top-left-green/frontend-feature-evidence.md` -> PASS。
- Full gallery file note: `npx playwright test tests/kiosk-gallery.spec.js --reporter=line` was attempted and failed in unrelated existing paths outside this task.

## Checks

- Responsive: Playwright 覆盖 1920x911 公司详情路径，确认右侧介绍面板内顶部左侧播放按钮和正文滚动保持可用。
- Accessibility: 播放/暂停按钮继续使用既有 `aria-label`、`title` 和 `data-company-detail-playback-icon` 状态。
- Loading/empty/error/permission: 本任务不改变数据加载、空状态、错误状态或权限状态；完整 Vitest 回归通过。
- E2E path: `tests/kiosk-gallery.spec.js` 中公司详情相关路径已验证真实用户入口、按钮位置和深绿色背景。

## Blockers

- 当前无。
