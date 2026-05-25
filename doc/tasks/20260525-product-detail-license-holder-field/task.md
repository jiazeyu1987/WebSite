# 任务：产品详情显示持证人字段

## 任务目标

- 产品详细信息中不再显示“产品归属/类型”。
- 产品详细信息改为显示 IntRuoyi 展厅产品管理列表同口径的“持证人”字段和值。
- 保持现有单一 aggregate/release 数据合同，不新增 fallback、不用 mock 成功、不静默隐藏缺失字段。

## 前序任务检查

- 最近同仓任务：`D:\ProjectPackage\Website\doc\tasks\20260525-showroom-release-update-failure\task.md`
- 前序任务状态：`Completed`
- 结论：前序任务已完成，不阻塞本次产品详情字段调整。

## BDD 场景

- `BDD: 产品详情显示持证人 -> Given IntRuoyi aggregate/release 产品详情包含 product_owner_type / When 用户打开产品详情 / Then 页面显示“持证人”和对应持证人名称`
- `BDD: 产品详情不显示旧归属标签 -> Given 用户打开产品详情 / When 详情字段渲染 / Then 页面不得出现“产品归属/类型”`

## 里程碑

1. [x] 定位 Website 产品详情字段渲染和 IntRuoyi 管理列表“持证人”字段口径。
2. [x] 补 RED 测试，证明当前仍显示“产品归属/类型”。
3. [x] 最小实现将产品详情字段标签和值切到“持证人”口径。
4. [x] 运行定向测试与相关回归验证。
5. [x] 更新执行日志、前端证据，执行 closeout 预览并提交本次改动。

## 预期验证

- `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-detail.spec.js --reporter=line`
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-product-detail-license-holder-field/frontend-feature-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-product-detail-license-holder-field --mode preview`

## 当前状态

- 状态：Completed
- 已完成：
  - 已收到需求：产品详细信息不显示“产品归属/类型”，改显示 IntRuoyi 展厅产品管理列表“持证人”列的信息。
  - 已确认前序任务完成。
  - 已确认 IntRuoyi 展厅产品管理列表“持证人”列使用 `ownerTypeText`，当前显示为“瑛泰医疗”。
  - 已在 Website adapter 中将产品详情 `product_owner_type` 标准化为“持证人 / 瑛泰医疗”。
  - 已完成定向单测、相关单测、Playwright 和 build。
  - 已只读核对本机 IntRuoyi current release 的真实 `product-detail-1` 字段，确认原始旧口径可被 Website adapter 映射为新展示口径。
  - 已完成 frontend-feature evidence 校验和 closeout 预览。

## Verification Evidence

- RED: `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js --testNamePattern "maps company|installs the first release|loads product detail"` -> FAIL。
- GREEN: `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js --testNamePattern "maps company|installs the first release|loads product detail"` -> PASS。
- GREEN: `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js` -> PASS。
- GREEN: `npx playwright test tests/kiosk-detail.spec.js --reporter=line` -> PASS。
- GREEN: `npm run build` -> PASS。
- GREEN: live read-only probe -> PASS，current release `20260525T014421Z-e03a7b68bf1a` 的 `product-detail-1` 经 Website adapter 映射为 `持证人 / 瑛泰医疗`。
- GREEN: `npm test -- --run` -> PASS，6 个 test files、53 条测试全部通过。
- GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-product-detail-license-holder-field/frontend-feature-evidence.md` -> PASS。
- GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-product-detail-license-holder-field --mode preview` -> PASS，delete `<none>`、blocked `<none>`。

## Cleanup Keep

- `doc/tasks/20260525-product-detail-license-holder-field/frontend-feature-evidence.md`
