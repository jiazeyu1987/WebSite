# 执行日志

- BDD: URL 附件产品详情安装 -> Given release 产品详情附件只包含已上传文件 URL；When Website runtime 安装 release；Then 应保留附件 URL 并进入 ready，不要求 `assetId/contentHash`。
- RED: prod-browser-reproduction -> FAIL, 正式 8083 真实浏览器显示 `attachments[0].assetId is required.`，目标 release 未完成前台安装。
- CHANGE: showroom-api.js -> 区分外部 URL 附件和 release 内嵌 asset 附件；URL 附件直接使用 URL，内嵌附件继续要求 `assetId/contentHash`。
- CHANGE: showroom-api.test.js -> 增加 URL 附件 release 安装回归用例。

- RED: npm direct executable -> FAIL, Windows Python subprocess 直接调用 `npm` 找不到可执行文件；改用 `npm.cmd`。

- GREEN: prod-website-dist-deploy-url-attachments -> PASS, packaged `website-dist-url-attachments-20260708T005836Z.tar.gz`, sha256 `d9bc270d9fcb163a10fc926396db55f4255aa4ef3b3a79dbb82bf201fa7d1ea1`, backup `/opt/intruoyi/runtime/website.dist-backup-20260708T005836Z-before-url-attachments`, active HTML serves `index-C0FU2vqj.js`.

- GREEN: prod-post-deploy-http-health -> PASS, 后端健康、8083 根页面、/showroom、release/current 均可访问。
- GREEN: prod-browser-post-deploy-probe -> PASS, 真实浏览器打开正式 8083 不再出现 `SHOWROOM_RELEASE_INSTALL_FAILED`、`更新失败` 或 `assetId is required`。

## Closeout Cleanup

- CLEANUP: removed task-specific evidence artifacts, browser profiles, generated tarballs, screenshots, and temporary deployment scripts from Git; retained task.md and execution-log.md.
