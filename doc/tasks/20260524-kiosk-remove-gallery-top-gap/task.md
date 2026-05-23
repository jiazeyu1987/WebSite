# Task: 移除 Kiosk 展厅页顶部空白区

## Goal

修复根路径 `medical-kiosk` 展厅 gallery 视图顶部的大块空白区；切换到任一展厅后，标题栏下方不再保留空白占位，产品卡片区与右侧讲解区应直接从标题栏下方开始布局。

## Scope

- `D:\ProjectPackage\Website\src\medical-kiosk.js`
- `D:\ProjectPackage\Website\src\medical-kiosk.css`
- `D:\ProjectPackage\Website\tests\kiosk-gallery.spec.js`
- `D:\ProjectPackage\Website\doc\tasks\20260524-kiosk-remove-gallery-top-gap\**`

## Non-Scope

- 不修改产品详情页字段、公司详情页和 `/showroom`
- 不修改后端接口契约或 release 同步逻辑
- 不新增 fallback、占位内容或静默降级

## Previous Task Check

- 已检查前序同仓任务：`D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-hall-switch-default-first-product-narration\task.md`
- 前序任务状态：`Completed`
- 不阻塞本次布局修复

## Workspace Boundary Check

- 当前工作区存在与本任务无关的未提交改动：
  - `D:\ProjectPackage\Website\src\medical-kiosk.js`
  - `D:\ProjectPackage\Website\src\medical-kiosk.test.js`
  - `D:\ProjectPackage\Website\tests\kiosk-detail.spec.js`
  - `D:\ProjectPackage\Website\tests\kiosk-gallery.spec.js`
  - `D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-hall-switch-default-first-product-narration\**`
  - `D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-square-product-cards\**`
  - `D:\ProjectPackage\Website\doc\tasks\20260523-showroom-home-product-access-check\**`
- 本任务只会在必要文件中叠加最小改动，不会回退或顺带提交无关变更。

## Milestones

1. 建立任务文档与执行日志，明确“标题栏下不留 gallery 空白区”的 BDD 场景。
2. 先补 Playwright RED，锁定 gallery 首行卡片必须紧贴标题栏下方进入可视区域。
3. 仅在 `medical-kiosk` gallery 布局层做最小修复，移除空白占位。
4. 完成定向回归、构建与本地页面检查。
5. 更新任务状态并执行 closeout preview。

## Expected Verification

- `npx playwright test tests/kiosk-gallery.spec.js --config doc/tasks/20260524-kiosk-remove-gallery-top-gap/playwright-4177.config.js --grep "does not leave an empty band beneath the header when a hall gallery is active"`
- `npm run build`
- 本地页面检查：确认展厅标题栏下方不再出现大块空白区

## Current Status

Completed

- Completed work:
  - 已确认前序同仓任务已完成。
  - 已定位当前页面主布局位于 `src\medical-kiosk.js` / `src\medical-kiosk.css`。
  - 已通过本地真实页面量测确认问题只出现在部分展厅，根因是 `kiosk-shell` 三个 grid 子元素只对应了两行模板。
  - 已在 `tests\kiosk-gallery.spec.js` 增加针对展厅 gallery 顶部空白带的 Playwright 回归。
  - 已将 `kiosk-shell` 布局改为显式三行，让空的 runtime 状态区不再挤占主内容行。
  - 已完成定向 Playwright 回归、生产构建，以及真实页面 `神经介植入展厅` 间距复核。
- Remaining blockers:
  - 无

## Cleanup Candidates

- `doc/tasks/20260524-kiosk-remove-gallery-top-gap/playwright-4177.config.js`
