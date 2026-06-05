# 执行日志

BDD: 最新 Website 静态资源再次非覆盖发布 -> Given 本地最新 dist 已构建完成；When 发布到正式服务器；Then 必须先备份旧 active dist，再将新 dist 切换为 active。

BDD: 最新 Website 发布可只读验证 -> Given 新 dist 已切换为 active；When 访问正式入口和新 bundle URL；Then 首页必须引用新 bundle，且新 bundle 返回 HTTP 200。

BDD: 最新 Website 发布可回滚 -> Given 发布前旧 active dist 已备份；When 新版本发布失败或用户要求回滚；Then 可将备份目录移回 active dist 并重建 Website 容器恢复旧版本。

INFO: 用户要求“再发布一次最新的，刚才发布的方式很成功”。

INFO: 发布前正式入口只读检查：`http://172.30.30.57:8083/` 引用 `/assets/index-CkE6wkmB.js` 与 `/assets/index-BXM4ZPGR.css`。

GREEN: `npm test -- --run` -> PASS，112 tests passed。

GREEN: `npm run build` -> PASS，生成 `dist/assets/index-CA-eD_gw.js` 与 `dist/assets/index-DU8JGlpM.css`。

INFO: 本地发布包 `doc/tasks/20260605-prod-website-latest-redeploy-2/website-dist-20260605155315.tgz` 已创建。

INFO: 本地 dist SHA256：
- `dist/index.html` -> `061EBFDDAA0C4EE1B3B48817E3AD0F636B4DADE3D02096BC32209BCC5CBD9FCF`
- `dist/assets/index-CA-eD_gw.js` -> `E713F4416F87DB6F6995DE7B31DA90A7479C792FE95EF4BCE227C2E6B1ADC414`
- `dist/assets/index-DU8JGlpM.css` -> `5493852AEA4C4B5CC0BA13F0C568100F85BB265114F6398AA84F1F60BAE977BA`
- 发布包 -> `514F550F91740D1CEA64D82C097A7C0D0859A6C91D5438263858E496C916F1EA`

DEPLOY: 上传发布包到 `/opt/intruoyi/runtime/website-dist-20260605155315.tgz`。

DEPLOY: 上传远端发布脚本到 `/opt/intruoyi/runtime/deploy-website-20260605155315.sh`。

DEPLOY: 远端脚本校验 staging SHA256 通过，旧 active dist 移动到 `/opt/intruoyi/runtime/website.dist-backup-20260605155315`，新 dist 移动到 `/opt/intruoyi/runtime/website/dist`，并执行 `docker compose up -d --force-recreate website`。

GREEN: `curl http://172.30.30.57:8083/` -> PASS，首页引用 `/assets/index-CA-eD_gw.js` 与 `/assets/index-DU8JGlpM.css`。

GREEN: `curl -I http://172.30.30.57:8083/assets/index-CA-eD_gw.js` -> PASS，HTTP 200，`Content-Type: application/javascript`，`Content-Length: 100469`。

GREEN: `curl -I http://172.30.30.57:8083/assets/index-DU8JGlpM.css` -> PASS，HTTP 200，`Content-Type: text/css`，`Content-Length: 44179`。

GREEN: 远端 SHA256 复核 -> PASS，`index.html`、`index-CA-eD_gw.js`、`index-DU8JGlpM.css` 与本地一致。

GREEN: 远端备份目录存在 -> PASS，`/opt/intruoyi/runtime/website.dist-backup-20260605155315`。

GREEN: `python C:\Users\BJB110\.codex\skills\ci-cd-environment-delivery\scripts\validate_cicd_environment.py --evidence doc\tasks\20260605-prod-website-latest-redeploy-2\ci-cd-evidence.md` -> PASS。

CLEANUP: `task_closeout.py --task-id 20260605-prod-website-latest-redeploy-2 --mode preview` -> READY，仅删除本地临时发布包与远端脚本副本。

CLEANUP: `task_closeout.py --task-id 20260605-prod-website-latest-redeploy-2 --mode apply` -> APPLIED，已删除 `website-dist-20260605155315.tgz` 与 `deploy-website-20260605155315.sh`，保留 `task.md`、`execution-log.md`、`ci-cd-evidence.md`。
