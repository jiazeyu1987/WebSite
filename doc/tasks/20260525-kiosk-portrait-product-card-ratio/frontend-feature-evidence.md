# Frontend Feature Evidence

## Feature Goal And Non-Goals

- Goal: 让根路径 `/` 的 `medical-kiosk` 非首页产品卡片在竖屏下保持与横屏一致的 `16 / 9` 长宽比，并用自动列数替代竖屏固定 4 列；产品卡片图片铺满卡片视觉区域，保持图片长宽比，允许裁切，不拉伸变形。
- Non-goals:
  - 不修改首页 hero。
  - 不修改公司详情、产品详情、路由、数据流或 API contract。
  - 不修改 `/showroom` 独立页面行为。
  - 不新增 fallback、mock 成功路径或静默降级。

## Requirements And Acceptance IDs

- `AC-RATIO-1`: 390x844 竖屏进入非首页展厅后，gallery 自动排为 2 列。
- `AC-RATIO-2`: 390x844 竖屏首张 `data-product-card` 宽高比接近 `16 / 9`。
- `AC-RATIO-3`: 768x1024 竖屏进入非首页展厅后，gallery 自动排为 3 列。
- `AC-RATIO-4`: 768x1024 竖屏首张 `data-product-card` 宽高比接近 `16 / 9`。
- `AC-RATIO-5`: 点击竖屏首张产品卡片后，仍进入 `data-product-detail-id` 产品详情页。
- `AC-RATIO-6`: 首张 `data-product-card` 内 `.kiosk-card__image` 覆盖卡片宽高且 computed `object-fit` 为 `cover`。
- `AC-RATIO-7`: 首页 hero、公司详情、产品详情、API contract 不变。

## UI Entry Points, Routes, Components, And Owned Files

- Route: `/`
- Entry: `D:\ProjectPackage\Website\src\main.js`
- Runtime component: `D:\ProjectPackage\Website\src\medical-kiosk.js`
- Styles: `D:\ProjectPackage\Website\src\medical-kiosk.css`
- Unit test: `D:\ProjectPackage\Website\src\medical-kiosk.test.js`
- Browser tests: `D:\ProjectPackage\Website\tests\kiosk-gallery.spec.js`, `D:\ProjectPackage\Website\tests\kiosk-detail.spec.js`

## API Contracts And Data States

- API contracts: None changed.
- Data states:
  - Home state: 继续渲染首页 hero，不显示产品卡片。
  - Hall gallery state: 竖屏非首页展厅渲染自动列数、`16 / 9` 比例产品卡片，图片以 cover 方式铺满卡片。
  - Product detail state: 点击产品卡后仍进入既有详情页。

BDD:

- `BDD: 手机竖屏产品卡片保持横屏比例 -> Given 390x844 竖屏打开根路径并进入非首页展厅 / When 产品 gallery 渲染 / Then 产品卡片自动减少为 2 列且首张卡片宽高比接近 16 / 9`
- `BDD: 平板竖屏产品卡片保持横屏比例 -> Given 768x1024 竖屏打开根路径并进入非首页展厅 / When 产品 gallery 渲染 / Then 产品卡片自动排为 3 列且首张卡片宽高比接近 16 / 9`
- `BDD: 产品卡片图片铺满卡片 -> Given 竖屏非首页展厅已显示产品卡片 / When 产品图片加载到卡片内 / Then 图片覆盖卡片宽高且 computed object-fit 为 cover`
- `BDD: 产品卡片行为保持不变 -> Given 竖屏非首页展厅已显示产品卡片 / When 点击首张产品卡片 / Then 仍进入既有 data-product-detail-id 产品详情页`

RED:

- `npx playwright test tests/kiosk-gallery.spec.js --grep "portrait non-home gallery keeps landscape card ratio" --reporter=line` -> FAIL
- 失败证据：
  - 390x844 竖屏当前仍为 4 列。
  - 新验收要求 390x844 竖屏自动减少为 2 列，并保持 `16 / 9` 卡片宽高比。
- `npx playwright test tests/kiosk-gallery.spec.js --grep=portrait --reporter=line` -> FAIL
- 失败证据：
  - `.kiosk-card__image` computed `object-fit` 仍为 `contain`。
  - 图片高度受 `max-height: 96px` 限制，未覆盖产品卡片高度。

GREEN:

- `npx playwright test tests/kiosk-gallery.spec.js --grep "portrait non-home gallery keeps landscape card ratio" --reporter=line` -> PASS
- `npx playwright test tests/kiosk-gallery.spec.js --grep=portrait --reporter=line` -> PASS
- `npm test -- --run src/medical-kiosk.test.js` -> PASS
- `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js --reporter=line` -> PASS
- `npm run build` -> PASS
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-kiosk-portrait-product-card-ratio/frontend-feature-evidence.md` -> PASS
- `python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260525-kiosk-portrait-product-card-ratio/bug-regression-evidence.md` -> PASS
- 测试服 Website dist tar 包发布、`docker compose restart website`、HTTP 健康检查 -> PASS
- 测试服 Playwright `http://172.30.30.58:8083/` 竖屏检查 -> PASS
- 当前构建重新发布测试服后，测试服 Playwright 竖屏比例与图片 cover 检查 -> PASS
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-kiosk-portrait-product-card-ratio --mode preview` -> PASS

## Responsive, Accessibility, Loading, Empty, Error, And Permission Checks

- Responsive:
  - 390x844 手机竖屏产品卡片保持 `16 / 9`，自动排为 2 列。
  - 768x1024 平板竖屏产品卡片保持 `16 / 9`，自动排为 3 列。
  - 产品图片覆盖产品卡片宽高并保持长宽比。
  - 横屏既有产品卡片布局不变。
- Accessibility:
  - 卡片点击行为与现有 `aria-label` 保持不变。
- Loading:
  - 不新增加载分支。
- Empty:
  - 不新增空态或占位态。
- Error:
  - 不隐藏现有 runtime 错误。
- Permission:
  - Not changed.

## E2E Or Component Verification Path

- 打开 `/`
- 确认首页仍显示 `data-home-hero-image`
- 切换到第一个非首页展厅
- 在 390x844 和 768x1024 竖屏宽度下检查列数与卡片比例
- 检查首张产品卡片图片覆盖卡片宽高且 `object-fit` 为 `cover`
- 点击首张产品卡进入详情页

Verification

- Targeted Playwright ratio path passed for 390x844 and 768x1024 portrait viewports.
- Targeted Playwright image fill path passed: first product image covers the card content area and uses `object-fit: cover`.
- Unit regression passed: `src/medical-kiosk.test.js`.
- Browser regression passed: `tests/kiosk-gallery.spec.js` and `tests/kiosk-detail.spec.js`.
- Production build passed.
- Frontend feature evidence validation passed.
- Bug regression evidence validation passed.
- Test server deployment passed after building from a temporary clean worktree containing only the production CSS change.
- Current build deployment passed after adding the image cover behavior.
- Closeout cleanup preview passed with delete `<none>` and blocked `<none>`.
- Test server real path passed:
  - 390x844: 2 columns, first product card ratio `1.7778`, image `object-fit: cover`, image covers card content, detail opens.
  - 768x1024: 3 columns, first product card ratio `1.7779`, image `object-fit: cover`, image covers card content, detail opens.

Blockers

- None.
