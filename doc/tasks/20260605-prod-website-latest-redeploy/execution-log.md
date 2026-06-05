# 执行日志

BDD: 最新 Website 静态资源非覆盖发布 -> Given 本地最新 dist 已构建完成；When 发布到正式服务器；Then 必须先备份旧 active dist，再将新 dist 切换为 active。

BDD: 最新 Website 发布可只读验证 -> Given 新 dist 已切换为 active；When 访问正式入口和新 bundle URL；Then 首页必须引用新 bundle，且新 bundle 返回 HTTP 200。

BDD: 最新 Website 发布可回滚 -> Given 发布前旧 active dist 已备份；When 新版本发布失败或用户要求回滚；Then 可将备份目录移回 active dist 并重建 Website 容器恢复旧版本。

INFO: 用户要求“再发布一次最新的，刚才发布的方式很成功”。

INFO: 最新修复提交 `4348046 任务: 修复产品详情返回按钮` 已完成，dist 已重新构建。

GREEN: `npm test -- --run src/medical-kiosk.test.js -t "keeps the title-strip product back button out of swipe capture so browser clicks return to the active hall"` -> PASS。

GREEN: `npx playwright test tests/kiosk-gallery.spec.js --grep "returning from product detail restores" --reporter=line` -> PASS，2 tests passed。

GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS，47 tests passed。

GREEN: `npx playwright test tests/kiosk-detail.spec.js --reporter=line` -> PASS，3 tests passed。

GREEN: `npm test -- --run` -> PASS，111 tests passed。

GREEN: `npm run build` -> PASS，生成 `dist/assets/index-CkE6wkmB.js` 与 `dist/assets/index-BXM4ZPGR.css`。

INFO: 本地发布包 `doc/tasks/20260605-prod-website-latest-redeploy/website-dist-20260605135229.tgz` 已创建。

INFO: 本地 dist SHA256：
- `dist/index.html` -> `D7D6CFDE5ABA63EA8449CD94E0DE02D24DF9C85254AA0EE2EB04D6FD7AA05BAF`
- `dist/assets/index-CkE6wkmB.js` -> `6ABD3C21518330CD3E29734D769245B9C55C38AB9539BE35321BD3D131A5D22A`
- `dist/assets/index-BXM4ZPGR.css` -> `FED40DA03AAD132A2A91C3B852FF828DF99AB23860BA3CD731FF26AEDF04388A`
- 发布包 -> `1635AD83E22A66BE07A6ECFF3F77A40D79D36B84D8B632EF9C99FA79B57DD5A4`

INFO: 发布前正式入口只读检查：`http://172.30.30.57:8083/` 引用 `/assets/index-DNHNYVVU.js` 与 `/assets/index-BXM4ZPGR.css`。

DEPLOY: 上传发布包到 `/opt/intruoyi/runtime/website-dist-20260605135229.tgz`。

DEPLOY: 上传远端发布脚本到 `/opt/intruoyi/runtime/deploy-website-20260605135229.sh`。

DEPLOY: 远端脚本校验 staging SHA256 通过，旧 active dist 移动到 `/opt/intruoyi/runtime/website.dist-backup-20260605135229`，新 dist 移动到 `/opt/intruoyi/runtime/website/dist`，并执行 `docker compose up -d --force-recreate website`。

GREEN: `curl http://172.30.30.57:8083/` -> PASS，首页引用 `/assets/index-CkE6wkmB.js` 与 `/assets/index-BXM4ZPGR.css`。

GREEN: `curl -I http://172.30.30.57:8083/assets/index-CkE6wkmB.js` -> PASS，HTTP 200，`Content-Type: application/javascript`，`Content-Length: 100539`。

GREEN: `curl -I http://172.30.30.57:8083/assets/index-BXM4ZPGR.css` -> PASS，HTTP 200，`Content-Type: text/css`，`Content-Length: 44165`。

GREEN: 远端 SHA256 复核 -> PASS，`index.html`、`index-CkE6wkmB.js`、`index-BXM4ZPGR.css` 与本地一致。

GREEN: 远端备份目录存在 -> PASS，`/opt/intruoyi/runtime/website.dist-backup-20260605135229`。

GREEN: `python C:\Users\BJB110\.codex\skills\ci-cd-environment-delivery\scripts\validate_cicd_environment.py --evidence doc\tasks\20260605-prod-website-latest-redeploy\ci-cd-evidence.md` -> PASS。

CLEANUP: `task_closeout.py --task-id 20260605-prod-website-latest-redeploy --mode preview` -> READY，仅删除本地临时发布包与远端脚本副本。

CLEANUP: `task_closeout.py --task-id 20260605-prod-website-latest-redeploy --mode apply` -> APPLIED，已删除 `website-dist-20260605135229.tgz` 与 `deploy-website-20260605135229.sh`，保留 `task.md`、`execution-log.md`、`ci-cd-evidence.md`。
