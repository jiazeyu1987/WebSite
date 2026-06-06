# 复验报告：Website 按发布矩形布局渲染展柜产品

## Objective

复验 Website 必须从发布数据读取每个展柜产品的 `layoutX/layoutY/layoutWidth/layoutHeight`，并按矩形区域渲染；缺失或非法布局必须暴露错误，不得回退平均网格。

## Requirement Checklist

- PASS：aggregate payload 与 release document/install 两条路径均映射发布布局为 `product.layout`。
- PASS：缺失、非数字、越界、宽高非正布局会 fail fast，不静默降级。
- PASS：产品墙使用 `data-gallery-layout="canvas"` 与每个卡片的 `left/top/width/height` 百分比样式渲染。
- PASS：真实浏览器验证中，产品 101 渲染为 `0%/0%/30%/100%`，产品 102 渲染为 `30%/0%/70%/100%`。

## Commands

- `git show --stat --oneline --decorate -1` -> PASS，确认 HEAD 为 `8804bdc 任务: Website按矩形布局渲染展柜`。
- `pnpm vitest src/showroom-api.test.js src/medical-kiosk.test.js --run` -> PASS，99 tests passed。
- `pnpm build` -> PASS。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc\tasks\20260606-showroom-publish-hall-layout\frontend-feature-evidence.md` -> PASS。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260606-showroom-publish-hall-layout --mode preview` -> PASS，delete/blocked/warnings 均为 `<none>`。
- Playwright real browser check on `http://localhost:5173/` -> PASS，截图：`output/playwright/showroom-layout-canvas-reverify.png`。

## Result

PASS。Website 布局消费、错误暴露和真实浏览器矩形渲染均满足任务目标。

## Blockers

无阻塞。`http://127.0.0.1:5173/` 首次访问被拒绝，因为 Vite 本次监听 `localhost/::1`；改用实际暴露的 `http://localhost:5173/` 后同一 Playwright 断言通过。
