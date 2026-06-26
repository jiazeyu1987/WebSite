# 前端交付证据：隐藏展厅 BU Layout 按钮

## Feature Goal

隐藏展厅标题栏右侧 `BU Layout` 按钮。

## Non Goals

- 不删除 BU 布局内部计算代码。
- 不调整展厅标题、左右切换、原始画布布局或产品卡片展示。

## Requirements And Acceptance

- AC1：进入展厅页后不显示 `BU Layout` / `BU重排` 按钮。
- AC2：展厅仍显示原始 canvas 布局。

## UI Entry Points And Owned Files

- Entry：Website kiosk 首页进入任一展厅。
- Route：`http://localhost:8083/`
- Owned files：`src/medical-kiosk.js`、`src/medical-kiosk.test.js`

## API Contracts And Data States

不变更 API；继续消费既有 showroom config。

## BDD

BDD: 展厅页不显示 BU Layout 按钮 -> Given 用户进入任一展厅 / When 标题栏渲染 / Then 右侧不显示 BU Layout/BU重排 按钮，并继续显示原始画布布局

## RED

RED: npm test -- --run src/medical-kiosk.test.js -t "does not show the BU layout button" -> FAIL, title strip still rendered `<button data-bu-layout-toggle>` with text `BU重排`.

## GREEN

GREEN: npm test -- --run src/medical-kiosk.test.js -t "BU layout button" -> PASS.

GREEN: npm test -- --run src/medical-kiosk.test.js -> PASS, 63 tests passed.

GREEN: npm run build -> PASS.

## Responsive Accessibility Loading Empty Error Permission Checks

- Responsive：本次移除标题栏按钮，不新增布局元素；原始 canvas gallery 继续渲染。
- Accessibility：按钮入口移除后不再暴露 `aria-label="BU重排"` / `aria-label="BU Layout"`。
- Loading/Empty/Error：未改动加载、空态、错误态。
- Permission：Website kiosk 无权限分支变更。

## Verification Path

- Component path：`src/medical-kiosk.test.js` 进入展厅后断言 `data-bu-layout-toggle` 不存在且 `data-gallery-layout="canvas"` 存在。
- Build path：`npm run build`。

## Blockers And Follow Up

当前无阻塞。
