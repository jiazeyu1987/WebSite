# 任务：产品详情讲解栏放到红框位置

## 任务目标

- 按用户截图，将产品详情页讲解栏放到返回按钮下方、产品图片卡片上方。
- 移除产品详情页顶部的“点击播放语音讲解”这行可见状态文字。
- 保持讲解栏的语言切换、静音、展开收起和播放按钮可用。

## 前置任务检查

- 最近同仓任务：`20260525-product-detail-voice-above-details`。
- 前置任务状态：Completed，最终验证通过，提交为 `19bef73`。
- 结论：前置任务已完成，本任务可在其基础上继续微调产品详情页内部顺序。

## 范围

- `src/medical-kiosk.js`
- `src/medical-kiosk.css`
- `src/medical-kiosk.test.js`
- `tests/kiosk-detail.spec.js`
- `doc/tasks/20260525-product-detail-voice-redbox-position/**`

## 非目标

- 不修改后端 API、IntRuoyi 数据、语音数据来源、音频状态机或语言存储。
- 不新增 fallback、兼容分支、mock 成功或静默降级。
- 不重设计公司详情页、产品列表页或展厅首页。

## BDD 场景

- BDD: 产品详情讲解栏位于红框位置 -> Given 用户从展厅产品卡片进入产品详情页 / When 产品详情页渲染完成 / Then 讲解栏应紧跟返回按钮区域之后，并出现在产品图片卡片之前。
- BDD: 产品详情顶部不显示闲置讲解提示文字 -> Given 产品详情页处于未播放状态 / When 页面渲染返回按钮和讲解栏 / Then 顶部不应显示“点击播放语音讲解”或英文闲置提示文字，讲解播放按钮仍在讲解栏中可操作。

## 里程碑

- [x] M1：确认前置任务完成，读取前端样式基线并建立任务记录。
- [x] M2：先补 RED 测试，锁定讲解栏在返回按钮与图片之间，且顶部闲置提示文字消失。
- [x] M3：最小调整产品详情 DOM 顺序和相关样式。
- [x] M4：运行定向单测、Playwright 真实路径、构建、证据校验和 closeout 预览。
- [x] M5：验证通过后整理本任务改动用于单独提交。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js --testNamePattern "places the product narration panel between the back button and hero image"`
- `npm test -- --run src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-detail.spec.js --grep "opens a kiosk product detail page in English" --reporter=line`
- `npm run build`
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-product-detail-voice-redbox-position/frontend-feature-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-product-detail-voice-redbox-position --mode preview`

## 当前状态

- 状态：completed
- 已完成：
  - 已确认前置任务完成。
  - 已读取 `D:\ProjectPackage\Int\IntPP\FRONTEND_STYLE.md`。
  - 已记录 BDD 场景和预期验证。
  - 已补充 RED 测试，确认当前讲解栏仍在图片之后且顶部保留闲置提示。
  - 已将产品详情讲解栏移动到返回按钮下方、图片卡片上方，并移除产品详情顶部闲置提示文字。
  - 已完成定向单测、完整 kiosk 单测、459px 窄屏 Playwright 真实路径验证和生产构建。
  - 已完成前端功能证据校验和 task closeout 预览，结果为 ready，无删除项、阻塞或警告。
- 阻塞与影响：
  - 暂无阻塞。

## 最终验证结果

- `npm test -- --run src/medical-kiosk.test.js --testNamePattern "places the product narration panel between the back button and hero image"`：PASS。
- `npm test -- --run src/medical-kiosk.test.js`：PASS，30 tests passed。
- `npx playwright test tests/kiosk-detail.spec.js --grep "opens a kiosk product detail page in English" --reporter=line`：PASS，1 test passed，viewport `459x720`。
- `npm run build`：PASS。
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-product-detail-voice-redbox-position/frontend-feature-evidence.md`：PASS。
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-product-detail-voice-redbox-position --mode preview`：PASS，status ready，delete `<none>`，blocked `<none>`，warnings `<none>`。

## Cleanup Keep

- `doc/tasks/20260525-product-detail-voice-redbox-position/frontend-feature-evidence.md`
