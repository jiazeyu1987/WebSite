# 任务：产品卡片图片左右铺满

## 任务目标

- 让根路径 `/` 的 `medical-kiosk` 非首页展厅产品卡片图片左右不留白。
- 保持图片主体居中，允许裁掉图片内部白边和边缘内容。
- 继续保持产品卡片比例、名称 label、点击进入产品详情行为不变。

## 前置任务检查

- 最近同仓任务：`20260525-company-detail-image-text-slider`。
- 当前状态：`in_progress`，且已有 `src/medical-kiosk.js`、`src/medical-kiosk.css`、`src/medical-kiosk.test.js`、`tests/kiosk-gallery.spec.js` 未提交改动。
- 处理方式：本任务只在产品卡片图片相关 CSS 和 Playwright 断言附近做增量修改，不改公司详情设置逻辑，不提交无关任务目录或文件。

## 范围

- `src/medical-kiosk.css`
- `tests/kiosk-gallery.spec.js`
- `doc/tasks/20260525-kiosk-product-card-horizontal-fill/**`

## 非目标

- 不修改 `/showroom` 独立页面。
- 不修改首页 hero、公司详情图、产品详情图、后端 API、release contract 或图片资产文件。
- 不新增 fallback、逐图配置、图片预处理或静默降级。

## BDD 场景

- BDD: 产品卡片图片左右铺满 -> Given 用户在 390x844 或 768x1024 竖屏进入非首页展厅 / When 产品卡片图片渲染 / Then 图片以居中放大方式覆盖卡片宽度，渲染宽度至少达到卡片内容宽度的 1.3 倍，左右不留明显空白。
- BDD: 产品卡片行为保持不变 -> Given 产品卡片图片已居中放大 / When 用户点击首张产品卡片 / Then 仍进入既有 `data-product-detail-id` 产品详情页。

## 里程碑

- [x] M1：建立任务记录，确认工作区边界和 BDD 场景。
- [x] M2：补 RED Playwright 断言，证明当前图片没有水平放大。
- [x] M3：最小 CSS 实现产品卡片图片统一 `1.35` 居中缩放。
- [x] M4：运行定向单测、E2E、构建和证据校验。
- [x] M5：执行 closeout 预览，验证通过后单独提交本任务改动。

## 预期验证

- `npx playwright test tests/kiosk-gallery.spec.js --grep=portrait --reporter=line`
- `npm test -- --run src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js --reporter=line`
- `npm run build`
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-kiosk-product-card-horizontal-fill/frontend-feature-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260525-kiosk-product-card-horizontal-fill/bug-regression-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-kiosk-product-card-horizontal-fill --mode preview`

## Cleanup Keep

- `doc/tasks/20260525-kiosk-product-card-horizontal-fill/frontend-feature-evidence.md`
- `doc/tasks/20260525-kiosk-product-card-horizontal-fill/bug-regression-evidence.md`

## 当前状态

- 状态：completed
- 已完成：
  - 已建立任务记录。
  - 已确认工作区已有公司详情 slider 相关未提交改动，本任务不接管。
  - 已记录 BDD 场景。
  - 已补充 RED Playwright 断言，确认当前图片宽度比例为 `1`，未水平放大。
  - 已通过 CSS 变量 `--kiosk-product-card-image-scale: 1.35` 和居中 transform 实现左右铺满。
  - 已完成本地单测、受影响 E2E 和构建验证。
  - 已完成 frontend feature evidence 与 bug regression evidence 校验。
  - 已完成 closeout 预览，结果为 delete `<none>`、blocked `<none>`、warnings `<none>`。
- 阻塞与影响：
  - 暂无阻塞。
