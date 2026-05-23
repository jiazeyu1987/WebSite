# Task: 将加载图标固定到整屏中心

## Goal

将网站两个真实入口的加载图标固定到整个屏幕的视觉中心，不受横屏、竖屏、外层布局分栏、内容容器 padding 或卡片面板影响；`/` 的 `medical-kiosk` 与 `/showroom` 的 `showroom-app` 在 `loading` 状态下都应将 spinner 显示在整屏正中。

## Scope

- `D:\ProjectPackage\Website\src\showroom-app.css`
- `D:\ProjectPackage\Website\src\showroom-app.test.js`
- `D:\ProjectPackage\Website\src\medical-kiosk.css`
- `D:\ProjectPackage\Website\src\medical-kiosk.test.js`
- `D:\ProjectPackage\Website\doc\tasks\20260524-loading-screen-center\**`

## Non-Scope

- 不修改 spinner 图形本身
- 不修改 ready/error/empty 视图文案与交互
- 不修改接口契约、数据加载流程或 runtime 发布逻辑
- 不新增 fallback、mock 或兼容分支

## Previous Task Check

- 已检查前序同仓任务：`D:\ProjectPackage\Website\doc\tasks\20260524-loading-icon-spinner\task.md`
- 前序任务状态：`Completed`
- 不阻塞本次“整屏居中”修正

## Workspace Boundary Check

- 当前工作区存在与本任务无关的未提交改动：
  - `D:\ProjectPackage\Website\doc\tasks\20260524-mobile-touch-product-scroll-check\**`
  - `D:\ProjectPackage\Website\doc\tasks\20260524-product-page-vertical-scroll-check\**`
- 本任务仅修改 loading 居中相关样式、测试与任务文档，不回退或顺带提交无关文件

## Milestones

1. 建立任务文档、执行日志与前端证据文档，记录“整屏中心”BDD 场景。
2. 先补 RED 测试，锁定 loading 容器必须脱离内容布局并覆盖整屏。
3. 最小改动修正两个真实入口的 loading CSS，使 spinner 在横竖屏都位于整屏中心。
4. 完成定向 Vitest 回归与生产构建。
5. 更新任务状态并执行 closeout preview。

## Expected Verification

- `npx vitest run src/showroom-app.test.js src/medical-kiosk.test.js`
- `npm run build`
- 代码检查：loading 容器使用整屏覆盖定位并居中 spinner

## Current Status

Completed

- Completed work:
  - 已确认上一个 spinner 改造任务已完成。
  - 已定位当前两个 loading 容器的样式入口与测试入口。
  - 已将 loading 测试升级为整屏覆盖断言，锁定 `fixed + inset 0 + grid center` 的布局要求。
  - 已将 `/showroom` 与 `/` 的 loading 容器改为脱离内容流的整屏固定层，使 spinner 不受横竖屏和外层布局影响。
  - 已完成 `npx vitest run src/showroom-app.test.js src/medical-kiosk.test.js` 回归，34 个测试全部通过。
  - 已完成 `npm run build` 生产构建验证。
  - 已完成 frontend evidence 校验，并按 closeout cleanup 规则清理 `frontend-feature-evidence.md` 附属文档。
  - 已根据用户实测反馈补充垂直居中回归，确认 loading 容器使用 `flex` 而不是 `grid` 进行整屏居中。
  - 已补充并校验 `bug-regression-evidence.md`，随后按 closeout cleanup 规则清理该附属文档。
- Remaining blockers:
  - 无

## Cleanup Candidates

- `doc/tasks/20260524-loading-screen-center/bug-regression-evidence.md`
