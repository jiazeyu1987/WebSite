# 执行日志：Website 缺失产品布局使用默认值

- CHECK: 上一 Website 任务状态 -> PASS，`doc/tasks/20260606-showroom-publish-hall-layout/task.md` 当前状态为 `completed`。
- BDD: 旧展厅数据缺失布局时可加载 -> Given 产品发布数据完全没有 `layoutX/layoutY/layoutWidth/layoutHeight` / When Website 映射并渲染展厅 / Then 产品使用默认 full-canvas 矩形且页面不显示 `KIOSK_PRODUCT_LAYOUT_MISSING`。
- BDD: 部分或非法布局仍失败 -> Given 产品发布数据只缺少部分布局字段或布局越界 / When Website 映射该产品 / Then 显示明确错误，不使用默认值掩盖坏数据。
- BDD: 缓存配置缺失 layout 时可渲染 -> Given 运行时缓存中的产品没有 `product.layout` / When 展柜产品墙渲染 / Then 产品使用默认 full-canvas 矩形并记录兼容 fallback 日志。
- RED: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "default product rectangle layout"` -> FAIL，expected reason：aggregate/release document 缺失布局时抛出 `layoutX is required`，runtime config 缺失 `product.layout` 时产品卡片未渲染。
- GREEN: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "default product rectangle layout|partially missing"` -> PASS，4 tests passed，fallback 日志输出到 stderr。
- GREEN: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run` -> PASS，102 tests passed。
- GREEN: `pnpm build` -> PASS。
- GREEN: `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc\tasks\20260606-website-layout-missing-default\bug-regression-evidence.md` -> PASS。
- GREEN: `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260606-website-layout-missing-default --mode preview` -> PASS，delete/blocked/warnings 均为 `<none>`。
