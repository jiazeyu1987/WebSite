# Frontend Feature Evidence

## Goal

- 将首页公司详情页播放按钮从公司介绍面板移动到右侧语音面板顶部左侧，并与产品详情页右侧播放按钮保持相同大小、位置和深绿色样式。

## Non-goals

- 不修改后端接口、release contract、音频播放实现、产品详情布局或展厅讲解页数据来源。
- 不新增 mock 数据、fallback 或兼容分支。

## Requirements

- REQ-1: 公司详情页 `[data-company-detail-playback-button]` 位于 `[data-kiosk-voice-region] [data-voice-panel-toggle-slot]` 内。
- REQ-2: 公司介绍面板 `[data-company-detail-cards-panel="right"]` 不再包含播放按钮。
- REQ-3: 公司详情播放按钮使用与产品详情右侧播放按钮相同的 `kiosk-detail__speak` 面板按钮样式和深绿色主色。
- REQ-4: 播放/暂停语义、`aria-label`、`title` 和图标状态保持不变。

## Acceptance

- AC-1: `[data-kiosk-voice-region] [data-voice-panel-toggle-slot] [data-company-detail-playback-button]` 只渲染一个播放按钮。
- AC-2: `[data-company-detail-cards-panel="right"] [data-company-detail-playback-button]` 数量为 0。
- AC-3: 公司详情播放按钮背景色为 `rgb(31, 111, 74)`，按钮几何尺寸与产品详情右侧语音面板按钮一致。
- AC-4: 点击播放后按钮仍切换到暂停语义和 pause 图标状态。

## UI Entry Points And Owned Files

- Route/entry: 首页点击 `[data-home-company-entry-card]` 进入公司详情页。
- Components/files: `src/medical-kiosk.js`, `src/medical-kiosk.css`, `src/medical-kiosk.test.js`, `tests/kiosk-gallery.spec.js`。

## API Contracts And States

- API contract unchanged: 继续使用现有 `company.subtitleZh/subtitleEn` 与 `audioZh/audioEn` 字段。
- States unchanged: idle、playing、paused、failed 语义不变。

## BDD Scenarios

- BDD: 首页公司详情播放按钮在右侧语音面板 -> Given 用户从首页进入公司详情页；When 公司详情页和右侧语音面板渲染完成；Then 播放按钮位于右侧语音面板顶部左侧，与产品详情右侧播放按钮使用相同槽位、尺寸和深绿色样式，且公司介绍面板内不再渲染播放按钮。

## RED

- RED: `npm test -- --run src/medical-kiosk.test.js -t "places the company detail play button in the right voice panel matching the product detail button"` on temporary HEAD worktree with only the new unit test applied -> FAIL。
- Expected reason: old implementation still rendered `[data-company-detail-playback-button]` inside `[data-company-detail-cards-panel="right"]`, so the new assertion requiring the company detail panel to contain no playback button failed.

## GREEN

- GREEN: `npm test -- --run src/medical-kiosk.test.js -t "places the company detail play button in the right voice panel matching the product detail button"` -> PASS。
- GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS，46 个测试通过。
- GREEN: `npx playwright test tests/kiosk-gallery.spec.js -g "company detail keeps the voice-panel playback button|reference polish keeps company detail" --reporter=line` -> PASS，2 个真实路径测试通过。

## Verification

- `npm test -- --run` -> PASS，110 个测试通过。
- `npm run build` -> PASS，生成 `dist/assets/index-DNHNYVVU.js` 与 `dist/assets/index-BXM4ZPGR.css`。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-company-detail-play-button-voice-panel-match/frontend-feature-evidence.md` -> PASS。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-company-detail-play-button-voice-panel-match --mode preview` -> PASS，无删除项、无阻塞。

## Checks

- Responsive: Playwright 1920x911 公司详情真实路径验证通过，按钮在右侧语音面板 toggle slot 内，介绍面板保持内部滚动。
- Accessibility: `aria-label` 和 `title` 在播放前为 `Play narration`，播放后为 `Pause narration`，图标状态从 `play` 切换为 `pause`。
- Loading/empty/error/permission: 本任务不改变数据加载、空状态、错误状态或权限状态；完整 Vitest 回归通过。
- E2E path: `tests/kiosk-gallery.spec.js` 中公司详情真实用户路径已覆盖。

## Blockers

- 当前无。
