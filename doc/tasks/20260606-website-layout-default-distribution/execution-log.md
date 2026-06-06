# 执行日志：Website 缺失布局默认均分展柜空间

- CHECK: 上一 Website 任务状态 -> PASS，`doc/tasks/20260606-website-layout-missing-default/task.md` 当前状态为 `completed`。
- BDD: 多个旧产品缺失布局时均分空间 -> Given 同一展柜内两个产品完全缺失布局 / When Website 映射并渲染产品墙 / Then 两个产品分别占据左右 50% 空间，而不是任一产品占满全部空间。
- BDD: 单个旧产品缺失布局时仍占满空间 -> Given 展柜内只有一个产品且完全缺失布局 / When Website 渲染产品墙 / Then 该产品使用 full-canvas 默认矩形。
- BDD: 部分或非法布局仍失败 -> Given 产品只缺少部分布局字段或布局越界 / When Website 映射该产品 / Then 继续 fail fast，不用默认均分掩盖坏数据。
- RED: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "distributes default product rectangle layouts"` -> FAIL，expected reason：aggregate、release document、runtime config 三条路径都给多个缺失布局产品生成了 `width: 1`，导致产品互相覆盖。
- GREEN: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "distributes default product rectangle layouts|default product rectangle layout|partially missing"` -> PASS，7 tests passed。
- GREEN: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run` -> PASS，105 tests passed。
- GREEN: `pnpm build` -> PASS。
- GREEN: Playwright real browser check on `http://localhost:5173/` -> PASS，两个缺失 layout 产品 DOM style 分别为 `0%/0%/50%/100%` 与 `50%/0%/50%/100%`，截图 `output/playwright/showroom-layout-default-distribution.png`。
