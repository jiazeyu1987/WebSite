# 执行日志

## BDD / TDD
- BDD: AWARD 使用发布布局 -> Given 企业荣誉 AWARD 带非默认 layout, When 进入展柜 canvas 视图, Then 卡片样式应使用发布坐标。

## 门禁
- GREEN: experience-preflight -> PASS, 已读取 PowerShell 与前端交付约束；本轮只修改 Website 前台渲染与测试。
## RED
- RED: npm test -- --run src/medical-kiosk.test.js -t "award.*canvas|awards with release" -> FAIL, 旧代码仍输出 `data-awards-wall`，没有 `[data-product-card][data-item-type="AWARD"]`。

## GREEN
- GREEN: npm test -- --run src/medical-kiosk.test.js -t "award.*canvas|awards with release" -> PASS, 2 passed。
- GREEN: npm test -- --run src/medical-kiosk.test.js -> PASS, 64 passed。
- GREEN: npm test -- --run src/showroom-api.test.js src/showroom-release-runtime.js src/showroom-release-fixture.js -> PASS, 51 passed。
- GREEN: npm run build -> PASS, 生成 `dist/assets/index-BLjB6rty.js`。

## 已完成实现
- `src/medical-kiosk.js` canvas 模式下不再把 `AWARD` 拆到独立荣誉墙，而是与 PRODUCT 一起通过 `createProductCardMarkup()` 使用发布 layout 坐标渲染。
- `src/medical-kiosk.test.js` 补充 AWARD canvas 坐标渲染和点击进入奖项详情的回归断言。