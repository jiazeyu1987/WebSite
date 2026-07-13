# Win7 客户端未看到附件黄色边框修复排查

## Task Goal

排查并修复“本地已修复展厅附件产品黄色边框，但 Win7 客户端仍未看到”的问题。最新用户要求改为本地闭环：本地验证、本地手动发布展厅，并将 Win7 客户端指向本机，不操作正式服或测试服。

## Milestones

- [x] 创建任务记录并读取启动门禁。
- [x] 定位 Win7 客户端当前访问的展厅地址与版本。
- [x] 对比当前发布包 / dist 是否包含 `b16084a` 黄色边框修复。
- [x] 本地手动发布展厅静态包并启动本机展厅服务。
- [x] 将 Win7 客户端默认访问地址指向本机。
- [x] 使用 Win7 客户端或同源真实页面验证附件产品黄色边框可见。
- [x] 记录证据并完成收尾。

## Expected Verification

- 明确 Win7 客户端加载本机地址与资源版本。
- 本机展厅静态资源包含取消卡片 `clip-path`、通过 `left/top/width/height` 内缩表达 item 间距的修复。
- 附件产品在 Win7 客户端或同源真实页面中能看到黄色外框；普通产品不显示黄色外框。

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否；本轮目标是确认实际加载版本和发布链路，不用前端兜底掩盖版本问题。
- `是否从根因和长期维护角度解决`：是；从客户端指向、发布包、静态资源和缓存链路定位。
- `是否存在临时补丁或绕过`：否。

## 经验门禁

- PowerShell / Windows shell：已读取 `docs/powershell-memory.md`；中文读写使用显式 UTF-8，不用 Bash heredoc，不用 `&&`。
- 发布 / 服务器 / Win7 客户端运行态：后续涉及服务器状态、发布、备份或正式服写入前，必须先读取 `docs/server-access.md`、`docs/release-backup-restore.md` 以及维护仓库发布门禁，并在 `execution-log.md` 记录 `experience-preflight`。
- Bug 回归闭环：已读取 `bug-regression-fix-loop`，需记录可复现症状、根因、验证证据。
- CI/CD / 发布链路：已读取 `ci-cd-environment-delivery`，不得伪造发布成功状态，不提交凭据。
- 登录 / 本机手动发布：已读取 `docs/login-access.md`；本机写入型发布验证使用 `测试租户/aoteman`，第一条登录相关命令必须先跑官方 `login-preflight.mjs`。

## Current Status

completed

## Verification Result

- PASS：本机 Website 源码已构建为 `dist/assets/index-uc1ut_NY.js` 与 `dist/assets/index-Dfm0d3FS.css`；CSS 不包含会裁剪黄色边框的 `clip-path: inset(...)`。
- PASS：本机 `http://127.0.0.1:4173/` 当前由 `D:/ProjectPackage/Website` 提供，不再误用 `Website-WindowsClient` 旧 Vite 服务。
- PASS：本机 Vite 已补齐 `/showroom/display` 代理，间距运行端配置接口在 4173 返回 200。
- PASS：本机手动发布后的 release 为 `20260713T121736Z-cdf9733a057e-a9f4a0972f80`。
- PASS：Playwright 真实打开本机 4173 并切入产品展柜，附件产品黄色边框可见，普通产品不显示黄色边框。
- PASS：Win7 native `Hall.exe` 默认指向本机 4173，启动日志确认本机 URL 加载 200。
