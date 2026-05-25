# Frontend Feature Evidence

## Feature Goal And Non-Goals

- Goal: 让根路径 `/` 的 `medical-kiosk` 非首页展厅产品卡片图片通过居中放大实现左右铺满，裁掉图片内部白边，优先显示中间主体。
- Non-goals: 不修改 `/showroom`、首页 hero、公司详情图、产品详情图、API contract、图片资产或逐图配置。

## Requirements And Acceptance IDs

- `AC-HF-1`: 390x844 竖屏非首页展厅首张产品卡片图片渲染宽度至少为卡片内容宽度的 `1.3x`。
- `AC-HF-2`: 768x1024 竖屏非首页展厅首张产品卡片图片渲染宽度至少为卡片内容宽度的 `1.3x`。
- `AC-HF-3`: 产品图片仍使用 `object-fit: cover`，并以中点为 transform origin。
- `AC-HF-4`: 点击首张产品卡片仍进入 `data-product-detail-id` 产品详情页。

## UI Entry Points, Routes, Components, And Owned Files

- Route: `/`
- Runtime component: `src/medical-kiosk.js`
- Styles: `src/medical-kiosk.css`
- Browser test: `tests/kiosk-gallery.spec.js`

## API Contracts And Data States

- API contracts: None changed.
- Data states: 只影响非首页展厅产品卡片图片的展示比例；数据加载、错误、空态、语言和详情状态不变。

BDD:

- `BDD: 产品卡片图片左右铺满 -> Given 用户在 390x844 或 768x1024 竖屏进入非首页展厅 / When 产品卡片图片渲染 / Then 图片以居中放大方式覆盖卡片宽度，渲染宽度至少达到卡片内容宽度的 1.3 倍，左右不留明显空白`
- `BDD: 产品卡片行为保持不变 -> Given 产品卡片图片已居中放大 / When 用户点击首张产品卡片 / Then 仍进入既有 data-product-detail-id 产品详情页`

RED:

- `npx playwright test tests/kiosk-gallery.spec.js --grep=portrait --reporter=line` -> FAIL
- 失败证据：首张产品卡图片 `imageScaleRatio` 为 `1`，未达到 `1.3` 的水平放大要求。

GREEN:

- `npx playwright test tests/kiosk-gallery.spec.js --grep=portrait --reporter=line` -> PASS
- `npm test -- --run src/medical-kiosk.test.js` -> PASS
- `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js --reporter=line` -> PASS
- `npm run build` -> PASS

## Responsive, Accessibility, Loading, Empty, Error, And Permission Checks

- Responsive: 390x844 和 768x1024 竖屏产品卡片图片水平放大并居中裁切。
- Accessibility: 卡片 `aria-label`、点击目标和详情入口不变。
- Loading, empty, error, permission: Not changed.

## E2E Or Component Verification Path

- 打开 `/`
- 切换到第一个非首页展厅
- 检查首张产品卡片图片渲染宽度、`object-fit`、`transform-origin`
- 点击首张产品卡进入详情

Verification

- Targeted Playwright passed for 390x844 and 768x1024 portrait viewports.
- The first product image keeps `object-fit: cover`, has a non-empty transform, and renders at least `1.3x` wider than the card content width.
- Unit tests, affected browser tests, and production build passed.

Blockers

- None.
