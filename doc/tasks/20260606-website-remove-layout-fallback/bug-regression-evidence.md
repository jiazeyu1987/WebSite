# Bug Regression Evidence：Website 移除缺失布局默认网格

## Bug

Website 在发布包或内部运行态配置缺少产品布局时，会生成默认矩形、均分布局或二维网格，导致页面继续显示网格，掩盖当前 release 没有吃到编辑画布矩形数据的问题。

## Expected

展柜产品布局是发布链路必填契约。`website-config`、release `website-index` 或内部 `product.layout` 缺失布局时必须明确失败，显示 `SHOWROOM_PRODUCT_LAYOUT_MISSING` 或 `KIOSK_PRODUCT_LAYOUT_MISSING`，不得继续渲染默认网格。合法布局仍按 `left/top/width/height` 百分比渲染。

## Reproduction

- 只读检查 `http://127.0.0.1:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> current release `20260606T064824Z-be276b74dfa8-a1aa63e4eddd`。
- 读取该 release 的 `website-index` -> 8 个展厅、164 个产品，`productsWithCompleteLayout=0`，`productsMissingLayout=164`。
- RED 单测复现当前代码仍输出 `Using default product layout` 并生成默认布局。

## Root Cause

前端 fallback 由 `src/showroom-api.js` 和 `src/medical-kiosk.js` 共同引入：映射层在四个布局字段整体缺失时调用默认矩形/网格生成逻辑，渲染层在内部 `product.layout` 缺失时再次生成默认布局。先前三个兼容任务把缺失布局从发布契约错误变成了可见网格，掩盖旧 release 或错误发布源。

## Regression Test

- `src/showroom-api.test.js`：缺失 aggregate payload 布局、缺失 release `website-index` 布局、部分缺失布局均必须抛出 `SHOWROOM_PRODUCT_LAYOUT_MISSING`。
- `src/medical-kiosk.test.js`：内部 runtime config 缺少 `product.layout` 时进入错误态并显示 `KIOSK_PRODUCT_LAYOUT_MISSING`。
- 合法布局渲染测试继续覆盖产品卡片按发布矩形定位。

## RED:

`npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js -t "omits.*layout|partially missing|runtime config omits"` -> FAIL，10 个断言失败，预期原因是当前生产代码仍生成默认布局并输出 `Using default product layout`。

## GREEN:

- `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js -t "omits.*layout|partially missing|runtime config omits"` -> PASS，10 tests passed。
- `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js` -> PASS，108 tests passed。
- `npm run build` -> PASS。

## Verification

- 静态检索 `createDefaultProductLayout|warnDefaultProductLayout|Using default product layout` -> PASS，运行代码和测试中无匹配。
- Playwright 真实入口 `http://127.0.0.1:5173/` -> PASS，页面进入 `data-load-state="error"`，无 `[data-product-card]`，错误信息为 `SHOWROOM_PRODUCT_LAYOUT_MISSING: showrooms[0].products[0].layout requires layoutX, layoutY, layoutWidth, and layoutHeight.`。
- 手动发布后真实 Website 验证 -> PASS，当前 release `20260606T175241Z-cdf9733a057e-539cd94accf8` 的 `hall_03 / 外周介植入展柜` 共 27 个产品；Playwright 打开 `http://127.0.0.1:4173/`，按真实翻页路径进入目标展柜，`data-gallery-layout="canvas"`，`[data-product-card]` 为 27，后台画布-release mismatch 为 0，release-Website DOM mismatch 为 0。证据：`doc/tasks/20260606-website-remove-layout-fallback/artifacts/showroom-layout-verify/layout-publish-verify.json`；截图：`doc/tasks/20260606-website-remove-layout-fallback/artifacts/showroom-layout-verify/website-target-hall.png`。

## Blockers

- None after final verification.
- Historical blocker resolved: 旧 active release `20260606T064824Z-be276b74dfa8-a1aa63e4eddd` 和 `20260606T163443Z-be276b74dfa8-9968d48ea3c2` 缺少布局字段；已切换到包含布局发布能力的后端运行态，补齐测试租户发布前置并手动发布新 release `20260606T175241Z-cdf9733a057e-539cd94accf8`。
