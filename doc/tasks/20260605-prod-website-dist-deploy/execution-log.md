# 执行日志

BDD: 正式 Website 静态资源非覆盖发布 -> Given 本地 Website dist 已构建完成；When 发布到正式服务器；Then 必须先创建旧 active dist 的备份目录，再将新 dist 切换为 active。

BDD: 正式 Website 发布可只读验证 -> Given 新 dist 已切换为 active；When 访问正式入口和新 bundle URL；Then 首页必须引用新 bundle，且新 bundle 返回 HTTP 200。

BDD: 正式 Website 发布可回滚 -> Given 发布前旧 active dist 已备份；When 新版本发布失败或用户要求回滚；Then 可将备份目录移回 active dist 并重建 Website 容器恢复旧版本。

INFO: 用户授权“将当前的 website 发布到正式服务器，不要直接覆盖，老的 website 先备份”。

INFO: 已将未完成旧任务 `20260605-product-detail-back-button-return-fix` 标记为 blocked；该旧任务无源码改动，不混入本次发布。

GREEN: `npm run build` -> PASS，生成 `dist/assets/index-DNHNYVVU.js` 与 `dist/assets/index-BXM4ZPGR.css`。

INFO: 本地发布包 `doc/tasks/20260605-prod-website-dist-deploy/website-dist-20260605133234.tgz` 已创建。

INFO: 本地 dist SHA256：
- `dist/index.html` -> `D0DBA1E8FBE137DF112D4ACB2D7B6559E58DB9962320E1DC3210FC2266C41542`
- `dist/assets/index-DNHNYVVU.js` -> `2F0FCAB68893B462BF635968E588578DD96244B0131808F81FB8EBBD2635FCEB`
- `dist/assets/index-BXM4ZPGR.css` -> `FED40DA03AAD132A2A91C3B852FF828DF99AB23860BA3CD731FF26AEDF04388A`
- 发布包 -> `FDD6F0F221EF3E8E63D1181E72A49B4CE74F3B4182C0A0271BBE58904208D099`

INFO: 发布前正式入口只读检查：`http://172.30.30.57:8083/` 引用 `/assets/index-B1lPB_BO.js` 与 `/assets/index-DbLfBTKE.css`。

DEPLOY: 上传发布包到 `/opt/intruoyi/runtime/website-dist-20260605133234.tgz`。

DEPLOY: 上传远端发布脚本到 `/opt/intruoyi/runtime/deploy-website-20260605133234.sh`。

DEPLOY: 远端脚本校验 staging SHA256 通过，旧 active dist 移动到 `/opt/intruoyi/runtime/website.dist-backup-20260605133234`，新 dist 移动到 `/opt/intruoyi/runtime/website/dist`，并执行 `docker compose up -d --force-recreate website`。

GREEN: `curl http://172.30.30.57:8083/` -> PASS，首页引用 `/assets/index-DNHNYVVU.js` 与 `/assets/index-BXM4ZPGR.css`。

GREEN: `curl -I http://172.30.30.57:8083/assets/index-DNHNYVVU.js` -> PASS，HTTP 200，`Content-Type: application/javascript`，`Content-Length: 100515`。

GREEN: `curl -I http://172.30.30.57:8083/assets/index-BXM4ZPGR.css` -> PASS，HTTP 200，`Content-Type: text/css`，`Content-Length: 44165`。

GREEN: 远端 SHA256 复核 -> PASS，`index.html`、`index-DNHNYVVU.js`、`index-BXM4ZPGR.css` 与本地一致。

GREEN: 远端备份目录存在 -> PASS，`/opt/intruoyi/runtime/website.dist-backup-20260605133234`。

GREEN: `python C:\Users\BJB110\.codex\skills\ci-cd-environment-delivery\scripts\validate_cicd_environment.py --evidence doc\tasks\20260605-prod-website-dist-deploy\ci-cd-evidence.md` -> PASS。

CLEANUP: `task_closeout.py --task-id 20260605-prod-website-dist-deploy --mode preview` -> READY，仅删除本地临时发布包与远端脚本副本。

CLEANUP: `task_closeout.py --task-id 20260605-prod-website-dist-deploy --mode apply` -> APPLIED，已删除 `website-dist-20260605133234.tgz` 与 `deploy-website-20260605133234.sh`，保留 `task.md`、`execution-log.md`、`ci-cd-evidence.md`。
