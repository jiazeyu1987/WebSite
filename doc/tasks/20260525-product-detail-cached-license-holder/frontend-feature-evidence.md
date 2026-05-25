# Frontend Feature Evidence：缓存详情持证人展示

## Feature Goal And Non-Goals

- Goal：产品详情在中文和英文展示中不再显示旧的产品归属口径，已安装旧 detail document 也显示为持证人。
- Non-goals：不改后端字段合同、不新增 mock 成功路径、不改变列表、导航、音频和图片行为。

## Requirements And Acceptance IDs

- A1：中文产品详情显示“持证人：瑛泰医疗”。
- A2：英文产品详情显示“License Holder：Yingtai Medical”。
- A3：产品详情不显示“产品归属/类型”“盈泰产品”“Product Ownership / Type”“Yingtai Product”。
- A4：已安装 release detail document 为旧口径时仍满足 A1-A3。

## UI Entry Points, Routes, Components, And Owned Files

- Route：`/`
- Components：`src/medical-kiosk.js` 产品详情
- Data/runtime：`src/showroom-api.js`、`src/showroom-release-runtime.js`
- Tests：`src/showroom-api.test.js`、`src/medical-kiosk.test.js`、`tests/kiosk-detail.spec.js`

## API Contracts And Data States

- 输入字段仍为 `product_owner_type`。
- 旧值可能为 `盈泰产品` / `Yingtai Product`。
- 前端展示必须归一化为列表同口径的持证人文案和值。

## BDD Scenarios

- `BDD: 缓存详情旧字段显示为持证人 -> Given 已安装 release 的 product-detail 文档仍包含 product_owner_type、产品归属/类型、盈泰产品 / When 用户打开中文产品详情 / Then 页面显示“持证人：瑛泰医疗”`
- `BDD: 缓存详情不显示旧归属口径 -> Given 用户打开中文产品详情 / When 详情字段渲染 / Then 页面不得出现“产品归属/类型”或“盈泰产品”`

## RED Command And Expected Failure

- `RED: npm test -- --run src/showroom-api.test.js --testNamePattern "normalizes old product owner fields" -> FAIL, expected reason: cached product detail still displayed Product Ownership / Type and Yingtai Product.`

## GREEN Command And Passing Result

- `GREEN: npm test -- --run src/showroom-api.test.js --testNamePattern "normalizes old product owner fields" -> PASS`
- `GREEN: npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js --testNamePattern "normalizes old product owner fields|loads product detail" -> PASS`
- `GREEN: npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js tests/kiosk-detail.spec.js -> PASS`
- `GREEN: npx playwright test tests/kiosk-detail.spec.js --reporter=line -> PASS`
- `GREEN: npm test -- --run -> PASS`
- `GREEN: npm run build -> PASS`
- `GREEN: frontend feature evidence validator -> PASS`
- `GREEN: task closeout preview -> PASS`

## Responsive, Accessibility, Loading, Empty, Error, And Permission Checks

- Responsive：产品详情现有布局不改。
- Accessibility：字段文本展示不改控件语义。
- Loading：不改加载态。
- Empty：不改空字段行为。
- Error：继续 fail fast，不吞错。
- Permission：无新增权限逻辑。

## E2E Or Component Verification Path

- 打开 `/`，切到产品展厅，进入产品详情，验证详情字段。

## Blockers And Follow-Up Skills

- 当前无阻塞。
