# 展厅讲解音频字段可选执行日志

## BDD

- BDD: release 展厅缺讲解音频可加载 -> Given 已发布 release 的 website-index 展厅缺少 `audioZh/audioEn` 资产引用 / When Website 安装并映射该 release / Then 展厅配置应加载成功且对应音频 URL 为 `""`。
- BDD: 已安装缓存展厅缺讲解音频可启动 -> Given 本地已安装 release 的 website-index 展厅缺少 `audioZh/audioEn` / When Website 从缓存启动并检查当前 release / Then 不应抛出 `assetId` TypeError，展厅音频应为 `""`。
- BDD: 聚合配置展厅缺讲解音频可加载 -> Given website-config 聚合展厅缺少 `audioZhUrl/audioEnUrl` / When Website 映射聚合配置 / Then 展厅应加载成功且对应音频为 `""`。

## TDD

- RED: `npm test -- --run src/showroom-api.test.js` -> FAIL, 新增 3 个用例分别失败于 `showrooms[0].audioZhUrl is required.`、`showrooms[0].audioZh is required.` 和 `Cannot read properties of undefined (reading 'assetId')`，确认聚合、fresh release、缓存启动三条路径仍把展厅音频当必填资产。
- GREEN: `npm test -- --run src/showroom-api.test.js` -> PASS, 39 tests passed。
- GREEN: `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js` -> PASS, 94 tests passed。
- GREEN: Node 直接请求 `http://127.0.0.1:48081` 当前 TEST release -> PASS, 输出 `showrooms: 8`、`products: 164`、`missingHallAudioCount: 8`、`firstHallAudioZhUrl: ""`、`firstProductAttachments: 0`。
- GREEN: `npm run build` -> PASS。

## 变更记录

- 任务启动：上一任务 `20260606-legacy-product-detail-attachments` 已 completed；本任务只处理展厅级讲解音频可选契约。
- 实现完成：展厅级音频缺失时映射为空字符串，必填资产解析前先做结构校验，避免 undefined assetId TypeError。
