# Feature

产品详情页讲解栏放到用户截图红框位置：返回按钮下方、产品图片卡片上方；产品详情顶部不再显示“点击播放语音讲解”这行闲置状态文字。

## Acceptance

- 产品详情页只渲染一个 `[data-voice-panel]`。
- `[data-voice-panel]` 位于 `[data-product-detail-id]` 内。
- `[data-voice-panel]` 紧跟 `.kiosk-detail__header` 之后，并在 `.kiosk-detail__hero` 图片卡片之前。
- 产品详情 idle 状态下不渲染 `[data-speaking-state]`，也不显示“点击播放语音讲解”或英文 `Press to play narration`。
- 讲解栏内的播放、语言、静音和展开收起控制继续可用。

## BDD

BDD: 产品详情讲解栏位于红框位置 -> Given 用户从展厅产品卡片进入产品详情页 / When 产品详情页渲染完成 / Then 讲解栏应紧跟返回按钮区域之后，并出现在产品图片卡片之前。

BDD: 产品详情顶部不显示闲置讲解提示文字 -> Given 产品详情页处于未播放状态 / When 页面渲染返回按钮和讲解栏 / Then 顶部不应显示“点击播放语音讲解”或英文闲置提示文字，讲解播放按钮仍在讲解栏中可操作。

## RED

RED: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "places the product narration panel between the back button and hero image"` -> FAIL，当前讲解栏仍在产品图片卡片之后，顶部仍存在产品详情闲置提示。

## GREEN

GREEN: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "places the product narration panel between the back button and hero image"` -> PASS。

## Verification

- `npm test -- --run src/medical-kiosk.test.js` -> PASS，30 tests passed。
- `npx playwright test tests/kiosk-detail.spec.js --grep "opens a kiosk product detail page in English" --reporter=line` -> PASS，1 test passed，viewport `459x720`。
- `npm run build` -> PASS。

## Blockers

暂无阻塞。
