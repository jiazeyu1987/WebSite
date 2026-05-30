# 任务：展厅产品 Excel 到 Website 发布验证（Website）

## 任务目标

在新的 Website worktree 中运行本地 Website，读取测试租户手动发布后的展厅 Website 包，验证展示内容与 `产品资料修改版-补充产品资料.xlsx` 一致；修改一个产品中文名并再次发布后，确认 Website 对应产品名称更新。

## 里程碑

- [x] M1：创建独立 Website worktree 并建立任务文档。
- [x] M2：启动本地 Website 并指向新 worktree 后端发布接口。
- [x] M3：验证首次发布后 Website 产品内容与 Excel 一致。
- [x] M4：验证修改一个产品名并再次发布后 Website 显示同步更新。
- [x] M5：记录截图、接口读回和最终状态。

## BDD 场景

- BDD: Website 读取首次发布包 -> Given 后端已手动发布 Website 包 / When 打开本地 Website / Then 产品列表或产品详情中的名称与 Excel 一致。
- BDD: Website 读取二次发布包 -> Given Excel 中一个产品名已修改并重新发布 / When 刷新本地 Website / Then 对应产品名显示为修改后的名称。

## 预期验证

- 使用真实本地 Website 页面或 Website 发布接口读回。
- 不修改 Website 生产代码，除非验证发现 Website 读取发布包存在缺陷。
- 保留验证报告和截图路径。

## 当前状态

Completed: 本地 Website 已启动在 `http://127.0.0.1:4175` 并读取测试租户发布包。修复空产品中文名读取契约后，首次发布与正式 Excel 160/160 产品一致；随后原地修改正式 Excel 第 2 行 `product_001` 的中文名并再次发布，Website 对应产品名已同步变化。前后端与 Website 快进融合后，主 Website 启动在 `http://127.0.0.1:4176` 并通过测试租户完整复测。截图：`D:\ProjectPackage\Int\IntRuoyi\worktrees\20260530-showroom-website-excel-publish-verify\output\playwright\showroom-website-excel-publish\first-release-website.png`、`D:\ProjectPackage\Int\IntRuoyi\worktrees\20260530-showroom-website-excel-publish-verify\output\playwright\showroom-website-excel-publish\second-release-website.png`；融合后证据：`D:\ProjectPackage\Int\IntRuoyi\worktrees\20260530-showroom-website-excel-publish-verify\output\playwright\showroom-website-excel-publish-after-merge\website-publish-flow-result.json`。
