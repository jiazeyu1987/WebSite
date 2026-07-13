# Execution Log

BDD: Win7 客户端加载已修复展厅资源 -> Given Website 源码已提交附件黄色边框间距修复, When Win7 客户端打开实际配置的展厅地址, Then 客户端加载的静态资源必须包含该修复，附件产品显示黄色外框，普通产品不显示黄色外框。

GREEN: bootstrap-preflight -> PASS, 已按 UTF-8 读取 IntRuoyi `docs/experience-index.md` 与 `docs/powershell-memory.md`，并读取 bug regression / CI-CD 技能门禁。

GREEN: experience-preflight -> PASS, 已读取 server-access、release-backup-restore、维护仓发布经验与发布执行清单；当前只执行本机和正式服 HTTP 只读排查，不执行服务器写入、发布、重启、备份或恢复。

GREEN: prod-static-readonly-check -> PASS, 正式服 `http://172.30.30.57:8083/` 返回旧静态资源 `/assets/index-CD8Xd55W.js` 与 `/assets/index-B-Avca17.css`。

RED: prod-css-has-yellow-border-fix -> FAIL, 正式服旧 CSS `index-B-Avca17.css` 仍包含 `clip-path: inset(...)` 与旧间距裁剪模式，因此附件产品黄色边框仍会被裁掉。

GREEN: local-dist-has-yellow-border-fix -> PASS, 本机 `dist` 为 `/assets/index-uc1ut_NY.js` 与 `/assets/index-Dfm0d3FS.css`，新 CSS 不包含 `clip-path: inset(...)`，保留 `#f2b600` 黄色边框样式。

BLOCKER: prod-website-publish-authorization -> 正式服写入 / 发布需要用户明确授权；在授权前不执行服务器发布、重启或写入。

REQUEST: 用户最新要求“现在本地验证，本地手动发布展厅，然后指向本地”。

BDD: 本地手动发布后 Win7 指向本机 -> Given Website 本机源码已包含附件黄色边框修复, When 本地手动发布展厅静态包并将 Win7 客户端启动地址指向本机, Then Win7 客户端加载本机资源，附件产品黄色外框可见，普通产品不显示黄色外框。

GREEN: local-experience-preflight -> PASS, 已读取 IntRuoyi/Website 项目规则、PowerShell 编码门禁、发布/服务器/登录门禁、维护仓发布经验与 Playwright/CI-CD/bug 回归技能；本轮只执行本机发布与本机 Win7 指向验证。

GREEN: local-manual-publish -> PASS, 本机手动发布展厅成功，当前 release 为 `20260713T121736Z-cdf9733a057e-a9f4a0972f80`。

GREEN: local-website-source -> PASS, 4173 端口已切换为 `D:/ProjectPackage/Website` Vite 服务，避免继续加载 `Website-WindowsClient` 旧源码。

RED: local-runtime-settings-proxy -> FAIL, 切换到 `D:/ProjectPackage/Website` 后，`/showroom/display/runtime-client-settings` 缺少 Vite 代理并返回 404。

GREEN: local-runtime-settings-proxy -> PASS, `vite.config.js` 新增 `/showroom/display` 代理，`npm test -- --run src/vite-config.test.js` 通过，4173 runtime settings 接口返回 200。

GREEN: local-yellow-border-e2e -> PASS, Playwright 打开本机 4173 并切入首个展柜，附件产品卡黄色边框 `2px solid rgb(242, 182, 0)` 且 `clip-path=none`，普通产品不是黄色边框。

GREEN: win7-local-smoke -> PASS, 打包后的 Win7 native `Hall.exe` 无参数启动，日志记录 `startup_url` 和 `load_end` 均为 `http://127.0.0.1:4173/`。

GREEN: win7-local-smoke-after-proxy -> PASS, 重启本机 4173 和 `Hall.exe` 后仍默认访问本机地址，页面进入首页内容态，未再出现 runtime settings 404。
