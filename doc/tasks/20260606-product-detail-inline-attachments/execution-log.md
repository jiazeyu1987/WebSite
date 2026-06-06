# 产品详情附件内联展示执行日志

## BDD

- BDD: 有附件产品在标题下方显示附件资料 -> Given 产品详情存在图片、视频和文本附件 / When 用户打开该产品详情 / Then 附件资料显示在产品标题与产品标签下方的同一产品摘要区域，且仍可点击打开附件。
- BDD: 无附件产品不显示附件资料 -> Given 产品详情附件列表为空 / When 用户打开该产品详情 / Then 页面不渲染附件资料区域，也不显示“当前产品未发布附件资料”空状态。

## TDD

- RED: `npm test -- --run src/medical-kiosk.test.js` -> FAIL, 新增 2 个用例分别失败于 `summaryContent?.contains(attachmentsSection)` 为 `undefined`，以及无附件产品仍渲染 `data-product-attachments-section` 空卡片。
- GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS, 56 tests passed。
- GREEN: `npx playwright test tests/kiosk-detail.spec.js` -> PASS, 3 tests passed。
- GREEN: `npm run build` -> PASS。

## 变更记录

- 任务启动：上一任务 `20260606-optional-showroom-audio` 已 completed；本任务只处理产品详情附件展示位置与空列表隐藏。
- 实现完成：附件资料移入 `data-product-summary-content`，空附件列表返回空字符串，不再显示独立附件卡片或空状态。
