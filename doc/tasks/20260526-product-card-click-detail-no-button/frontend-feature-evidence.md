# Feature

- Task ID: `20260526-product-card-click-detail-no-button`
- Feature: 去除产品卡片右上角独立按钮/图标，保留卡片本体点击进入详情。

## Acceptance

- 产品卡片内不再渲染右上角独立按钮、图标或 control 元素。
- 用户点击产品卡片本体仍进入对应产品详情。
- 产品卡片标题条、图片、数据加载、语言、声音、讲解和详情字段不变。
- 不使用 mock、fallback、兼容分支或静默降级替代真实路径验证。

## BDD

BDD: 产品卡片不再显示独立右上角按钮 -> Given 用户进入网站并切换到产品展柜 / When 产品卡片渲染 / Then 卡片内不渲染右上角独立按钮、图标或 control 元素。

BDD: 点击产品卡片本体进入详情 -> Given 用户在产品展柜看到产品卡片 / When 用户点击卡片本体任意非独立按钮区域 / Then 页面进入对应产品详情。

BDD: 移除按钮不改变产品卡片标题和数据 -> Given 产品卡片来自当前发布配置 / When 移除右上角入口 / Then 产品名称、标题条、图片和详情数据保持不变。

## RED

RED: `npm test -- --run src/medical-kiosk.test.js -t "without a separate"` -> FAIL, current product card still rendered `.kiosk-card__control-icon` with `data-button-control-icon="product-card"`.

## GREEN

GREEN: `npm test -- --run src/medical-kiosk.test.js -t "without a separate control button"` -> PASS.

GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS.

GREEN: `npm test -- --run` -> PASS.

GREEN: `npm run build` -> PASS.

## Verification

- Removed the product-card control icon markup from `createProductCardMarkup`.
- Removed the now-unused `.kiosk-card__control-icon` product-card positioning styles.
- Updated unit/integration assertions so product cards must not contain the separate `product-card` control icon while card click still opens detail.
- Real browser probe against `http://127.0.0.1:4173/` was attempted with no mock routes.

## Blockers

- Real browser verification is blocked because `http://127.0.0.1:4173/` currently renders `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: request failed with 500`, leaving `productCardCount` at `0`.
- Impact: cannot verify the live product-card click path until the real release endpoint is restored; no commit is made while this required verification remains blocked.
