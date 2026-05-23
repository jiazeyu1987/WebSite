# Task: 将加载界面优化为无文案图标转圈

## Goal

将网站两个真实入口的初始加载界面统一优化为无可见文案的图标转圈样式；`/` 的 `medical-kiosk` 与 `/showroom` 的 `showroom-app` 在加载配置期间只显示图形化 spinner，不再渲染“正在加载”标题和说明文字。

## Scope

- `D:\ProjectPackage\Website\src\showroom-app.js`
- `D:\ProjectPackage\Website\src\showroom-app.css`
- `D:\ProjectPackage\Website\src\medical-kiosk.js`
- `D:\ProjectPackage\Website\src\medical-kiosk.css`
- `D:\ProjectPackage\Website\src\showroom-app.test.js`
- `D:\ProjectPackage\Website\src\medical-kiosk.test.js`
- `D:\ProjectPackage\Website\doc\tasks\20260524-loading-icon-spinner\**`

## Non-Scope

- 不修改错误态、空态、详情页排版或运行时状态提示
- 不修改后端接口契约、数据源或 release runtime 逻辑
- 不新增 fallback、占位业务文案或静默降级

## Previous Task Check

- 已检查前序同仓任务：`D:\ProjectPackage\Website\doc\tasks\20260524-kiosk-remove-gallery-top-gap\task.md`
- 前序任务状态：`Completed`
- 不阻塞本次加载态视觉优化

## Workspace Boundary Check

- 当前工作区存在与本任务无关的未提交改动：
  - `D:\ProjectPackage\Website\doc\tasks\20260524-mobile-touch-product-scroll-check\**`
  - `D:\ProjectPackage\Website\doc\tasks\20260524-product-page-vertical-scroll-check\**`
- 本任务仅修改加载态相关源码、测试和本任务文档，不回退、不顺带提交无关文件

## Milestones

1. 建立任务文档、执行日志与前端证据文档，记录 BDD 场景与验证计划。
2. 先补单测 RED，锁定两个入口加载态仅显示 spinner、无可见文案。
3. 最小改动实现 `showroom-app` 与 `medical-kiosk` 的统一 icon spinner 加载界面。
4. 完成定向 Vitest 回归与生产构建。
5. 更新任务状态、执行 closeout preview，并按规范单独提交本任务。

## Expected Verification

- `npx vitest run src/showroom-app.test.js src/medical-kiosk.test.js`
- `npm run build`
- 本地代码检查：确认加载态 DOM 仅保留 spinner 和无障碍标签，不再渲染可见标题/说明文案

## Current Status

Completed

- Completed work:
  - 已读取 `D:\ProjectPackage\Int\IntPP\FRONTEND_STYLE.md` 共享前端基线。
  - 已定位真实入口：`/` -> `medical-kiosk`，`/showroom` -> `showroom-app`。
  - 已确认当前两个入口的加载态都使用标题加段落文案。
  - 已新增两个入口的 RED 单测，锁定“只显示 spinner、无可见文字”的行为约束。
  - 已将 `showroom-app` 与 `medical-kiosk` 的初始加载态改为纯图形 spinner，并保留 `role="status"` 与 `aria-label`。
  - 已完成 `npx vitest run src/showroom-app.test.js src/medical-kiosk.test.js` 回归，34 个测试全部通过。
  - 已完成 `npm run build` 生产构建验证。
  - 已完成 frontend evidence 校验，并按 closeout cleanup 规则清理 `frontend-feature-evidence.md` 附属文档。
- Remaining blockers:
  - 无

## Cleanup Candidates

- 已执行并清理：`doc/tasks/20260524-loading-icon-spinner/frontend-feature-evidence.md`
