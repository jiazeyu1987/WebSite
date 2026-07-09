# Execution Log

## 2026-07-09

- BDD: Win7 首次打开附件按需下载 -> Given 产品附件未缓存 / When 用户点击附件 / Then 页面显示下载进度，请求资源触发 native 写盘，收到本地路径后记录并打开本地文件。
- BDD: Win7 再次打开附件优先本地路径 -> Given 同一附件已有本地路径记录 / When 用户再次点击附件 / Then 页面先发送本地路径查询或打开命令，不重复下载资源。
- BDD: Win7 本地路径缺失后重新下载 -> Given 已记录路径但 native 返回路径不存在 / When 用户再次点击附件 / Then 页面清除旧路径并重新请求资源下载。
- BDD: 视频按需加载 -> Given 用户尚未播放视频 / When 进入产品详情 / Then 不下载视频正文；When 用户播放视频 / Then 才请求对应视频资源并显示加载状态。
- GREEN: experience-preflight -> PASS, 已读取 PowerShell 与 frontend-feature-delivery 相关门禁；当前未执行服务器写入、发布或正式环境修改。
- RED: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "shows Win7 attachment download progress|records a Win7 localPath"` -> FAIL，附件下载进度 DOM 缺失，第二次打开命令缺少 `localPath`。
- GREEN: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "shows Win7 attachment download progress|records a Win7 localPath"` -> PASS，2 passed。
- RED: `npm test -- --run src/showroom-api.test.js --testNamePattern "activates a release without downloading deferred assets"` -> FAIL，ready 后仍触发后台 deferred asset 下载并上报 update-failed。
- GREEN: `npm test -- --run src/showroom-api.test.js --testNamePattern "activates a release without downloading deferred assets"` -> PASS，1 passed。
- GREEN: `npm test -- --run src/medical-kiosk.test.js src/showroom-api.test.js` -> PASS，123 passed。
- GREEN: `npm run build` -> PASS。

## 完成记录

- 前端新增 Win7 附件本地路径索引 `medical-kiosk-win7-attachment-local-paths`。
- 前端新增附件下载进度 UI，并在响应体读取期间更新百分比。
- 前端在收到 native `localPath` 成功回传后记录路径；再次打开同一附件时优先发送 `localPath`。
- 前端在 native 返回 `LOCAL_RELEASE_ASSET_LOCAL_PATH_MISSING` 时清除旧路径并重新触发下载。
- Release runtime 在 `deferAssetInstall: true` 下不再 ready 后后台全量拉取 assets，避免启动后下载视频和大附件。
