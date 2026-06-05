# 20260605-prod-website-latest-redeploy-2

## 任务目标

按用户要求再次“发布最新的”，将当前 Website 最新提交构建出的 `dist` 发布到正式服务器 `http://172.30.30.57:8083/`。发布方式继续沿用已成功验证的流程：上传到 staging，校验 SHA256，备份旧 active Website，再切换新 dist，确保失败可还原。

## 部署范围

- 目标服务器：`172.30.30.57`
- 目标入口：`http://172.30.30.57:8083/`
- 本地工件：`D:\ProjectPackage\Website\dist`
- 远端 active dist：`/opt/intruoyi/runtime/website/dist`
- 最新代码提交：`f2a1061 任务: 移动语音面板播放按钮到顶部`
- 禁止动作：不登录正式业务账号、不运行正式 E2E、不修改数据库、不发布后端、不发布管理端、不修改正式数据。

## 里程碑

1. 已完成：确认前序任务均已关闭，工作区仅有旧未跟踪任务目录。
2. 已完成：运行本地测试和生产构建，确认最新 dist 入口 bundle。
3. 已完成：打包当前 dist 并上传到远端 staging。
4. 已完成：远端校验 staging SHA256，备份旧 active dist，切换新 dist，重建 Website 容器。
5. 已完成：执行正式站只读 HTTP 验证，记录回滚路径和证据。
6. 待完成：收尾清理预览并提交发布文档。

## 预期验证

- `npm test -- --run` 通过。
- `npm run build` 通过，并生成最新 `dist`。
- 远端 staging SHA256 与本地一致。
- 发布后正式首页引用本轮新 bundle。
- 发布后新 JS/CSS 资源返回 HTTP 200。
- 远端保留本轮发布前备份目录。

## BDD 场景

BDD: 最新 Website 静态资源再次非覆盖发布 -> Given 本地最新 dist 已构建完成；When 发布到正式服务器；Then 必须先备份旧 active dist，再将新 dist 切换为 active。

BDD: 最新 Website 发布可只读验证 -> Given 新 dist 已切换为 active；When 访问正式入口和新 bundle URL；Then 首页必须引用新 bundle，且新 bundle 返回 HTTP 200。

BDD: 最新 Website 发布可回滚 -> Given 发布前旧 active dist 已备份；When 新版本发布失败或用户要求回滚；Then 可将备份目录移回 active dist 并重建 Website 容器恢复旧版本。

## 当前状态

已完成。

## Current Status

completed

## 完成记录

- 本轮发布 ID：`20260605155315`。
- 发布前正式入口：`/assets/index-CkE6wkmB.js`、`/assets/index-BXM4ZPGR.css`。
- 发布后正式入口：`/assets/index-CA-eD_gw.js`、`/assets/index-DU8JGlpM.css`。
- 本轮发布前 active dist 已备份到：`/opt/intruoyi/runtime/website.dist-backup-20260605155315`。
- `intruoyi-website` 容器已重建并运行。

## 最终验证

- `npm test -- --run` -> PASS，112 tests passed。
- `npm run build` -> PASS，生成 `dist/assets/index-CA-eD_gw.js` 与 `dist/assets/index-DU8JGlpM.css`。
- `curl http://172.30.30.57:8083/` -> PASS，首页引用 `/assets/index-CA-eD_gw.js` 和 `/assets/index-DU8JGlpM.css`。
- `curl -I http://172.30.30.57:8083/assets/index-CA-eD_gw.js` -> PASS，HTTP 200。
- `curl -I http://172.30.30.57:8083/assets/index-DU8JGlpM.css` -> PASS，HTTP 200。
- 远端 active SHA256 与本地 `index.html`、JS、CSS 一致。
- 远端备份目录 `/opt/intruoyi/runtime/website.dist-backup-20260605155315` 存在。

## Cleanup Keep

- `doc/tasks/20260605-prod-website-latest-redeploy-2/ci-cd-evidence.md`
