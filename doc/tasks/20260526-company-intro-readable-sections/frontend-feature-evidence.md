# Frontend Feature Evidence: 公司介绍内容分段阅读

## Feature Goal

在一个公司介绍面板内，将公司介绍内容按字段标题和值分段展示，便于阅读。

## Non-Goals

- 不恢复多个字段卡片。
- 不修改后端/API 契约。
- 不修改真实发布运行时、数据来源、音频播放或路由行为。
- 不新增 fallback、mock 成功值或兼容分支。

## Requirements And Acceptance

- A1: 外层仍只有一个“公司介绍”面板。
- A2: 内部按非空字段渲染多个分段。
- A3: 每个分段包含字段标题与字段内容。
- A4: 空字段不显示为空分段。
- A5: 缺少固定字段时仍失败快查并显示明确错误。

## UI Entry Points And Owned Files

- Entry points: 首页公司入口、`/showroom` 公司入口。
- Routes: `/`, `/showroom`。
- Components/modules: `createCompanyDetailMarkup`, `createDetailMarkup`, company detail field formatting.
- Owned files: `src/company-detail-fields.js`, `src/medical-kiosk.js`, `src/showroom-app.js`, related CSS/tests/E2E specs.

## API Contracts And Data States

- Required input remains `company.bilingualPublicFields` with fixed field codes.
- Missing `company.bilingualPublicFields` or any fixed field remains an error.
- Display state changes from one continuous paragraph to sections inside one company introduction panel.

## BDD Scenarios

- BDD: 公司介绍按字段分段阅读 -> Given 用户打开公司详情 / When 公司介绍内容渲染 / Then 外层仍只有一个公司介绍面板，内部按非空字段显示多个分段，每段包含字段标题和对应内容。
- BDD: 空字段不生成空分段 -> Given 某个公司介绍字段值为空 / When 公司介绍分段渲染 / Then 该字段标题和值不显示为空分段。
- BDD: 字段契约仍失败快查 -> Given 后端缺少固定公司介绍字段 / When 用户打开公司详情 / Then 页面显示明确错误，不使用默认成功或 fallback 掩盖缺失字段。

## RED

- RED: `npm test -- --run src/medical-kiosk.test.js -t "renders company introduction as readable sections"` -> FAIL，当前公司介绍仍是单个段落，没有分段节点。
- RED: `npm test -- --run src/showroom-app.test.js -t "renders company introduction as readable sections"` -> FAIL，当前公司介绍仍是单个段落，没有分段节点。

## GREEN

- GREEN: `npm test -- --run src/medical-kiosk.test.js -t "renders company introduction as readable sections"` -> PASS。
- GREEN: `npm test -- --run src/showroom-app.test.js -t "renders company introduction as readable sections"` -> PASS。
- GREEN: `npm test -- --run src/medical-kiosk.test.js src/showroom-app.test.js` -> PASS，49 tests passed。
- GREEN: `npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js -g "company introduction|clicking the home hero|right-side introduction"` -> PASS，5 tests passed。
- GREEN: `npm run build` -> PASS。
- GREEN: `npm test -- --run` -> PASS，81 tests passed。

## Responsive Accessibility Loading Empty Error Permission Checks

- Responsive: Scoped Playwright checks passed on kiosk and `/showroom` company introduction paths.
- Accessibility: Section headings are readable text inside the existing company introduction panel.
- Loading: Existing loading state unchanged.
- Empty: Existing empty state unchanged when no fields can render.
- Error: Missing fixed fields still fail fast.
- Permission: No permission behavior involved.

## E2E Or Component Verification Path

- Component/unit: `src/medical-kiosk.test.js` and `src/showroom-app.test.js` verify section count, section titles, section bodies, empty-field omission, and no field cards.
- E2E: `tests/showroom-app.spec.js` and `tests/kiosk-gallery.spec.js` verify readable sections in real page paths.

## Blockers And Follow-Up Skills

- Commit is blocked by mixed uncommitted changes in the same production/test files from prior tasks.
