# 执行日志：隐藏展厅 BU Layout 按钮

BDD: 展厅页不显示 BU Layout 按钮 -> Given 用户进入任一展厅 / When 标题栏渲染 / Then 右侧不显示 BU Layout/BU重排 按钮，并继续显示原始画布布局

RED: npm test -- --run src/medical-kiosk.test.js -t "does not show the BU layout button" -> FAIL, expected reason: title strip still rendered `<button data-bu-layout-toggle>` with text `BU重排`.

GREEN: npm test -- --run src/medical-kiosk.test.js -t "BU layout button" -> PASS, 2 targeted tests passed.

GREEN: npm test -- --run src/medical-kiosk.test.js -> PASS, 63 tests passed.

GREEN: npm run build -> PASS
