# 任务：修复缓存详情仍显示产品归属类型

## 任务目标

- 修复用户截图反馈：产品详细信息仍显示“产品归属/类型：盈泰产品”。
- 即使浏览器本地已安装的 release detail document 仍是旧口径，产品详情页也必须显示 IntRuoyi 展厅产品管理列表同口径的“持证人：瑛泰医疗”。
- 不新增 fallback、不吞错、不改变 release/API 合同。

## 前序任务检查

- 最近同仓任务：`D:\ProjectPackage\Website\doc\tasks\20260525-product-detail-license-holder-field\task.md`
- 前序任务状态：`Completed`
- 结论：前序任务已完成，但用户截图证明还有缓存/已安装 release 路径未覆盖，需要新建缺陷回归任务。

## BDD 场景

- `BDD: 缓存详情旧字段显示为持证人 -> Given 已安装 release 的 product-detail 文档仍包含 product_owner_type、产品归属/类型、盈泰产品 / When 用户打开中文产品详情 / Then 页面显示“持证人：瑛泰医疗”`
- `BDD: 缓存详情不显示旧归属口径 -> Given 用户打开中文产品详情 / When 详情字段渲染 / Then 页面不得出现“产品归属/类型”或“盈泰产品”`

## 里程碑

1. [x] 定位截图路径与上一轮未覆盖的数据通路。
2. [x] 补 RED 回归测试，复现已安装旧 detail document 仍显示旧口径。
3. [x] 最小实现，在已安装 release 组装 Website config 时同步归一化产品详情字段。
4. [x] 运行定向测试、E2E 和构建验证。
5. [x] 更新证据、执行 closeout 预览并提交。

## 预期验证

- `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js --testNamePattern "installed release|loads product detail"`
- `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-detail.spec.js --reporter=line`
- `npm run build`
- `python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260525-product-detail-cached-license-holder/bug-regression-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-product-detail-cached-license-holder/frontend-feature-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-product-detail-cached-license-holder --mode preview`

## 当前状态

- 状态：Completed
- 已完成：
  - 已收到用户截图反馈并定位本次任务目标。
  - 已确认上一轮遗漏路径：已安装 release 组装运行配置时直接透传旧 detail document 字段。
  - 已补 RED：旧缓存 detail document 会继续输出“产品归属/类型 / 盈泰产品”。
  - 已在 `mapInstalledReleaseDocumentsToShowroomConfig` 中对已安装产品详情字段复用产品字段归一化。
  - 已补中文 Playwright 断言，确认中文详情显示“持证人 / 瑛泰医疗”且不显示旧口径。
  - 已完成定向测试、Playwright、全量 Vitest 与 build。

## Verification Evidence

- RED: `npm test -- --run src/showroom-api.test.js --testNamePattern "normalizes old product owner fields"` -> FAIL，收到旧字段 `产品归属/类型 / 盈泰产品`。
- GREEN: `npm test -- --run src/showroom-api.test.js --testNamePattern "normalizes old product owner fields"` -> PASS。
- GREEN: `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js --testNamePattern "normalizes old product owner fields|loads product detail"` -> PASS。
- GREEN: `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js tests/kiosk-detail.spec.js` -> PASS，Vitest 覆盖 38 条测试。
- GREEN: `npx playwright test tests/kiosk-detail.spec.js --reporter=line` -> PASS，2 条 E2E。
- GREEN: `npm test -- --run` -> PASS，6 个 test files、54 条测试。
- GREEN: `npm run build` -> PASS。
- GREEN: bug regression evidence validator -> PASS。
- GREEN: frontend feature evidence validator -> PASS。
- GREEN: task closeout preview -> PASS，delete `<none>`、blocked `<none>`。

## Cleanup Keep

- `doc/tasks/20260525-product-detail-cached-license-holder/bug-regression-evidence.md`
- `doc/tasks/20260525-product-detail-cached-license-holder/frontend-feature-evidence.md`
