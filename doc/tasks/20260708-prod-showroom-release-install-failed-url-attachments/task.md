# 正式展厅 URL 附件安装失败修复

## 任务目标

- 修复正式站点安装目标 release 时因产品附件缺少 `assetId` 导致 `SHOWROOM_RELEASE_INSTALL_FAILED` 的问题。
- 支持产品详情附件以已上传文件 URL 引用形式发布，同时保留 release 内嵌 asset 的严格校验。
- 构建并部署 Website 前台，验证正式站点不再显示安装失败。

## 里程碑

- [x] M1 复现正式浏览器错误 `attachments[0].assetId is required.`。
- [x] M2 补充 URL 附件契约回归用例与最小前台修复。
- [x] M3 运行目标测试和 Website 构建。
- [x] M4 部署正式 Website dist 并真实浏览器验证。
- [x] M5 更新任务文档并提交相关改动。

## 经验门禁

- 正式服排障与部署：用户当前反馈授权处理正式 8083 展厅安装失败；部署前后必须验证 HTTP 与真实浏览器页面。
- 发布边界：仅更新 Website 前台 dist，不修改 `/mnt/nas`、不改后端数据、不回滚已发布 release。
- PowerShell 编码：命令输出、任务文档和脚本均按 UTF-8 处理，不使用 `&&`。

## 设计约束检查

- 是否引入 fallback/降级/吞异常：否；URL 附件是后端发布契约的一种正式资源引用形式。
- 是否从根因和长期维护角度解决：是；前台 mapper 区分 URL 引用附件与 release 内嵌 asset 附件。
- 是否存在临时补丁或绕过：否。

## 预期验证

- 目标测试覆盖 URL 附件不再要求 `assetId/contentHash`。
- 原有内嵌附件继续保留 `assetId/contentHash` 严格校验。
- 正式 8083 页面安装并运行目标 release，不再出现 `SHOWROOM_RELEASE_INSTALL_FAILED`。

## Current Status

- completed


## Final Verification

- `npm.cmd test -- --run src/showroom-api.test.js -t "external file URL references"` -> PASS。
- `npm.cmd test -- --run src/showroom-api.test.js` -> PASS，52 tests passed。
- `npm.cmd run build` -> PASS，生成 `assets/index-C0FU2vqj.js`。
- 正式服 Website dist 已部署，备份旧 dist，并重建 `intruoyi-website`。
- Playwright 真实浏览器访问 `http://172.30.30.57:8083/` -> PASS，不再显示安装失败。
