# Bug Regression Evidence：Website 缺失产品布局使用默认值

## Bug Summary

Showroom Runtime 打开展厅时，旧数据中产品缺少布局会触发 `KIOSK_PRODUCT_LAYOUT_MISSING: product 1 layout is required.`，导致展厅数据加载失败。

## Expected Behavior

用户明确要求产品布局非必须；当布局完全缺失时使用默认值 `{ x: 0, y: 0, width: 1, height: 1 }`。部分字段缺失或非法布局仍失败。

## Reproduction

- RED: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "default product rectangle layout"` -> FAIL，aggregate/release document 缺失布局时抛出 `layoutX is required`，runtime config 缺失 `product.layout` 时产品卡片未渲染。

## Root Cause

- `src/showroom-api.js` 的 `mapProductLayout` 对 `layoutX/layoutY/layoutWidth/layoutHeight` 使用必填校验。
- `src/medical-kiosk.js` 的 `requireProductLayout` 对缺失 `product.layout` 直接抛出 `KIOSK_PRODUCT_LAYOUT_MISSING`。

## Regression Test

- `src/showroom-api.test.js` 覆盖 aggregate payload 完全缺失布局、release website-index 完全缺失布局、部分缺失仍失败。
- `src/medical-kiosk.test.js` 覆盖运行时 internal config 缺失 `product.layout` 时使用默认矩形渲染。

## RED

- RED: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "default product rectangle layout"` -> FAIL，expected reason：缺失布局仍被旧实现视为必填。

## GREEN

- GREEN: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "default product rectangle layout|partially missing"` -> PASS，4 tests passed。
- GREEN: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run` -> PASS，102 tests passed。
- GREEN: `pnpm build` -> PASS。

## Verification

- 缺失四个发布布局字段 -> 使用默认 `{ x: 0, y: 0, width: 1, height: 1 }`。
- 只缺部分发布布局字段 -> 继续 fail fast，错误为 `layout must be fully provided or fully omitted`。
- internal config 缺失 `product.layout` -> 渲染卡片 style 为 `left: 0%; top: 0%; width: 100%; height: 100%`。
- fallback 路径输出 `[showroom] Using default product layout ...` 日志。

## Risk

- 默认 full-canvas 矩形可能让多个旧产品重叠；这是用户明确批准的旧数据兼容路径。

## Blockers

- 无阻塞。
