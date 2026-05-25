# Feature

产品详情页讲解栏上移：讲解栏作为产品详情页内容流的一部分，位于产品详细信息栏上方；产品详情页不再保留右侧重复讲解侧栏。

## Acceptance

- 产品详情页只渲染一个 `[data-voice-panel]`。
- `[data-voice-panel]` 位于 `[data-product-detail-id]` 内。
- `[data-voice-panel]` 在 `[data-product-description-panel]` 之前渲染，并在真实浏览器布局中显示在详情栏上方。
- 产品讲解内容、语言切换、静音与播放按钮继续使用现有产品详情语义。

## BDD

BDD: 产品详情讲解栏位于详情栏上方 -> Given 用户从展厅产品卡片进入产品详情页 / When 产品详情页渲染完成 / Then 讲解栏应作为产品详情页内容出现在产品详细信息栏之前，并且页面只渲染一个讲解栏。

BDD: 产品详情讲解栏交互保持可用 -> Given 用户停留在产品详情页讲解栏 / When 用户切换语言、静音或展开收起讲解内容 / Then 讲解栏仍更新当前产品讲解内容，播放按钮和状态提示保持现有语义。

## RED

RED: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "places the product narration panel above the product details panel"` -> FAIL, 当前 `[data-voice-panel]` 不在 `[data-product-detail-id]` 内，讲解栏仍由右侧公共 voice region 渲染。

## GREEN

GREEN: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "places the product narration panel above the product details panel"` -> PASS。

## Verification

- `npm test -- --run src/medical-kiosk.test.js` -> PASS，29 tests passed。
- `npx playwright test tests/kiosk-detail.spec.js --grep "opens a kiosk product detail page in English" --reporter=line` -> PASS，1 test passed。
- `npm run build` -> PASS。

## Blockers

暂无阻塞。
