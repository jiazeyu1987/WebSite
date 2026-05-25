# Bug Regression Evidence：缓存详情仍显示产品归属类型

## Bug Summary And Expected Behavior

- Bug：用户截图显示产品详细信息中仍出现“产品归属/类型：盈泰产品”。
- Expected：产品详情应显示 IntRuoyi 展厅产品管理列表同口径字段“持证人：瑛泰医疗”。

## Reproduction

- Command：`npm test -- --run src/showroom-api.test.js --testNamePattern "normalizes old product owner fields"`
- Path：安装 release 后，将 storage 中的 `product-detail-240` 覆写为旧口径 detail document，再离线启动 runtime，从已安装 release 组装 active config。

## Root Cause

- `mapInstalledReleaseDocumentsToShowroomConfig` 对已安装 detail document 的 `bilingualPublicFields` 直接透传；旧浏览器缓存中已经存在的 detail document 没有经过上一轮新增的 `mapReleaseDocumentPayload` 归一化。

## Regression Test

- Added：`src/showroom-api.test.js` 中 `normalizes old product owner fields from an already installed release document`。
- Updated：`tests/kiosk-detail.spec.js` 中新增中文产品详情 E2E，验证“持证人 / 瑛泰医疗”。

## RED

- `RED: npm test -- --run src/showroom-api.test.js --testNamePattern "normalizes old product owner fields" -> FAIL, expected reason: received Product Ownership / Type and Yingtai Product from cached detail document.`

## GREEN

- `GREEN: npm test -- --run src/showroom-api.test.js --testNamePattern "normalizes old product owner fields" -> PASS`
- `GREEN: npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js --testNamePattern "normalizes old product owner fields|loads product detail" -> PASS`
- `GREEN: npx playwright test tests/kiosk-detail.spec.js --reporter=line -> PASS`
- `GREEN: npm test -- --run -> PASS`
- `GREEN: npm run build -> PASS`
- `GREEN: bug regression evidence validator -> PASS`
- `GREEN: task closeout preview -> PASS`

## Verification

- Verified：已覆盖旧缓存 detail document、中文详情 E2E、英文详情 E2E、全量 Vitest 与生产构建。
- Verified：证据校验和任务收尾预览均通过。

## Risk And Regression Scope

- 影响范围：Website 产品详情字段展示、已安装 release 文档转 Website config 的路径。
- 不改变范围：后端发布合同、公司详情字段、产品音频/图片/导航。

## Blockers And Follow-Up Actions

- 当前无阻塞。
