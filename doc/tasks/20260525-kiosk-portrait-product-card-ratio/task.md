# 任务：竖屏产品卡片保持横屏比例

## 任务目标

- 让根路径 `/` 的 `medical-kiosk` 非首页展厅产品卡片在竖屏下保持与横屏一致的卡片长宽比。
- 将横屏实测约 `1.76:1` 的卡片比例标准化为 `16 / 9`。
- 竖屏使用自动列数，避免固定 4 列导致卡片高度不能按比例缩放。
- 产品卡片加载图片时，图片铺满卡片视觉区域，保持图片长宽比，允许裁切，不拉伸变形。

## 非目标

- 不修改首页 hero。
- 不修改公司详情、产品详情、路由、数据流或 API contract。
- 不修改 `/showroom` 独立页面行为。
- 不新增 fallback、mock 成功路径或静默降级。

## 前置任务检查

- 最近已完成任务：`20260525-http-release-runtime-storage`。
- 上一任务状态：Completed。
- 影响：上一任务已完成，本任务可独立调整 kiosk 竖屏产品卡片布局。

## 工作区边界

- 本任务允许修改：
  - `src/medical-kiosk.css`
  - `src/medical-kiosk.test.js`
  - `tests/kiosk-gallery.spec.js`
  - `doc/tasks/20260525-kiosk-portrait-product-card-ratio/**`
- 当前工作区已有与本任务无关的改动或未跟踪目录，本任务不修改、不提交：
  - `index.html`
  - `src/main-entry.test.js`
  - `.playwright-cli/`
  - `doc/tasks/20260524-mobile-touch-product-scroll-check/`
  - `doc/tasks/20260524-product-page-vertical-scroll-check/`
  - `doc/tasks/20260525-browser-title-yingtai-showroom/`

## BDD 场景

- BDD: 手机竖屏产品卡片保持横屏比例 -> Given 390x844 竖屏打开根路径并进入非首页展厅, When 产品 gallery 渲染, Then 产品卡片自动减少为 2 列且首张卡片宽高比接近 `16 / 9`。
- BDD: 平板竖屏产品卡片保持横屏比例 -> Given 768x1024 竖屏打开根路径并进入非首页展厅, When 产品 gallery 渲染, Then 产品卡片自动排为 3 列且首张卡片宽高比接近 `16 / 9`。
- BDD: 产品卡片图片铺满卡片 -> Given 竖屏非首页展厅已显示产品卡片, When 产品图片加载到卡片内, Then 图片覆盖卡片宽高且 computed `object-fit` 为 `cover`。
- BDD: 产品卡片行为保持不变 -> Given 竖屏非首页展厅已显示产品卡片, When 点击首张产品卡片, Then 仍进入既有 `data-product-detail-id` 产品详情页。

## 里程碑

- [x] M1：建立任务记录，确认上一任务完成并记录 BDD 场景。
- [x] M2：先更新 Playwright 竖屏比例测试并完成 RED。
- [x] M3：最小修改 CSS，让全部竖屏产品卡片按 `16 / 9` 自动缩放并自动减少列数。
- [x] M4：补充图片铺满 RED 断言并最小修改 CSS。
- [x] M5：完成定向单测、E2E、构建和证据校验。
- [x] M6：执行 closeout 预览，若验证全部通过则单独提交本任务改动。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-gallery.spec.js --grep=portrait --reporter=line`
- `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js`
- `npm run build`
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-kiosk-portrait-product-card-ratio/frontend-feature-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260525-kiosk-portrait-product-card-ratio/bug-regression-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-kiosk-portrait-product-card-ratio --mode preview`
- 本地验证通过后，发布到测试服并用 Playwright 检查 `http://172.30.30.58:8083/` 竖屏产品卡片比例。

## Cleanup Keep

- `doc/tasks/20260525-kiosk-portrait-product-card-ratio/frontend-feature-evidence.md`
- `doc/tasks/20260525-kiosk-portrait-product-card-ratio/bug-regression-evidence.md`

## 当前状态

- 状态：completed
- 已完成：
  - 已建立任务记录。
  - 已确认上一任务完成。
  - 已记录 BDD 场景。
  - 已完成 RED：当前竖屏仍固定 4 列，未按自动列数与 `16 / 9` 比例渲染。
  - 已完成 CSS 最小实现：竖屏产品卡片使用 `16 / 9`，390x844 为 2 列，768x1024 为 3 列。
  - 已完成本地单测、E2E 回归与生产构建。
  - 已完成前端证据校验。
  - 已通过临时干净 worktree 构建并发布测试服 Website dist。
  - 已通过测试服真实路径 Playwright 竖屏比例检查。
  - 已补充图片铺满卡片的 BDD 场景和 Playwright RED 断言。
  - 已完成图片铺满 CSS 最小实现：产品图片覆盖卡片内容区并使用 `object-fit: cover`。
  - 已完成 bug regression evidence 校验。
  - 已重新发布包含图片 cover 行为的当前构建到测试服，并通过真实路径验证。
  - 已完成 closeout 预览，结果为 delete `<none>`、blocked `<none>`、warnings `<none>`。
- 阻塞与影响：
  - 暂无阻塞。

## 最终验证

- PASS: `npx playwright test tests/kiosk-gallery.spec.js --grep=portrait --reporter=line`
- PASS: `npm test -- --run src/medical-kiosk.test.js`
- PASS: `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js --reporter=line`
- PASS: `npm run build`
- PASS: `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-kiosk-portrait-product-card-ratio/frontend-feature-evidence.md`
- PASS: `python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260525-kiosk-portrait-product-card-ratio/bug-regression-evidence.md`
- PASS: 测试服 Website dist 发布、Website 容器重启和 HTTP 健康检查。
- PASS: 测试服 Playwright `http://172.30.30.58:8083/`，390x844 为 2 列且比例 `1.7778`，768x1024 为 3 列且比例 `1.7779`，图片 `object-fit: cover` 并覆盖卡片内容区，产品详情可打开。
- GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-kiosk-portrait-product-card-ratio --mode preview` -> PASS，delete `<none>`、blocked `<none>`。
