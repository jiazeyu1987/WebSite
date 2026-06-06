# 执行日志：Website 按发布矩形布局渲染展柜产品

- CHECK: 上一 Website 任务状态 -> PASS，`doc/tasks/20260606-apk-shell-investigation/task.md` 当前状态为 `completed`。
- BDD: Website 按发布矩形显示产品 -> Given 发布包中展柜产品包含合法矩形布局 / When 用户打开展柜产品墙 / Then 产品卡片按发布矩形定位和缩放。
- BDD: Website 暴露非法布局 -> Given 发布包中任一展柜产品缺失或包含非法布局 / When Website 渲染该展柜 / Then 页面显示明确错误状态，不得使用默认平均网格。
- RED: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "rectangle layout"` -> FAIL，expected reason：映射层未输出 `product.layout`，缺失布局未 fail fast。
- GREEN: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run -t "rectangle"` -> PASS，4 tests passed。
- GREEN: `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run` -> PASS，99 tests passed。
- GREEN: `pnpm build` -> PASS。
- GREEN: Playwright `run-code --filename output/playwright/verify-kiosk-layout.js` -> PASS，产品 101 DOM style 为 `0%/0%/30%/100%`，产品 102 为 `30%/0%/70%/100%`。
- GREEN: Playwright `screenshot --filename output/playwright/showroom-layout-canvas.png --full-page` -> PASS，截图显示左右两个矩形区域。
- GREEN: `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc\tasks\20260606-showroom-publish-hall-layout\frontend-feature-evidence.md` -> PASS。
