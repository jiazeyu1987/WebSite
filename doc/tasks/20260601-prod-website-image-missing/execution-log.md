# Execution Log

BDD: 正式站图片可见性排查 -> Given 用户报告 `http://172.30.30.57:8083/` 的公司和产品图片不可见, When 使用真实正式站路径检查页面、接口和图片资源响应, Then 应明确说明图片不可见的具体失败点、影响范围和处理建议。

SETUP: 上一个 Website 任务文档 `doc/tasks/20260531-start-website/task.md` 已标记 Completed。

CHECK: `curl.exe -I http://172.30.30.57:8083/` -> PASS, 首页返回 `200 text/html`，加载 `/assets/index-DVUnU-DA.js` 和 `/assets/index-5cYTwhgs.css`。

CHECK: 正式站 JS 静态包 -> PASS, 编译内置 `siteKey=yingtai-showroom`、`stage=TEST`，请求范围为 `/showroom/sites/yingtai-showroom/stages/TEST/...`。

CHECK: `curl.exe http://172.30.30.57:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> PASS, 当前发布包为 `20260528T052343Z-5b7c372eda20`，`assetCount=503`，`installBytes=667755018`。

CHECK: `curl.exe http://172.30.30.57:8083/showroom/sites/yingtai-showroom/stages/PROD/release/current` -> PASS, 返回 `404 SHOWROOM_PUBLIC_SITE_NOT_BOUND`，说明 `PROD` 阶段未绑定。

GREEN: Node HTTP HEAD asset sweep -> PASS, `20260528T052343Z-5b7c372eda20` 清单内 `503/503` 个资产均返回 `200`，且 `Content-Length` 与清单字节数一致；`badCount=0`。

GREEN: Playwright fresh-browser verification -> PASS, 首次打开先显示“正在加载展厅数据”，并下载/缓存完整发布资产；缓存完成后首页公司图可见，`naturalWidth=2343`、`naturalHeight=1642`。

GREEN: Playwright first-hall verification -> PASS, 切换到“心内介植入展柜”后产品图可见，样例产品图 `naturalWidth=1254`、`naturalHeight=1254`，页面 console 错误数为 `0`。

CONCLUSION: `172.30.30.57:8083` 未复现服务器侧图片文件缺失或图片请求失败。用户端看不到图片时，最可能是首轮完整发布包安装耗时、浏览器缓存/CacheStorage/IndexedDB 状态异常，或本机浏览器存储配额不足；同时正式站部署仍指向 `TEST` 阶段且 `PROD` 未绑定，需作为部署配置问题处理。
