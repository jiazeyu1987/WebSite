# Execution Log

INFO: 已确认最近任务 `20260529-run-website-default-8081`、`20260529-manual-publish-stale-website` 均为 Completed。

INFO: `src/main.js` -> 根路径使用 `createMedicalKioskApp`，`/showroom` 使用 `createShowroomConsumerApp`。

INFO: `src/showroom-api.js` / `src/showroom-release-runtime.js` -> Website 默认按 `siteKey + stage` 读取 scoped release current、manifest、website-index、product-detail 和 assets，再映射为前端 `config.company + config.showrooms[]`。

INFO: `src/medical-kiosk.js` -> `activeHallSlot=0` 为首页；`activeHallSlot>0` 映射 `config.showrooms[activeHallSlot - 1]`；切换页签通过左右按钮、横向滑动、键盘左右键修改本地状态。

INFO: `src/medical-kiosk.js` -> 当前 hall 驱动产品卡片列表；当前 product 驱动详情、讲解文案、音频；语言切换仅切换同一数据对象里的中英字段。

INFO: `src/showroom-app.js` -> `/showroom` 入口只使用 `config.company`，不读取 `config.showrooms[]` 渲染展厅页签。

INFO: IntRuoyi `ShowroomReleaseAssembler` -> 发布时按 hall product mappings 生成 `website-index.showrooms[].products[]`，再生成 legacy `website-config` 投影。

INFO: IntRuoyi `ShowroomPersistentContentService` / `ShowroomHallProductMapper` -> 展柜产品映射按 `displayOrder` 保存和读取，发布后才反映到 Website。

GREEN: Read-only source trace completed; linkage summary recorded.

CLOSEOUT: task-closeout-cleanup preview -> ready; keep task.md and execution-log.md; delete none; blocked none; warnings none.
