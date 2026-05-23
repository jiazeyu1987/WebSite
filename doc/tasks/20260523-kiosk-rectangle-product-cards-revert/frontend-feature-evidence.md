# Frontend Feature Evidence

## Feature Goal And Non-Goals

- Goal: 将根路径 `/` 的 `medical-kiosk` 非首页产品卡片恢复为原来的长方形方案，并恢复手机竖屏 4 列布局。
- Non-goals:
  - 不修改 `/showroom`
  - 不修改 `medical-kiosk.js` 路由、点击逻辑和数据流
  - 不修改首页 hero、公司详情、产品详情和后端契约

## Requirements And Acceptance IDs

- `AC-RECT-1`: 首页继续只显示 `data-home-company-entry-card` / `data-home-hero-image`，不受本次回退影响。
- `AC-RECT-2`: 切换到任一非首页展厅后，`data-product-card` 恢复为长方形卡片。
- `AC-RECT-3`: 手机竖屏 `390x844` 下，非首页 gallery 恢复为 4 列长方形卡片。
- `AC-RECT-4`: 非首页产品卡片点击后，仍可进入 `data-product-detail-id` 详情页。
- `AC-RECT-5`: 不修改 `/showroom` 路由、后端契约和首页 hero 布局。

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
  - Hall gallery state: 非首页展厅渲染长方形产品卡片。
  - Product detail state: 点击产品卡后仍进入既有详情页。

BDD:

- `BDD: 非首页产品卡片恢复长方形 -> Given 根路径首页显示 home hero / When 切到任一非首页展厅 / Then data-product-card 恢复为长方形卡片，首页 hero 不受影响，点击卡片仍可进入详情页`
- `BDD: 手机竖屏恢复原 4 列方案 -> Given 390x844 竖屏 / When 进入非首页展厅 / Then gallery 恢复为 4 列长方形产品卡片，点击卡片后仍可进入详情页`

RED:

- `npm test -- --run src/medical-kiosk.test.js` -> FAIL
- 失败证据：
  - `data-product-card` 当前 `min-height` 仍为 `0`，未恢复到原长方形方案要求的 `132px`
- `npx playwright test tests/kiosk-gallery.spec.js --grep "gallery arrows switch showrooms and the card region scrolls internally|mobile non-home gallery restores four rectangular product cards and still opens detail"` -> FAIL
- 失败证据：
  - 桌面首张产品卡宽高差为 `0`
  - 手机竖屏 gallery 仍为 `3` 列而非 `4` 列

GREEN:

- `npm test -- --run src/medical-kiosk.test.js` -> PASS
- `npx playwright test tests/kiosk-gallery.spec.js --grep "gallery arrows switch showrooms and the card region scrolls internally|mobile non-home gallery restores four rectangular product cards and still opens detail"` -> PASS

## Responsive, Accessibility, Loading, Empty, Error, And Permission Checks

- Responsive:
  - 桌面非首页展厅恢复原长方形卡片尺寸。
  - 手机竖屏 `<=760px` 恢复为 4 列长方形卡片。
- Accessibility:
  - 卡片点击行为与现有可聚焦/可点击区域保持不变。
- Loading:
  - 不新增加载分支。
- Empty:
  - 不新增空态或占位态。
- Error:
  - 不隐藏现有 runtime 错误；本次真实路径验证已进入 ready，未落到错误屏。
- Permission:
  - Not changed.

## E2E Or Component Verification Path

- 打开 `/`
- 确认首页仍显示 `data-home-hero-image`
- 切换到 `心内介入展厅`
- 检查产品卡片恢复为长方形
- 在手机竖屏宽度下确认 gallery 恢复为 4 列
- 点击首张产品卡进入详情页

Verification

- `npm test -- --run src/medical-kiosk.test.js` -> PASS
- `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js` -> PASS
- `npm run build` -> PASS
- 真实路径 `http://127.0.0.1:4174/` -> PASS，页面进入 `loadState="ready"`，未进入错误屏
- `GET http://127.0.0.1:48081/showroom/release/current` -> PASS，当前返回 `200` 和有效 release 元数据

Blockers

- None.
