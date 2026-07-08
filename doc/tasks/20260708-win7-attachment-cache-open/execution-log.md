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

## 2026-07-08 assetId 缺失回归修复

BDD: 外部 URL 附件保留发布资产标识 -> Given 产品附件发布为外部文件 URL 且发布文档仍包含 assetId/contentHash / When Win7 客户端点击附件 / Then 前端传给原生命令的附件对象必须保留 assetId/contentHash，不能因 url 存在而丢失本地缓存键。
RED: npm test -- --run src/showroom-api.test.js --testNamePattern "external file URL references" -> FAIL，外部 URL 附件映射结果缺少 assetId/contentHash，复现 Win7 点击报 KIOSK_PRODUCT_ATTACHMENT_COMMAND_INVALID: assetId is required。
GREEN: npm test -- --run src/showroom-api.test.js --testNamePattern "external file URL references" -> PASS。
GREEN: npm test -- --run src/medical-kiosk.test.js --testNamePattern "Win7 attachment|product attachment|attachments" -> PASS，6 passed。
GREEN: npm run build -> PASS，生成 dist/assets/index-V2WtLuSP.js。
ROOT_CAUSE: showroom-api 的 mapProductAttachment 在 attachment.url/fileUrl 存在时直接返回外部 URL 分支，未保留同一发布文档里的 assetId/contentHash，导致 Win7 openReleaseAsset 命令构造时失败。
GREEN: prod-public-8083-assetId-fix-verify -> PASS，http://172.30.30.57:8083/ 返回 200，index 已加载 index-V2WtLuSP.js，公开 JS 同时包含 openReleaseAsset、force-cache、assetId、contentHash；正式服旧 dist 已备份到 /opt/intruoyi/runtime/website/backups/dist/dist-before-20260708-131808.tar.gz。

## 2026-07-08 fileId + infra file URL 回归修复

BDD: 正式服 fileId 附件可打开 -> Given 正式发布文档里的附件只有 fileId 和 /admin-api/infra/file/... URL、没有 assetId/contentHash / When Win7 客户端点击该附件 / Then 前端必须用 fileId 生成 assetId、用资源 URL 生成稳定 contentHash，并先下载缓存再发送 openReleaseAsset。
ROOT_CAUSE: 正式当前发布 yingtai-showroom/TEST 的附件数据只包含 fileId 与 /admin-api/infra/file/28/get/... URL，前端仍按 assetId/contentHash 必填构造 Win7 openReleaseAsset，导致 KIOSK_PRODUCT_ATTACHMENT_COMMAND_INVALID: assetId is required。
GREEN: experience-preflight -> PASS，已读取 PowerShell、server-access、release-backup-restore；用户已授权处理正式服务器使 Win7 客户端可以打开资源，本次仅替换正式 8083 Website 静态 dist，不改数据库、不动 /mnt/nas。
GREEN: npm test -- --run src/medical-kiosk.test.js --testNamePattern "fileId and an infra file URL|Win7 attachment|product attachment|attachments" -> PASS，7 passed / 60 skipped。
GREEN: npm run build -> PASS，生成 dist/assets/index-BV8DVS-G.js。
GREEN: prod-website-dist-backup -> PASS，正式服原 dist 已备份到 /opt/intruoyi/runtime/website/backups/dist/dist-before-20260708-1808.tar.gz。
GREEN: prod-website-dist-deploy -> PASS，已上传并替换正式服 /opt/intruoyi/runtime/website/dist，重载 intruoyi-website nginx。
GREEN: prod-public-8083-fileId-fix-verify -> PASS，http://172.30.30.57:8083/ 返回 200，index 已加载 index-BV8DVS-G.js，公开 JS 包含 openReleaseAsset、force-cache、assetId、contentHash、fileId。
NOTE: admin-api-infra-file 是测试中对 URL 清洗后的期望 contentHash 字面量，运行时代码按任意资源 URL 动态清洗生成，因此公开 JS 不包含该固定字符串属于正常结果。

## 2026-07-08 LOCAL_RELEASE_ASSET_MISSING 回归修复

BDD: Win7 正式服 infra 附件缓存后可打开 -> Given native 已把 /admin-api/infra/file/{configId}/get/{path} 响应镜像到 release-assets/configId/admin-api-infra-file-{configId}-{path}/asset.bin / When 前端发送 openReleaseAsset / Then 命令中的 assetId/contentHash 必须和 native 镜像路径完全一致。
ROOT_CAUSE: 前端热修后用 fileId 作为 assetId、用 URL 清洗生成 contentHash；native 镜像响应时只能从 URL 解析 configId 与 path，实际写入 release-assets/28/admin-api-infra-file-28-showroom-...，两者不一致导致 LOCAL_RELEASE_ASSET_MISSING。
GREEN: npm test -- --run src/medical-kiosk.test.js --testNamePattern "fileId and an infra file URL|Win7 attachment|product attachment|attachments" -> PASS，7 passed / 60 skipped。
GREEN: npm run build -> PASS，生成 dist/assets/index-SMzub9Zg.js。
GREEN: prod-website-dist-backup -> PASS，正式服原 dist 已备份到 /opt/intruoyi/runtime/website/backups/dist/dist-before-20260708-1914-local-release-asset-missing.tar.gz。
GREEN: prod-website-dist-deploy -> PASS，已替换正式服 /opt/intruoyi/runtime/website/dist 并重载 intruoyi-website nginx。
GREEN: prod-public-8083-local-release-asset-missing-verify -> PASS，http://172.30.30.57:8083/ 返回 200，index 加载 index-SMzub9Zg.js，公开 JS 包含 admin-api-infra-file、openReleaseAsset、force-cache、assetId、contentHash、fileId。
## 2026-07-08 Win7 reload 镜像写盘回归修复

BDD: Win7 附件首次点击必须触发 native 镜像写盘 -> Given 浏览器缓存里可能已有 /admin-api/infra/file/... 响应 / When 用户首次点击附件 / Then 前端必须用 cache reload 请求资源，确保 CEF response filter 写入 release-assets/.../asset.bin 后再发送 openReleaseAsset。
ROOT_CAUSE: cache force-cache 在 CEF 中可能命中浏览器缓存而不经过 response filter；日志显示 release-assets/28/admin-api-infra-file-... 目录已创建但缺少 asset.bin，随后 openReleaseAsset 报 LOCAL_RELEASE_ASSET_MISSING。
GREEN: npm test -- --run src/medical-kiosk.test.js --testNamePattern "fileId and an infra file URL|Win7 attachment|product attachment|attachments" -> PASS，7 passed / 60 skipped。
GREEN: npm run build -> PASS，生成 dist/assets/index-DwqLUMV8.js。
GREEN: prod-website-dist-backup -> PASS，正式服原 dist 已备份到 /opt/intruoyi/runtime/website/backups/dist/dist-before-20260708-1924-win7-reload-mirror.tar.gz。
GREEN: prod-website-dist-deploy -> PASS，已替换正式服 /opt/intruoyi/runtime/website/dist 并重载 intruoyi-website nginx。
GREEN: prod-public-8083-reload-mirror-verify -> PASS，http://172.30.30.57:8083/ 返回 200，index 加载 index-DwqLUMV8.js，公开 JS 包含 cache:"reload"、admin-api-infra-file、openReleaseAsset、assetId、contentHash、fileId。