# 20260529-website-showroom-tab-linkage

## Task Goal

查看当前 Website 与展厅页签数据的联动方式，明确前端入口、数据加载、展厅页签生成、点击切换和产品数据绑定关系。

## Milestones

- [x] 确认上一项 Website 任务已完成。
- [x] 梳理 Website 运行入口与 `/showroom` 入口差异。
- [x] 梳理 release / website-config 数据加载和适配路径。
- [x] 梳理展厅页签状态与产品列表、详情、语言/语音的联动关系。
- [x] 汇总结论、风险点和验证证据。

## Expected Verification

- 以源码为准定位关键函数、状态字段和数据结构。
- 使用只读搜索与文件阅读，不修改业务逻辑。
- 记录本次查看的命令和结论。

## Findings

- `src/main.js` 按路径分流：根路径进入 `medical-kiosk`，`/showroom` 进入 `showroom-app`。
- Website 展厅页签不是单独接口实时查询；前端消费 release runtime 产出的 `config.showrooms[]`。
- 根路径 kiosk 使用 `activeHallSlot` 联动页面：`0` 表示公司首页，`> 0` 表示 `config.showrooms[activeHallSlot - 1]`。
- 页签切换只改变前端状态，不回调后端；产品列表、产品详情、讲解文案、语音和语言显示都从当前 hall/product 派生。
- 后端发布时从展柜产品映射生成 `website-index.showrooms[].products[]`，并冻结为当前 release；Website 当前读取 scoped release 路径 `/showroom/sites/{siteKey}/stages/{stage}/release/...`。
- `/showroom` 入口当前只展示公司落地页和公司详情，不渲染展厅页签或产品列表。

## Current Status

Completed.

## Final Verification

- Read-only source trace completed for `src/main.js`, `src/showroom-api.js`, `src/showroom-release-runtime.js`, `src/medical-kiosk.js`, `src/showroom-app.js`。
- Read-only backend trace completed for IntRuoyi release assembler, scoped release controller, legacy projector, and hall product mapping persistence.
- No production code was changed.
