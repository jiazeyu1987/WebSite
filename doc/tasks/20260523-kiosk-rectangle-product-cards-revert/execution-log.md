# Execution Log: 20260523-kiosk-rectangle-product-cards-revert

BDD: 非首页产品卡片恢复长方形 -> Given 根路径首页显示 home hero / When 切到任一非首页展厅 / Then `data-product-card` 恢复为长方形卡片，首页 hero 不受影响，点击卡片仍可进入详情页

BDD: 手机竖屏恢复原 4 列方案 -> Given 390x844 竖屏 / When 进入非首页展厅 / Then gallery 恢复为 4 列长方形产品卡片，点击卡片后仍可进入详情页

INFO: 前序正方形任务 `20260523-kiosk-square-product-cards` 已被用户明确撤回；本任务用于恢复原长方形方案。

RED: `npm test -- --run src/medical-kiosk.test.js` -> FAIL, `data-product-card` 当前 `min-height` 仍为 `0`，未恢复到原长方形方案要求的 `132px`

RED: `npx playwright test tests/kiosk-gallery.spec.js --grep "gallery arrows switch showrooms and the card region scrolls internally|mobile non-home gallery restores four rectangular product cards and still opens detail"` -> FAIL, 桌面首张产品卡宽高差为 `0`，手机竖屏 gallery 仍为 `3` 列而非 `4` 列

GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS

GREEN: `npx playwright test tests/kiosk-gallery.spec.js --grep "gallery arrows switch showrooms and the card region scrolls internally|mobile non-home gallery restores four rectangular product cards and still opens detail"` -> PASS

GREEN: `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js` -> PASS

GREEN: `npm run build` -> PASS

INFO: Playwright 真实路径检查 `http://127.0.0.1:4174/` 当前返回 `loadState="ready"`，未进入错误屏，`runtimeStatus` 显示“正在校验资源”

INFO: 直接探测 `GET http://127.0.0.1:48081/showroom/release/current` 当前返回 `200 + {"releaseId":"20260523T135953Z-e03a7b68bf1a","schemaVersion":1,...}`
