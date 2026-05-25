# 任务：产品详情讲解栏上移

## 任务目标

- 在医疗展厅产品详情页中，将讲解栏放到产品详情栏上方。
- 产品详情页只保留一个讲解栏，不在右侧再渲染重复讲解侧栏。
- 保持现有语音播放、静音、语言切换和展开收起行为可用。

## 前置任务检查

- 最近同仓任务：`20260525-kiosk-language-toggle-text-badge`。
- 前置任务状态：Completed，提交为 `c5fda4f`。
- 结论：前置任务已完成，本任务可在现有产品详情布局上做最小结构调整。

## 范围

- `src/medical-kiosk.js`
- `src/medical-kiosk.css`
- `src/medical-kiosk.test.js`
- `tests/kiosk-detail.spec.js`
- `doc/tasks/20260525-product-detail-voice-above-details/**`

## 非目标

- 不修改后端 API、IntRuoyi 数据、语音数据来源、音频状态机或语言存储。
- 不新增 fallback、兼容分支、mock 成功或静默降级。
- 不重设计公司详情页、产品列表页或展厅首页。

## BDD 场景

- BDD: 产品详情讲解栏位于详情栏上方 -> Given 用户从展厅产品卡片进入产品详情页 / When 产品详情页渲染完成 / Then 讲解栏应作为产品详情页内容出现在产品详细信息栏之前，并且页面只渲染一个讲解栏。
- BDD: 产品详情讲解栏交互保持可用 -> Given 用户停留在产品详情页讲解栏 / When 用户切换语言、静音或展开收起讲解内容 / Then 讲解栏仍更新当前产品讲解内容，播放按钮和状态提示保持现有语义。

## 里程碑

- [x] M1：确认前置任务完成，读取前端样式基线并建立任务记录。
- [x] M2：先补 RED 测试，锁定产品详情讲解栏位于详情栏上方且不重复渲染。
- [x] M3：最小调整产品详情 DOM 与响应式样式。
- [x] M4：运行定向单测、Playwright 真实路径、构建、证据校验和 closeout 预览。
- [x] M5：验证通过后整理本任务改动用于单独提交。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js --testNamePattern "places the product narration panel above the product details panel"`
- `npm test -- --run src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-detail.spec.js --grep "opens a kiosk product detail page in English" --reporter=line`
- `npm run build`
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-product-detail-voice-above-details/frontend-feature-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-product-detail-voice-above-details --mode preview`

## 当前状态

- 状态：completed
- 已完成：
  - 已确认前置任务完成。
  - 已读取 `D:\ProjectPackage\Int\IntPP\FRONTEND_STYLE.md`。
  - 已记录 BDD 场景和预期验证。
  - 已补充 RED 测试，确认当前讲解栏仍在产品详情节点外。
  - 已将产品详情讲解栏嵌入产品详情内容流，并放在产品详细信息栏上方。
  - 已完成定向单测、完整 kiosk 单测、Playwright 真实路径验证、生产构建和前端功能证据校验。
  - 已完成 task closeout 预览，结果为 ready，无删除项、阻塞或警告。
- 阻塞与影响：
  - 暂无阻塞。

## 最终验证结果

- `npm test -- --run src/medical-kiosk.test.js --testNamePattern "places the product narration panel above the product details panel"`：PASS。
- `npm test -- --run src/medical-kiosk.test.js`：PASS，29 tests passed。
- `npx playwright test tests/kiosk-detail.spec.js --grep "opens a kiosk product detail page in English" --reporter=line`：PASS，1 test passed。
- `npm run build`：PASS。
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-product-detail-voice-above-details/frontend-feature-evidence.md`：PASS。
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-product-detail-voice-above-details --mode preview`：PASS，status ready，delete `<none>`，blocked `<none>`，warnings `<none>`。

## Cleanup Keep

- `doc/tasks/20260525-product-detail-voice-above-details/frontend-feature-evidence.md`
