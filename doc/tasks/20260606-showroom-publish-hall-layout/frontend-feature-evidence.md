# Frontend Feature Evidence：Website 按发布矩形布局渲染展柜产品

## Scope

- Website 展厅产品墙数据消费与渲染行为。

## Contract

- 每个展柜产品必须使用发布数据中的 `layoutX`、`layoutY`、`layoutWidth`、`layoutHeight`。
- 缺失或非法布局必须显示错误状态，不得回退平均网格。

## Evidence

- BDD: Website 按发布矩形显示产品 -> Given 发布包中展柜产品包含合法矩形布局 / When 用户打开展柜产品墙 / Then 产品卡片按发布矩形定位和缩放。
- BDD: Website 暴露非法布局 -> Given 发布包中任一展柜产品缺失或包含非法布局 / When Website 渲染该展柜 / Then 页面显示明确错误状态，不得使用默认平均网格。
- RED: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "rectangle layout"` -> FAIL，旧映射/渲染未消费布局。
- GREEN: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run` -> PASS，99 tests passed。
- GREEN: `pnpm build` -> PASS。
- GREEN: Playwright 浏览器验证 -> PASS，`data-gallery-layout="canvas"`，两个产品卡片按 `0/0/30/100` 与 `30/0/70/100` 百分比显示。

## Acceptance

- 产品布局字段缺失时，aggregate/release document 映射 fail fast。
- 产品墙渲染使用发布矩形，而不是 grid 平均排布。
- 错误状态进入现有错误页，不吞错。

## Verification

- `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run` -> PASS。
- `pnpm build` -> PASS。
- Playwright DOM/截图验证 -> PASS。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc\tasks\20260606-showroom-publish-hall-layout\frontend-feature-evidence.md` -> PASS。

## Blockers

- 无阻塞。未执行管理端真实点击发布；本次 Website 验证使用浏览器注入发布后 config 覆盖渲染行为。

## UI States

- Loading/error 仍使用现有状态页。
- 布局缺失或非法时抛出明确错误，进入错误页，不回退平均网格。
