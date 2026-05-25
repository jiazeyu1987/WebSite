# 执行日志：产品详情显示持证人字段

INFO: 已采用 `frontend-feature-delivery` 工作流。
INFO: 已确认上一同仓任务 `20260525-showroom-release-update-failure` 状态为 `Completed`。
INFO: IntRuoyi 字段口径初步确认：后端 `product_owner_type` 当前基础字段标签为“产品归属/类型”，展厅产品管理列表以“持证人”列展示同字段业务含义。

BDD: 产品详情显示持证人 -> Given IntRuoyi aggregate/release 产品详情包含 product_owner_type, When 用户打开产品详情, Then 页面显示“持证人”和对应持证人名称
BDD: 产品详情不显示旧归属标签 -> Given 用户打开产品详情, When 详情字段渲染, Then 页面不得出现“产品归属/类型”

RED: `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js --testNamePattern "maps company|installs the first release|loads product detail"` -> FAIL, expected reason: aggregate and release mappings still returned `产品归属/类型 / 盈泰产品` and `Product Ownership / Type / Yingtai Product`.
GREEN: `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js --testNamePattern "maps company|installs the first release|loads product detail"` -> PASS
GREEN: `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js` -> PASS
GREEN: `npx playwright test tests/kiosk-detail.spec.js --reporter=line` -> PASS
GREEN: `npm run build` -> PASS
GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-product-detail-license-holder-field/frontend-feature-evidence.md` -> PASS
GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-product-detail-license-holder-field --mode preview` -> PASS，delete `<none>`、blocked `<none>`。

INFO: 最小实现：在 `src/showroom-api.js` 的产品字段映射中仅针对 `product_owner_type` 重写显示标签和值，company 字段与其他产品字段不变。
INFO: live read-only probe -> current release `20260525T014421Z-e03a7b68bf1a` 的 `product-detail-1` 原始字段为 `产品归属/类型 / 盈泰产品`，经 Website adapter 映射为 `持证人 / 瑛泰医疗`。
GREEN: `npm test -- --run` -> PASS，6 个 test files、53 条测试全部通过。
