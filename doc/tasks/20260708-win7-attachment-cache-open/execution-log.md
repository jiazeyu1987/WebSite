# 执行日志

BDD: Win7 未缓存附件点击可打开 -> Given Win7 展厅客户端加载 Website 前台且附件尚未缓存 / When 用户点击文档或视频附件 / Then 页面必须先请求附件资产 URL 触发本地缓存，再发送 `openReleaseAsset` 命令打开缓存文件。

BDD: Win7 重复点击同一附件不重复下载 -> Given 同一附件的 `assetId + contentHash` 已在本轮页面会话触发缓存 / When 用户再次点击同一附件 / Then 页面直接发送 `openReleaseAsset` 命令，不再次下载同一资源。

BDD: Win7 并发双击同一未缓存附件只下载一次 -> Given 同一附件首次下载尚未完成 / When 用户连续点击同一附件 / Then 页面只发起一次资产请求，两个点击都在缓存完成后发送打开命令。
## 2026-07-08 正式服 8083 发布补充

BDD: Win7 客户端访问正式展厅附件 -> Given Win7 客户端固定访问 http://172.30.30.57:8083/ When 用户点击文档或视频附件 Then 正式服 8083 页面必须包含先下载缓存再打开的前端逻辑，且同一文件重复点击只下载一次。
GREEN: experience-preflight -> PASS，已读取 PowerShell、server-access、release-backup-restore、login-access、release-build-preflight-lessons、release-agent-checklist；本次授权范围为正式服 172.30.30.57:8083 展厅前端静态产物更新，不改数据库、不同步业务数据、不修改 /mnt/nas 挂载。
GREEN: prod-readonly-locate -> PASS，正式服 8083 由 Docker 容器 intruoyi-website 提供，挂载 /opt/intruoyi/runtime/website/dist 到 nginx html，当前远端 JS 缺少 force-cache，需替换为本地已验证 Website/dist。
GREEN: prod-website-dist-backup -> PASS，正式服原 /opt/intruoyi/runtime/website/dist 已备份到 /opt/intruoyi/runtime/website/backups/dist/dist-before-20260708-130750.tar.gz。
GREEN: prod-website-dist-deploy -> PASS，已将本地已验证 Website/dist 上传并替换到正式服 /opt/intruoyi/runtime/website/dist，重载 intruoyi-website nginx。
GREEN: prod-public-8083-verify -> PASS，http://172.30.30.57:8083/ 返回 200，index 已加载 index-9cyqMYw6.js，公开 JS 同时包含 openReleaseAsset、force-cache、arrayBuffer。
