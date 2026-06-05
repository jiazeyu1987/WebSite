# 20260605-prod-website-latest-redeploy

## 任务目标

按用户要求“再发布一次最新的”，将当前已验证并重新构建的 Website `dist` 发布到正式服务器 `http://172.30.30.57:8083/`。发布方式沿用上一轮成功方案：不直接覆盖，先备份旧 active Website，再切换新 dist，确保失败可还原。

## 部署范围

- 目标服务器：`172.30.30.57`
- 目标入口：`http://172.30.30.57:8083/`
- 本地工件：`D:\ProjectPackage\Website\dist`
- 远端 active dist：`/opt/intruoyi/runtime/website/dist`
- 禁止动作：不登录正式业务账号、不运行正式 E2E、不修改数据库、不发布后端、不发布管理端、不修改正式数据。

## 里程碑

1. 已完成：完成并提交最新产品详情返回按钮修复。
2. 已完成：重新运行本地单测、E2E 定向回归和生产构建。
3. 已完成：确认本地 dist 入口 bundle 和 SHA256。
4. 已完成：上传本地 dist 到远端 staging 并校验 SHA256。
5. 已完成：备份旧 active dist，切换新 dist，重建 Website 容器。
6. 已完成：执行正式站只读 HTTP 验证，记录回滚路径和证据。
7. 待完成：收尾清理预览并提交发布文档。

## 预期验证

- 最新 dist 入口 JS 为 `/assets/index-CkE6wkmB.js`。
- 发布前正式站仍可确认当前旧 bundle。
- 远端 staging SHA256 与本地一致。
- 发布后正式首页引用 `/assets/index-CkE6wkmB.js`。
- 发布后新 JS/CSS 资源返回 HTTP 200。
- 远端保留本轮发布前备份目录。

## BDD 场景

BDD: 最新 Website 静态资源非覆盖发布 -> Given 本地最新 dist 已构建完成；When 发布到正式服务器；Then 必须先备份旧 active dist，再将新 dist 切换为 active。

BDD: 最新 Website 发布可只读验证 -> Given 新 dist 已切换为 active；When 访问正式入口和新 bundle URL；Then 首页必须引用新 bundle，且新 bundle 返回 HTTP 200。

BDD: 最新 Website 发布可回滚 -> Given 发布前旧 active dist 已备份；When 新版本发布失败或用户要求回滚；Then 可将备份目录移回 active dist 并重建 Website 容器恢复旧版本。

## 当前状态

已完成。

## Current Status

completed

## 完成记录

- 本轮发布 ID：`20260605135229`。
- 发布前正式入口：`/assets/index-DNHNYVVU.js`、`/assets/index-BXM4ZPGR.css`。
- 发布后正式入口：`/assets/index-CkE6wkmB.js`、`/assets/index-BXM4ZPGR.css`。
- 本轮发布前 active dist 已备份到：`/opt/intruoyi/runtime/website.dist-backup-20260605135229`。
- `intruoyi-website` 容器已重建并运行。

## 最终验证

- `curl http://172.30.30.57:8083/` -> PASS，首页引用 `/assets/index-CkE6wkmB.js` 和 `/assets/index-BXM4ZPGR.css`。
- `curl -I http://172.30.30.57:8083/assets/index-CkE6wkmB.js` -> PASS，HTTP 200。
- `curl -I http://172.30.30.57:8083/assets/index-BXM4ZPGR.css` -> PASS，HTTP 200。
- 远端 active SHA256 与本地 `index.html`、JS、CSS 一致。
- 远端备份目录 `/opt/intruoyi/runtime/website.dist-backup-20260605135229` 存在。

## Cleanup Keep

- `doc/tasks/20260605-prod-website-latest-redeploy/ci-cd-evidence.md`
