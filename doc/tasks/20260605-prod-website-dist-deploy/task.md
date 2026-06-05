# 20260605-prod-website-dist-deploy

## 任务目标

在用户明确授权下，将当前 `D:\ProjectPackage\Website\dist` 静态产物发布到正式服务器 Website 站点 `http://172.30.30.57:8083/`，发布前备份旧 Website，确保发布失败时可按备份目录回滚。

## 部署范围

- 目标服务器：`172.30.30.57`
- 目标入口：`http://172.30.30.57:8083/`
- 本地工件：`D:\ProjectPackage\Website\dist`
- 远端运行目录：`/opt/intruoyi/runtime`
- 远端 active dist：`/opt/intruoyi/runtime/website/dist`
- 允许动作：上传当前 dist、创建远端 staging、备份旧 active dist、切换新 dist、重建 Website 容器、执行只读 HTTP 验证。
- 禁止动作：不登录正式业务账号、不运行正式 E2E、不修改数据库、不发布后端、不发布管理端、不修改正式数据、不覆盖受保护媒体配置。

## 里程碑

1. 已完成：确认前序任务状态，阻塞未完成旧任务，创建本次发布任务记录。
2. 已完成：确认本地 dist 产物、入口 bundle 与校验摘要。
3. 已完成：只读确认正式服务器 active dist、当前入口 bundle 与容器状态。
4. 已完成：打包当前 dist 并上传到远端 staging。
5. 已完成：远端校验 staging 后，备份旧 active dist 并切换新 dist。
6. 已完成：重建 Website 容器并执行只读 HTTP 验证。
7. 待完成：记录发布证据、回滚路径、收尾清理预览并提交本次发布文档。

## 预期验证

- `npm run build` 已通过，`dist/index.html` 引用当前新 bundle。
- 远端 staging 解包后，核心文件 SHA256 与本地一致。
- 发布前旧 active dist 被移动到唯一备份目录。
- 发布后 `curl http://172.30.30.57:8083/` 引用新 bundle。
- 发布后 `curl -I http://172.30.30.57:8083/assets/<new-js>` 返回 HTTP 200。
- 发布后远端保留备份目录，可按目录切换回滚。

## BDD 场景

BDD: 正式 Website 静态资源非覆盖发布 -> Given 本地 Website dist 已构建完成；When 发布到正式服务器；Then 必须先创建旧 active dist 的备份目录，再将新 dist 切换为 active。

BDD: 正式 Website 发布可只读验证 -> Given 新 dist 已切换为 active；When 访问正式入口和新 bundle URL；Then 首页必须引用新 bundle，且新 bundle 返回 HTTP 200。

BDD: 正式 Website 发布可回滚 -> Given 发布前旧 active dist 已备份；When 新版本发布失败或用户要求回滚；Then 可将备份目录移回 active dist 并重建 Website 容器恢复旧版本。

## 当前状态

已完成。

## Current Status

completed

## 完成记录

- 本地 dist 入口：`/assets/index-DNHNYVVU.js`、`/assets/index-BXM4ZPGR.css`。
- 发布前正式入口：`/assets/index-B1lPB_BO.js`、`/assets/index-DbLfBTKE.css`。
- 本次发布 ID：`20260605133234`。
- 远端旧 Website 已备份到：`/opt/intruoyi/runtime/website.dist-backup-20260605133234`。
- 远端 active dist 已切换到新 dist：`/opt/intruoyi/runtime/website/dist`。
- `intruoyi-website` 容器已重建并运行。

## 最终验证

- `npm run build` -> PASS。
- 远端 staging SHA256 与本地 `index.html`、JS、CSS 一致。
- `curl http://172.30.30.57:8083/` -> PASS，首页引用 `/assets/index-DNHNYVVU.js` 和 `/assets/index-BXM4ZPGR.css`。
- `curl -I http://172.30.30.57:8083/assets/index-DNHNYVVU.js` -> PASS，HTTP 200。
- `curl -I http://172.30.30.57:8083/assets/index-BXM4ZPGR.css` -> PASS，HTTP 200。
- 远端备份目录 `/opt/intruoyi/runtime/website.dist-backup-20260605133234` 存在。

## Cleanup Keep

- `doc/tasks/20260605-prod-website-dist-deploy/ci-cd-evidence.md`
