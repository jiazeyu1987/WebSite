# Execution Log

BDD: 间距回归测试不要求旧裁剪实现 -> Given 黄色边框修复已将产品 item 间距从卡片 `clip-path` 改为定位内缩, When 后端保存不可用时用户仍本地设置横向 / 纵向间距, Then 用例应验证间距本地生效且卡片 `clip-path=none`，避免重新要求会裁剪黄色边框的旧实现。

RED: `npx playwright test tests/kiosk-product-card-attachments.spec.js tests/kiosk-gallery.spec.js -g "product cards with attachments render a gold border|company detail product gaps stay local|company detail settings sliders update font sizes|company detail settings controls product card image scale"` -> FAIL, `company detail product gaps stay local when runtime settings backend is unavailable` 仍断言 `clip-path` 包含 `10px/16px`，但修复后的正确实现是 `clip-path=none` 并通过 `left/top` 内缩体现 32px / 20px 间距。

GREEN: test-contract-update -> PASS, `tests/kiosk-gallery.spec.js` 改为断言 `clipPath=none`、`left` 包含 `16`、`top` 包含 `10`，与当前间距实现和黄色边框修复一致。

GREEN: `npx playwright test tests/kiosk-product-card-attachments.spec.js tests/kiosk-gallery.spec.js -g "product cards with attachments render a gold border|company detail product gaps stay local|company detail settings sliders update font sizes|company detail settings controls product card image scale"` -> PASS, 4 passed。

GREEN: `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js` -> PASS, 129 tests passed。
