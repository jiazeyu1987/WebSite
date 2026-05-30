# 执行记录：展厅产品 Excel 到 Website 发布验证（Website）

BDD: Website 读取首次发布包 -> Given 后端已手动发布 Website 包 / When 打开本地 Website / Then 产品列表或产品详情中的名称与 Excel 一致。

BDD: Website 读取二次发布包 -> Given Excel 中一个产品名已修改并重新发布 / When 刷新本地 Website / Then 对应产品名显示为修改后的名称。

RED: `node doc\tasks\20260530-showroom-website-excel-publish-verify\scripts\verify-website-publish-flow.e2e.js` -> FAIL，Website 运行时读取首次发布包失败：`showrooms[0].products[8].nameCn is required`。

GREEN: Raw release vs Excel comparison -> PASS，release `20260530T121111Z-cdf9733a057e-609cb4c53071` 包含 160 个产品，产品编码和中英文名与正式 Excel 逐项一致。

BLOCKER: 正式 Excel 中 81 个已发布产品 `产品名-中文` 为空，Website 契约不接受空 `nameCn`。证据：`D:\ProjectPackage\Int\IntRuoyi\worktrees\20260530-showroom-website-excel-publish-verify\output\playwright\showroom-website-excel-publish\raw-release-excel-comparison.json`。

RED: `npm run test -- src/showroom-api.test.js` -> FAIL，新增回归用例证明字段存在但为空字符串的 `nameCn` 会导致 `showrooms[0].products[0].nameCn is required`。

GREEN: `npm run test -- src/showroom-api.test.js` -> PASS，`src/showroom-api.js` 仅将产品中英文名称改为字段存在校验，保留空字符串，不替换成英文名或产品编码。

GREEN: `node doc\tasks\20260530-showroom-website-excel-publish-verify\scripts\verify-website-publish-flow.e2e.js` -> PASS，修改副本二次发布后 Website 与 Excel 160/160 产品一致。

GREEN: `SHOWROOM_WEBSITE_PUBLISH_MODIFY_REFERENCE_IN_PLACE=1 node doc\tasks\20260530-showroom-website-excel-publish-verify\scripts\verify-website-publish-flow.e2e.js` -> PASS，原地修改正式 Excel 后二次发布 release `20260530T124243Z-cdf9733a057e-609cb4c53071`，Website 与 Excel 160/160 产品一致，名称不一致 0。

GREEN: `npm test` -> PASS，10 个测试文件、93 个测试通过。

GREEN: `npm run build` -> PASS。

GREEN: `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc\tasks\20260530-showroom-website-excel-publish-verify\bug-regression-evidence.md` -> PASS。

GREEN: 融合后复测 `SHOWROOM_WEBSITE_PUBLISH_WEBSITE_BASE_URL=http://127.0.0.1:4176 SHOWROOM_WEBSITE_PUBLISH_WEBSITE_WORKTREE=D:\ProjectPackage\Website SHOWROOM_WEBSITE_PUBLISH_MODIFY_REFERENCE_IN_PLACE=1 node doc\tasks\20260530-showroom-website-excel-publish-verify\scripts\verify-website-publish-flow.e2e.js` -> PASS，测试租户首次发布 `20260530T125656Z-cdf9733a057e-609cb4c53071`、二次发布 `20260530T125940Z-cdf9733a057e-609cb4c53071`；融合后的主 Website 与 Excel 两轮均 160/160 产品一致，名称不一致 0。
