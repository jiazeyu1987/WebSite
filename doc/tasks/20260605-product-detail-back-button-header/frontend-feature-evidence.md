# 产品详情返回按钮顶部位置前端证据

## Feature Goal And Non-Goals

- Goal: 产品详情页返回按钮从详情内容区移动到顶部标题栏左侧，并保留返回当前展柜产品列表行为。
- Non-goals: 不改后端接口、release contract、产品详情字段、讲解栏内容、音频播放实现或公司详情页布局。

## Requirements And Acceptance IDs

- REQ-1: 产品详情页进入后，返回按钮位于顶部标题栏左侧。
- REQ-2: 产品详情内容区不再渲染单独的第二行返回按钮。
- REQ-3: 点击顶部返回按钮仍回到当前展柜产品列表。
- REQ-4: 桌面端和竖屏/小屏下返回按钮不遮挡标题或右侧导航按钮。

## UI Entry Points And Owned Files

- Entry point: `/` 医疗展柜 kiosk，进入展厅后点击产品卡片。
- Components/files: `src/medical-kiosk.js`, `src/medical-kiosk.css`, `src/medical-kiosk.test.js`, `tests/kiosk-detail.spec.js`。

## API Contracts And Data States

- API contract unchanged: 继续读取现有产品详情、展柜、讲解和音频字段。
- Data state: 未新增 mock 成功、fallback、静默降级或默认成功值。

## BDD Scenarios

BDD: 产品详情返回按钮位于顶部标题栏左侧 -> Given 用户进入某个展柜产品详情页；When 页面渲染完成；Then 返回按钮应位于顶部标题栏左侧红色位置，详情内容区不再显示第二行返回按钮，点击该按钮仍返回当前展柜产品列表。

## RED

RED: `npm test -- --run src/medical-kiosk.test.js -t "places the product back button in the title strip instead of the detail body"` -> FAIL, 标题栏内找不到 `data-back-to-gallery`，当前返回按钮仍位于产品详情内容区的 `.kiosk-detail__header`。

## GREEN

GREEN: `npm test -- --run src/medical-kiosk.test.js -t "places the product back button in the title strip instead of the detail body"` -> PASS。

## Verification

- `npm test -- --run src/medical-kiosk.test.js` -> PASS，45 tests passed。
- `npx playwright test tests/kiosk-detail.spec.js --reporter=line` -> PASS，3 tests passed。
- `npm run build` -> PASS。
- `npm test -- --run` -> PASS，109 tests passed。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-product-detail-back-button-header/frontend-feature-evidence.md` -> PASS。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-product-detail-back-button-header --mode preview` -> PASS，无删除项、无阻塞。

## Responsive Accessibility Loading Empty Error Permission

- Responsive: Playwright 覆盖 390x844 中文详情路径、459x720 英文详情路径和 1366x768 桌面详情路径；桌面几何断言确认顶部返回按钮位于标题栏左侧。
- Accessibility: 顶部返回按钮继续使用既有 `aria-label`/`title`。
- Loading/empty/error/permission: 本次不改加载、空状态、错误状态和权限合同。

## E2E Path

- `tests/kiosk-detail.spec.js` 验证真实用户路径：进入展厅、点击产品卡片、检查顶部返回按钮位置，再点击返回当前展柜产品列表。

## Blockers And Follow-Up

- 无阻塞。
