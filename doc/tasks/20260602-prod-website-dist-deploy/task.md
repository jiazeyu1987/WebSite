# 20260602-prod-website-dist-deploy

## 任务目标

在用户明确授权下，将本机 `D:\ProjectPackage\Website\dist` 静态产物部署到正式服务器 `172.30.30.57:8083`，让桌面端 WebView 加载正式远端网页时使用包含“记住上次展柜”的新 Website bundle。

## 部署范围

- 目标服务器：`172.30.30.57`
- 目标入口：`http://172.30.30.57:8083/`
- 本地工件：`D:\ProjectPackage\Website\dist`
- 允许动作：只替换正式服务器 Website 静态资源目录，并保留发布前远端备份。
- 禁止动作：不修改数据库、不发布后端、不发布管理端前端、不修改 EXE、不注入热补丁、不切换或改写受保护展厅媒体配置。

## 里程碑

1. 记录任务档案，确认本地 dist 和远端当前 bundle。
2. 确认当前本地 dist 是否包含“记住上次展柜”的根路径 kiosk 逻辑；如缺失，先按 BDD/TDD 补齐并重新构建。
3. 只读确认正式服务器 Website 运行目录、当前静态资源目录和备份位置。
4. 上传本地 dist 到正式服务器临时发布目录。
5. 备份远端现有 Website 静态目录，并原子切换到新 dist。
6. 验证 `http://172.30.30.57:8083/` 返回新 bundle，关键资源 HTTP 200。
7. 运行收尾清理预览，记录最终状态。

## 预期验证

- 发布前正式首页引用旧 bundle，可确认当前状态。
- 发布后正式首页不再引用旧 bundle，并引用本地 `dist/assets` 中的新 bundle。
- 新 bundle 文件通过正式入口返回 HTTP 200。
- 远端保留发布前备份目录，可用于回滚。

## BDD 场景

BDD: 正式 Website 静态资源更新 -> Given 本地 Website dist 已包含新 kiosk bundle / When 将 dist 部署到正式服务器 `172.30.30.57:8083` / Then 正式首页必须引用新 bundle 且旧 bundle 不再作为入口脚本返回。

BDD: 正式 Website 发布可回滚 -> Given 正式服务器已有旧 Website 静态目录 / When 发布新 dist 前 / Then 必须生成发布前备份目录，便于按目录切换回滚。

BDD: 桌面端根路径恢复上次展柜 -> Given 用户在 Website 根路径 kiosk 进入某个展柜 / When 桌面端 WebView 或浏览器重新打开根路径 / Then kiosk 必须恢复到上次展柜页，而不是默认回到首页。

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否。
- `是否从根因和长期维护角度解决`：是，本次按正式静态资源部署解决 WebView 加载远端旧 bundle 的根因。
- `是否存在临时补丁或绕过`：否。
- `是否修改数据库或受保护展厅媒体配置`：否。

## 当前状态

已完成。

## Current Status

completed

## 发现与调整

- 本地 `main` 当前 HEAD 为 `4227e6b 任务: 支持主区域左右滑动切换展厅`，`dist/assets/index-CIRIEB37.js` 未包含 `bc9e335 任务: 恢复桌面端上次展柜` 的根路径 kiosk 记忆逻辑。
- 为保证正式部署解决真实问题，本任务先将 `bc9e335` 的目标行为按当前 `main` 代码重新补齐、重新验证并重新构建，再执行正式服务器静态资源替换。

## 完成记录

- 已在当前主线补齐根路径 kiosk 的 `medical-kiosk-last-opened-hall` 持久化逻辑，按展柜稳定 key 恢复上次打开的展柜。
- 已重新构建 Website dist，新入口 bundle 为 `/assets/index-Bl4Llfeh.js`。
- 已将新 dist 部署到正式服务器 `172.30.30.57:8083`，并只重建 `intruoyi-website` 容器。
- 旧正式 dist 已保留为 `/opt/intruoyi/runtime/website.dist-backup-20260602175632`。

## 最终验证

- `npm test -- --run src/medical-kiosk.test.js` -> PASS。
- `npx playwright test tests/kiosk-last-opened-hall.spec.js` -> PASS。
- `npm run build` -> PASS，生成 `dist/assets/index-Bl4Llfeh.js`。
- `curl http://172.30.30.57:8083/` -> PASS，首页引用 `/assets/index-Bl4Llfeh.js`。
- `curl -I http://172.30.30.57:8083/assets/index-Bl4Llfeh.js` -> PASS，HTTP 200 `application/javascript`。
- 远端 JS 内容验证 -> PASS，包含 `medical-kiosk-last-opened-hall`。

## Cleanup Keep

- `doc/tasks/20260602-prod-website-dist-deploy/frontend-feature-evidence.md`
- `doc/tasks/20260602-prod-website-dist-deploy/ci-cd-evidence.md`
