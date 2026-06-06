# Bug Regression Evidence：Website 缺失布局默认均分展柜空间

## Bug Summary

缺失产品布局 fallback 使用 `{ x: 0, y: 0, width: 1, height: 1 }`，同一展柜多个旧产品都会占满整个产品墙，导致 Website 看起来只有一个产品占据全部空间。

## Expected Behavior

布局完全缺失时仍使用默认值，但默认矩形必须按同一展柜内产品数量和顺序水平均分。部分缺失或非法布局仍失败。

## Reproduction

- RED: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "distributes default product rectangle layouts"` -> FAIL，aggregate、release document、runtime config 三条路径都给多个缺失布局产品生成了 `width: 1`。

## Root Cause

- 缺失布局默认值固定为 `{ x: 0, y: 0, width: 1, height: 1 }`。
- API 映射层和 Kiosk 渲染层都没有把同一展柜内的产品数量传入 fallback 计算。
- 多个旧产品缺失布局时，每个产品都得到 full-canvas 默认矩形，视觉上互相覆盖。

## Regression Test

- `src/showroom-api.test.js` 覆盖 aggregate payload 多产品缺失布局默认均分。
- `src/showroom-api.test.js` 覆盖 release website-index 多产品缺失布局默认均分。
- `src/medical-kiosk.test.js` 覆盖 runtime config 多产品缺失 `product.layout` 时卡片 DOM style 为 `0%/0%/50%/100%` 与 `50%/0%/50%/100%`。

## RED

- RED: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "distributes default product rectangle layouts"` -> FAIL，expected reason：多个缺失布局产品仍使用 full-canvas fallback。

## GREEN

- GREEN: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "distributes default product rectangle layouts|default product rectangle layout|partially missing"` -> PASS，7 tests passed。
- GREEN: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run` -> PASS，105 tests passed。
- GREEN: `pnpm build` -> PASS。
- GREEN: Playwright real browser check on `http://localhost:5173/` -> PASS，两个缺失 layout 产品 DOM style 分别为 `0%/0%/50%/100%` 与 `50%/0%/50%/100%`。

## Verification

- 两个缺失布局产品 -> 默认布局分别为 `{ x: 0, y: 0, width: 0.5, height: 1 }` 与 `{ x: 0.5, y: 0, width: 0.5, height: 1 }`。
- 单个缺失布局产品 -> 默认布局仍为 `{ x: 0, y: 0, width: 1, height: 1 }`。
- 部分缺失布局字段 -> 继续 fail fast，错误为 `layout must be fully provided or fully omitted`。
- 真实浏览器截图证据：`output/playwright/showroom-layout-default-distribution.png`。

## Risk

- 默认均分只能表达旧数据的临时展示，不等价于后台编辑器中的精确布局；新版发布包仍应携带真实布局。

## Blockers

- 无阻塞。
