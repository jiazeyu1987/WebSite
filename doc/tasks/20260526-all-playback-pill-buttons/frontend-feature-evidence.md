# Frontend Feature Evidence

## Feature Goal

将所有共享语音播放按钮统一为参考图蓝色胶囊按钮，居中显示白色播放或暂停图标。

## Non-Goals

- 不修改音频播放、暂停、错误处理或数据加载逻辑。
- 不修改后端/API 契约、发布数据源或路由。
- 不新增 mock、fallback、测试专用前端控件或说明文案。

## Requirements And Acceptance

- A1: 播放状态按钮背景为 `#2558a7` 蓝色胶囊，图标为白色居中播放三角。
- A2: 暂停状态保持同一胶囊样式，图标切换为白色暂停符号。
- A3: kiosk、公司详情、产品详情与 `/showroom` 中所有使用共享 runtime 播放控件的按钮一致。
- A4: aria-label/title、按钮文本为空、点击状态切换与现有音频逻辑保持不变。

## UI Entry Points And Owned Files

- Entry points: kiosk 首页/公司详情/产品详情语音控件，`/showroom` 公司详情桌面与移动播放控件。
- Components: `createRuntimePlaybackButtonMarkup` and `createRuntimePlaybackIconMarkup`.
- Owned files: `src/runtime-playback-button.js`, `src/runtime-playback-button.css`, `src/runtime-playback-button.test.js`, `src/button-control-icons.test.js`.

## API Contracts And Data States

不涉及 API 合同变更；继续使用现有发布运行时数据、音频 URL 和播放状态。

## BDD Scenarios

BDD: 所有播放按钮匹配参考图蓝色胶囊样式 -> Given 用户在 kiosk 或 `/showroom` 页面看到语音播放按钮 / When 共享播放控件渲染播放或暂停状态 / Then 按钮应显示蓝色胶囊底、居中白色播放或暂停图标，并保持原有 aria-label/title 与点击切换行为。

## TDD Evidence

- RED: `npm test -- --run src/runtime-playback-button.test.js src/button-control-icons.test.js -t "blue reference pill"` -> FAIL，当前仍为透明 PNG 播放图标。
- GREEN: `npm test -- --run src/runtime-playback-button.test.js src/button-control-icons.test.js -t "blue reference pill"` -> PASS，3 tests passed。
- REGRESSION: `npm test -- --run src/runtime-playback-button.test.js src/button-control-icons.test.js src/medical-kiosk.test.js src/showroom-app.test.js` -> PASS，55 tests passed。
- REGRESSION: `npm test -- --run` -> PASS，77 tests passed。
- BUILD: `npm run build` -> PASS。

## Responsive Accessibility Loading Empty Error Permission

- Responsive: 共享 `hero`、`panel`、`mobile` 尺寸均保持胶囊圆角和居中图标。
- Accessibility: 保留 aria-label/title；图标继续 aria-hidden。
- Loading/empty/error: 不改变现有加载、空状态或错误状态渲染。
- Permission: 不涉及权限。

## E2E Or Component Verification Path

- Component/unit: Vitest focused tests, affected regression tests, full unit suite, and production build passed.
- Component browser: Chromium rendered shared playback controls directly from production markup/CSS and confirmed blue pill/white SVG icon across hero, panel, mobile, and pause states.
- Real browser: `http://127.0.0.1:5178/` and `/showroom` entered `data-load-state="error"` with `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: request failed with 500.`; real ready user path blocked by missing release runtime service.

## Blockers And Follow-Up Skills

真实 ready 路径被 `/showroom/release/current` 不可用阻塞；不会使用 mock 数据替代。待接口恢复后需重新执行真实路径验证并提交。
