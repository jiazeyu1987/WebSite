# Frontend Feature Evidence: 公司介绍单段文本展示

## Feature Goal

将公司详情中的多个公司介绍字段卡片合并为一个“公司介绍”内容区，仅显示一段完整文本。

## Non-Goals

- 不修改后端/API 契约。
- 不修改真实发布运行时、数据来源、音频播放或路由行为。
- 不新增 fallback、mock 成功值或兼容分支。

## Requirements And Acceptance

- A1: 公司详情标题从“公司介绍卡片”改为“公司介绍”。
- A2: 公司介绍字段内容合并为一段文本展示。
- A3: 页面不再渲染多个公司介绍字段卡片。
- A4: 缺少固定字段时仍失败快查并显示明确错误。

## UI Entry Points And Owned Files

- Entry points: 首页公司入口、`/showroom` 公司入口。
- Routes: `/`, `/showroom`。
- Components/modules: `createCompanyDetailMarkup`, `createDetailMarkup`, company detail field resolver.
- Owned files: `src/company-detail-fields.js`, `src/medical-kiosk.js`, `src/showroom-app.js`, related CSS/tests/E2E specs.

## API Contracts And Data States

- Required input remains `company.bilingualPublicFields` with fixed field codes.
- Missing `company.bilingualPublicFields` or any fixed field remains an error.
- Display state changes from five field cards to one paragraph; no backend contract change.

## BDD Scenarios

- BDD: 公司介绍只显示一段完整文本 -> Given 用户打开公司详情 / When 公司介绍内容渲染 / Then 公司介绍卡片标题显示为“公司介绍”，字段内容合并为一段文本，页面不再显示多个字段卡片。
- BDD: 公司介绍字段契约仍失败快查 -> Given 后端缺少固定公司介绍字段 / When 用户打开公司详情 / Then 页面显示明确错误，不用空段落、默认成功或 fallback 掩盖缺失字段。

## RED

- RED: `npm test -- --run src/medical-kiosk.test.js -t "renders company introduction as one paragraph"` -> FAIL，旧实现仍渲染 `[data-company-detail-field]` 多个字段卡片。
- RED: `npm test -- --run src/showroom-app.test.js -t "renders company introduction as one paragraph"` -> FAIL，旧实现仍渲染 `[data-company-field]` 多个字段卡片。

## GREEN

- GREEN: `npm test -- --run src/medical-kiosk.test.js -t "renders company introduction as one paragraph"` -> PASS。
- GREEN: `npm test -- --run src/showroom-app.test.js -t "renders company introduction as one paragraph"` -> PASS。
- GREEN: `npm test -- --run src/medical-kiosk.test.js src/showroom-app.test.js` -> PASS，46 tests passed。
- GREEN: `npm test -- --run` -> PASS，78 tests passed。
- GREEN: `npm run build` -> PASS。

## Responsive Accessibility Loading Empty Error Permission Checks

- Responsive: Scoped Playwright company introduction checks passed on `/`, `/showroom`, desktop and mobile paths.
- Accessibility: Existing button labels/titles and playback controls unchanged; new paragraph uses semantic text inside the existing company introduction section.
- Loading: Existing loading state unchanged.
- Empty: Existing empty state unchanged when no fields can render.
- Error: Missing fixed fields still fail fast.
- Permission: No permission behavior involved.

## E2E Or Component Verification Path

- Scoped E2E: `npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js -g "bilingual showroom company flow|company introduction|clicking the home hero|company detail keeps the playback dock|right-side introduction"` -> PASS，6 tests passed。
- Broad E2E: `npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js` -> FAIL，25 passed / 2 failed due product card image height and product card label color assertions outside this task scope.

## Blockers And Follow-Up Skills

- Full broad Playwright verification is blocked by unrelated product card failures:
- `tests/kiosk-gallery.spec.js:311`: portrait non-home gallery product card image height.
- `tests/kiosk-gallery.spec.js:555`: product card label color setting.
