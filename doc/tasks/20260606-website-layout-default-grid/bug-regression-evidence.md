# Bug Regression Evidence：Website 缺失布局默认二维网格

## Bug Summary

缺失产品布局 fallback 当前按产品数量水平均分；当一个展柜有很多旧产品都缺失布局时，所有产品被压成一整排窄条。

## Expected Behavior

布局完全缺失时仍使用默认值，但默认矩形必须按产品数量生成二维网格。2 个产品仍左右均分；6 个产品应为 3 列 2 行。部分缺失或非法布局仍失败。

## Reproduction

- RED: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "wraps default product rectangle layouts"` -> FAIL，6 个缺失 layout 产品仍全部横排，映射结果为 `width: 1/6, height: 1`，浏览器 style 为 `16.666667%/100%`。

## Root Cause

- 上一版缺失布局默认值只按产品数量水平拆分：`x = index / count`，`width = 1 / count`，`height = 1`。
- 当产品数量很多时，每个产品都变成一条窄竖条，全部挤在同一行。
- API 映射层和 Kiosk 渲染层都复用了该一维横向分配算法。

## Regression Test

- `src/showroom-api.test.js` 覆盖 aggregate payload 中 6 个缺失 layout 产品生成 3 列 2 行。
- `src/showroom-api.test.js` 覆盖 release website-index 中 6 个缺失 layout 产品生成 3 列 2 行。
- `src/medical-kiosk.test.js` 覆盖 runtime config 中 6 个缺失 `product.layout` 产品实际 DOM style 为 3 列 2 行。
- 既有 1 个产品 full-canvas、2 个产品左右均分、部分缺失 fail-fast 用例继续保留。

## RED

- RED: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "wraps default product rectangle layouts"` -> FAIL，expected reason：默认布局仍全横排。

## GREEN

- GREEN: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "wraps default product rectangle layouts|distributes default product rectangle layouts|default product rectangle layout|partially missing"` -> PASS，10 tests passed。
- GREEN: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run` -> PASS，108 tests passed。
- GREEN: `pnpm build` -> PASS。
- GREEN: Playwright real browser check on `http://localhost:5173/` -> PASS，6 个缺失 layout 产品 DOM style 为 3 列 2 行。

## Verification

- 6 个缺失布局产品 -> 默认布局为 3 列 2 行，关键点为 `0%/0%/33.3333%/50%`、`66.6667%/0%/33.3333%/50%`、`0%/50%/33.3333%/50%`、`66.6667%/50%/33.3333%/50%`。
- 2 个缺失布局产品 -> 仍左右均分。
- 1 个缺失布局产品 -> 仍 full-canvas。
- 部分缺失布局字段 -> 继续 fail fast。
- 真实浏览器截图证据：`output/playwright/showroom-layout-default-grid.png`。

## Risk

- 默认网格只能表达旧数据的临时展示，不等价于后台编辑器中的精确布局；新版发布包仍应携带真实布局。

## Blockers

- 无阻塞。
