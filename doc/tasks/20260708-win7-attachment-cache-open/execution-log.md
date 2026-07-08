# 执行日志

BDD: Win7 未缓存附件点击可打开 -> Given Win7 展厅客户端加载 Website 前台且附件尚未缓存 / When 用户点击文档或视频附件 / Then 页面必须先请求附件资产 URL 触发本地缓存，再发送 `openReleaseAsset` 命令打开缓存文件。

BDD: Win7 重复点击同一附件不重复下载 -> Given 同一附件的 `assetId + contentHash` 已在本轮页面会话触发缓存 / When 用户再次点击同一附件 / Then 页面直接发送 `openReleaseAsset` 命令，不再次下载同一资源。

BDD: Win7 并发双击同一未缓存附件只下载一次 -> Given 同一附件首次下载尚未完成 / When 用户连续点击同一附件 / Then 页面只发起一次资产请求，两个点击都在缓存完成后发送打开命令。

