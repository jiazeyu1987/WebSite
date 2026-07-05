# 前端功能证据

## Feature Goal
- 修复 Website 前台企业荣誉 `AWARD` 项发布后不使用 `website-index` 布局坐标的问题。
- 让企业荣誉展柜 1/2 的奖项卡片在 canvas 模式下与产品卡片一样消费 `layout.x/y/width/height`。

## Non-goals
- 不改变后端 release API、manifest、`website-index` 字段契约。
- 不新增 fallback、不自动猜测布局、不改正式服业务数据。

## Requirements and Acceptance IDs
- AC-1: AWARD 在 canvas 展柜中必须渲染为带 `data-product-layout="canvas-rect"` 的坐标卡片。
- AC-2: AWARD 点击后仍进入奖项详情，并保留奖项语音、颁发单位、日期字段。
- AC-3: release 映射层继续 fail fast 校验完整 layout 字段。

## UI Entry Points and Owned Files
- Route: Website kiosk gallery / 展柜页面。
- Component files: `src/medical-kiosk.js`。
- Tests: `src/medical-kiosk.test.js`。
- Task docs: `doc/tasks/20260705-honor-award-layout-rendering/`。

## API Contracts and Data States
- Source data remains mapped release config from `website-index`。
- AWARD entries keep `itemType: "AWARD"` and existing detail/audio fields。
- No API contract change.

## BDD Scenarios
- BDD: AWARD 使用发布布局 -> Given 企业荣誉 AWARD 带非默认 layout, When 进入展柜 canvas 视图, Then 卡片样式应使用发布坐标。
- BDD: AWARD 详情仍可打开 -> Given AWARD 已按 canvas 坐标渲染, When 点击奖项卡片, Then 进入奖项详情并可播放英文语音。

## RED Command and Expected Failure
- RED: `npm test -- --run src/medical-kiosk.test.js -t "award.*canvas|awards with release"` -> FAIL, 旧代码仍渲染 `data-awards-wall`，找不到 `[data-product-card][data-item-type="AWARD"]`。

## GREEN Command and Passing Result
- GREEN: `npm test -- --run src/medical-kiosk.test.js -t "award.*canvas|awards with release"` -> PASS, 2 passed。
- GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS, 64 passed。
- GREEN: `npm test -- --run src/showroom-api.test.js src/showroom-release-runtime.js src/showroom-release-fixture.js` -> PASS, 51 passed。
- GREEN: `npm run build` -> PASS, built `dist/assets/index-BLjB6rty.js`。

## Responsive, Accessibility, Loading, Empty, Error, Permission Checks
- Responsive: 本轮未改断点 CSS；canvas 坐标卡片复用既有 `.kiosk-card` 响应式规则。
- Accessibility: AWARD 继续使用 `aria-label` 与现有产品卡片点击入口。
- Loading: 未改 release runtime loading 状态。
- Empty: 没有 AWARD 时 canvas 产品列表按既有逻辑渲染。
- Error: 缺少 layout 仍由既有 `KIOSK_PRODUCT_LAYOUT_MISSING` fail fast。
- Permission: Website 前台公共展示，无新增权限路径。

## E2E or Component Verification Path
- Component-level Vitest 覆盖 AWARD canvas 渲染、详情打开和语音播放。
- 本地 production build 已通过。

## Blockers and Follow-up Skills
- 无阻塞。
- 正式服部署后需只读核对 8083 静态资源 hash 与页面可访问状态。
## Production Readback
- GREEN: 正式服 8083 静态资源回读 -> PASS, index 引用 `/assets/index-BLjB6rty.js`。
- GREEN: 正式服企业荣誉展柜页面级核验 -> PASS, 企业荣誉展柜1/2 均渲染 23 个 AWARD canvas 卡片，不再渲染 `data-awards-wall`。
- GREEN: 正式服 AWARD layout 样式核验 -> PASS, 抽样 AWARD 卡片均包含 `data-product-layout="canvas-rect"` 与发布坐标样式。