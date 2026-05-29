# Frontend Feature Evidence

## Feature Goal

将纵向排版下公司详情顶部区域中的返回首页按钮、公司名称、设置按钮和播放状态改为一行排布。

## Non-Goals

- 不修改音频播放、暂停、错误处理或状态机。
- 不修改后端/API 契约、发布数据源或路由。
- 不新增 mock、fallback、测试专用前端控件或说明文案。
- 不回退当前工作区已有按钮图标改动。

## Requirements And Acceptance

- A1: 在纵向布局中，公司详情 header 使用单行 flex 排布。
- A2: 播放状态 `data-speaking-state` 不再被强制撑满整行。
- A3: 返回首页、设置按钮、播放状态文案和公司名称保持现有可访问语义与内容。
- A4: 窄屏无法完全容纳时允许文字在自身空间内收缩/省略，但不把控件组拆成独立行。

## UI Entry Points And Owned Files

- Entry point: kiosk 首页点击公司图进入公司详情。
- Component: `createCompanyDetailMarkup` rendered header and `medical-kiosk.css` responsive rules.
- Owned files: `src/medical-kiosk.css`, `src/medical-kiosk.test.js`.

## API Contracts And Data States

不涉及 API 合同变更；继续使用现有发布运行时数据与公司详情状态。

## BDD Scenarios

BDD: 纵向公司详情顶部信息保持一行 -> Given 用户在纵向屏幕打开公司详情 / When 顶部区域渲染返回首页、公司名称、设置按钮和播放状态 / Then 四个信息应在同一行内排列，播放状态不单独换行，且原有按钮语义和状态文案保持不变。

## TDD Evidence

- RED: `npm test -- --run src/medical-kiosk.test.js -t "keeps company detail header in one row on portrait layout"` -> FAIL，当前 header 允许换行。
- RED: 补充返回按钮宽度断言后 -> FAIL，`760px` 纵向规则仍使公司详情返回按钮继承整行宽度。
- GREEN: `npm test -- --run src/medical-kiosk.test.js -t "keeps company detail header in one row on portrait layout"` -> PASS，1 test passed。
- RELATED: `npm test -- --run src/medical-kiosk.test.js -t "opens company detail from backend config|keeps company detail header in one row"` -> PASS，2 tests passed。
- BUILD: `npm run build` -> PASS。
- REGRESSION_BLOCKED: `npm test -- --run src/medical-kiosk.test.js` and `npm test -- --run` -> FAIL due existing company-introduction tests unrelated to this header layout change.

## Responsive Accessibility Loading Empty Error Permission

- Responsive: 纵向/窄屏公司详情顶部布局保持单行；标题收缩省略，返回首页按钮保持 `46px`，actions 与播放状态不占整行。
- Accessibility: 保留按钮 aria-label/title 与现有状态文案。
- Loading/empty/error: 不改变现有加载、空状态或错误状态。
- Permission: 不涉及权限。

## E2E Or Component Verification Path

- Component/unit: focused layout test passed.
- Related path: opening company detail from backend config and the focused layout test passed together.
- Component browser: Playwright rendered the header at `550x900` with production CSS and confirmed same-row center alignment.
- Real browser: blocked because `http://127.0.0.1:48081/showroom/release/current` is unreachable; no mock replacement used.

## Blockers And Follow-Up Skills

- Existing unrelated tests for a company-introduction single paragraph are failing in `src/medical-kiosk.test.js` and `src/showroom-app.test.js`.
- Real ready browser path is blocked by the unavailable release runtime backend.
