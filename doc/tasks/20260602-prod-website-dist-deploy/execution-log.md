# 执行日志

BDD: 正式 Website 静态资源更新 -> Given 本地 Website dist 已包含新 kiosk bundle / When 将 dist 部署到正式服务器 `172.30.30.57:8083` / Then 正式首页必须引用新 bundle 且旧 bundle 不再作为入口脚本返回。

BDD: 正式 Website 发布可回滚 -> Given 正式服务器已有旧 Website 静态目录 / When 发布新 dist 前 / Then 必须生成发布前备份目录，便于按目录切换回滚。

BDD: 桌面端根路径恢复上次展柜 -> Given 用户在 Website 根路径 kiosk 进入某个展柜 / When 桌面端 WebView 或浏览器重新打开根路径 / Then kiosk 必须恢复到上次展柜页，而不是默认回到首页。

INFO: 用户已明确授权“把 Website 里面的 dist 部署到正式服务器”。

INFO: 本次不采用 EXE 热补丁，不修改数据库、不发布后端、不发布管理端前端。

INFO: 正式 `http://172.30.30.57:8083/` 发布前首页引用旧 bundle `/assets/index-D1mSjGO0.js`。

INFO: 正式服务器 Website 容器为 `intruoyi-website`，运行目录为 `/opt/intruoyi/runtime/website/dist`。

BLOCKER-AVOIDED: 本地 `dist/assets/index-CIRIEB37.js` 未包含根路径 kiosk 的 `medical-kiosk-last-opened-hall-slot` 记忆逻辑；若直接部署会换 bundle 但不能解决“EXE 重新打开回首页”。本任务先按 BDD/TDD 补齐当前主线代码并重新构建 dist。

RED: `npm test -- --run src/medical-kiosk.test.js -t "restores the last opened hall across remounts by stable hall key"` -> FAIL, remount 后 `data-active-category-id` 为 `home`，预期 `neurology`。

GREEN: `npm test -- --run src/medical-kiosk.test.js -t "restores the last opened hall across remounts by stable hall key"` -> PASS。

GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS，41 个 medical kiosk 单元测试通过。

GREEN: `npm run build` -> PASS，生成 `dist/assets/index-Bl4Llfeh.js`，本地 SHA256 `1A7437B140E4B71079C2478E03677A9364B096DEEC04EC8DA1C20AB30B433CEB`。

GREEN: `npx playwright test tests/kiosk-last-opened-hall.spec.js` -> PASS，根路径真实页面切换到 `neurology` 后刷新仍恢复到 `neurology`；从产品详情刷新后恢复展柜页而非产品详情页。

DEPLOY: 创建本地压缩包 `doc/tasks/20260602-prod-website-dist-deploy/website-dist-20260602175632.tgz`。

DEPLOY: 远端 staging `/opt/intruoyi/runtime/website.dist-staging-20260602175632` 校验通过，`index.html` 引用 `/assets/index-Bl4Llfeh.js`，远端 SHA256 与本地一致。

DEPLOY: 正式切换完成，旧 dist 移动到 `/opt/intruoyi/runtime/website.dist-backup-20260602175632`，新 dist 移动到 `/opt/intruoyi/runtime/website/dist`，并执行 `docker compose up -d --force-recreate website`。

GREEN: `curl http://172.30.30.57:8083/` -> PASS，首页引用 `/assets/index-Bl4Llfeh.js`，不再引用 `/assets/index-D1mSjGO0.js`。

GREEN: `curl -I http://172.30.30.57:8083/assets/index-Bl4Llfeh.js` -> PASS，HTTP 200，`Content-Type: application/javascript`，`Content-Length: 99822`。

GREEN: `curl http://172.30.30.57:8083/assets/index-Bl4Llfeh.js | rg "medical-kiosk-last-opened-hall"` -> PASS。

GREEN: `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc\tasks\20260602-prod-website-dist-deploy\frontend-feature-evidence.md` -> PASS。

GREEN: `python C:\Users\BJB110\.codex\skills\ci-cd-environment-delivery\scripts\validate_cicd_environment.py --evidence doc\tasks\20260602-prod-website-dist-deploy\ci-cd-evidence.md` -> PASS。

CLEANUP: `task_closeout.py --task-id 20260602-prod-website-dist-deploy --mode preview` -> READY，仅删除临时 `website-dist-20260602175632.tgz`。

CLEANUP: `task_closeout.py --task-id 20260602-prod-website-dist-deploy --mode apply` -> APPLIED，已删除临时 `website-dist-20260602175632.tgz`，保留 `task.md`、`execution-log.md`、`frontend-feature-evidence.md`、`ci-cd-evidence.md`。

CLEANUP: `task_closeout.py --task-id 20260602-prod-website-dist-deploy --mode preview` -> READY，delete none，blocked none，warnings none。
