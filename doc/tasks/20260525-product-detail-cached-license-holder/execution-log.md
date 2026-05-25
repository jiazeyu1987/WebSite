# 执行日志：修复缓存详情仍显示产品归属类型

## BDD

- `BDD: 缓存详情旧字段显示为持证人 -> Given 已安装 release 的 product-detail 文档仍包含 product_owner_type、产品归属/类型、盈泰产品 / When 用户打开中文产品详情 / Then 页面显示“持证人：瑛泰医疗”`
- `BDD: 缓存详情不显示旧归属口径 -> Given 用户打开中文产品详情 / When 详情字段渲染 / Then 页面不得出现“产品归属/类型”或“盈泰产品”`

## RED

- `RED: npm test -- --run src/showroom-api.test.js --testNamePattern "normalizes old product owner fields" -> FAIL, expected reason: 已安装旧 product-detail 文档进入运行配置时仍透传 product_owner_type 的旧 label/value，收到“产品归属/类型 / 盈泰产品”。`

## GREEN

- `GREEN: npm test -- --run src/showroom-api.test.js --testNamePattern "normalizes old product owner fields" -> PASS`
- `GREEN: npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js --testNamePattern "normalizes old product owner fields|loads product detail" -> PASS`
- `GREEN: npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js tests/kiosk-detail.spec.js -> PASS`
- `GREEN: npx playwright test tests/kiosk-detail.spec.js --reporter=line -> PASS`
- `GREEN: npm test -- --run -> PASS`
- `GREEN: npm run build -> PASS`
- `GREEN: python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260525-product-detail-cached-license-holder/bug-regression-evidence.md -> PASS`
- `GREEN: python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-product-detail-cached-license-holder/frontend-feature-evidence.md -> PASS`
- `GREEN: python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-product-detail-cached-license-holder --mode preview -> PASS`

## 回归与收尾

- Root cause：上一轮只在 aggregate/release document 下载映射时归一化了产品字段；已经安装在本地 storage 的旧 detail document 通过 `mapInstalledReleaseDocumentsToShowroomConfig` 重新组装运行配置时没有再次归一化。
- Fix：在已安装 release 组装产品运行配置时，对 `detail.bilingualPublicFields` 调用 `mapProductBilingualPublicField`，保持新安装与旧缓存同口径。
- E2E：新增中文产品详情断言，确认显示“持证人 / 瑛泰医疗”，且不显示“产品归属/类型 / 盈泰产品”。
- Closeout：预览无待删除文件、无阻塞。
