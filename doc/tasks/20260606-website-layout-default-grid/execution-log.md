# 执行日志：Website 缺失布局默认二维网格

- CHECK: 上一 Website 任务状态 -> PASS，`doc/tasks/20260606-website-layout-default-distribution/task.md` 当前状态为 `completed`。
- BDD: 多个旧产品缺失布局时生成二维网格 -> Given 同一展柜内 6 个产品完全缺失布局 / When Website 映射并渲染产品墙 / Then 产品按 3 列 2 行网格分布，而不是全部横向一排。
- BDD: 两个旧产品缺失布局时仍左右分布 -> Given 同一展柜内 2 个产品完全缺失布局 / When Website 渲染产品墙 / Then 两个产品分别占据左右 50%。
- BDD: 部分或非法布局仍失败 -> Given 产品只缺少部分布局字段或布局越界 / When Website 映射该产品 / Then 继续 fail fast，不用默认网格掩盖坏数据。
- RED: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "wraps default product rectangle layouts"` -> FAIL，expected reason：6 个缺失 layout 产品仍全部横排，映射结果为 `width: 1/6, height: 1`，浏览器 style 为 `16.666667%/100%`。
- GREEN: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "wraps default product rectangle layouts|distributes default product rectangle layouts|default product rectangle layout|partially missing"` -> PASS，10 tests passed。
- GREEN: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run` -> PASS，108 tests passed。
- GREEN: `pnpm build` -> PASS。
- GREEN: Playwright real browser check on `http://localhost:5173/` -> PASS，6 个缺失 layout 产品 DOM style 为 3 列 2 行，截图 `output/playwright/showroom-layout-default-grid.png`。
