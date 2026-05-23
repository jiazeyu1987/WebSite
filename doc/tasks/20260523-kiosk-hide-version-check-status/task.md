# Task: 隐藏展厅页版本检查提示并保留自动更新

## Goal

移除展厅页顶部版本检查相关提示在主界面中的展示，不再把“正在检查新版本”等自动更新过程文案渲染到页面可视区域；当 release 变化时，仍按既有运行时逻辑自动拉取、安装并切换。

## Scope

- `D:\ProjectPackage\Website\src\medical-kiosk.js`
- `D:\ProjectPackage\Website\src\medical-kiosk.test.js`
- `D:\ProjectPackage\Website\src\showroom-app.js`
- `D:\ProjectPackage\Website\src\showroom-app.test.js`
- `D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-hide-version-check-status\**`

## Non-Scope

- 不修改 release 拉取、安装、激活 contract
- 不新增 fallback、兼容分支或 mock 成功路径
- 不改动其他页面的布局与文案

## Previous Task Check

- 已检查最近任务：`D:\ProjectPackage\Website\doc\tasks\20260523-website-fupan-memory\task.md`
- 前序任务状态：`Completed`
- 不阻塞本次修复

## Milestones

- [x] M1：建立任务文档，确认前序任务状态与前端样式约束。
- [x] M2：补充回归测试，明确“检查中不展示状态提示，但错误仍可见”的预期。
- [x] M3：最小化修改运行时状态渲染逻辑，保留自动更新能力。
- [x] M4：完成验证、补齐证据并更新任务状态。

## Expected Verification

- `npm test -- showroom-app.test.js medical-kiosk.test.js`
- `npm run build`
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260523-kiosk-hide-version-check-status/frontend-feature-evidence.md`
- `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260523-kiosk-hide-version-check-status/bug-regression-evidence.md`

## Current Status

Completed

- Completed work:
  - 已定位“正在检查新版本”来源于 `src/showroom-release-runtime.js` 的启动状态回调。
  - 已确认可视渲染点位在 `src\medical-kiosk.js` 与 `src\showroom-app.js`。
  - 已读取 `D:\ProjectPackage\Int\IntPP\FRONTEND_STYLE.md`，本次不做额外视觉改版。
  - 已为 `showroom-app` 与 `medical-kiosk` 补充回归测试，覆盖“信息型状态隐藏、错误型状态保留”的预期。
  - 已将运行时状态渲染收敛为仅展示错误型状态，不再把检查、下载、校验与当前版本提示渲染到页面。
  - 已补齐 `medical-kiosk` ready 态下的状态区域同步，确保后台更新失败仍能显式暴露。
  - 已完成定向 Vitest 回归、生产构建，以及基于真实后端的 Playwright 冷启动 + 刷新验证。
- Remaining blockers:
  - 无
