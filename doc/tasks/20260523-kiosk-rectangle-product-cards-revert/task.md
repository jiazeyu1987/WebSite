# Task: Kiosk 非首页产品卡片恢复长方形方案

## Goal

将根路径 `D:\ProjectPackage\Website` 的 `medical-kiosk` 非首页展厅产品卡片从当前正方形回退到原来的长方形方案，并恢复手机竖屏下的 4 列 gallery 布局；首页 `data-home-company-entry-card` 主视觉继续保持现状不变。

## Scope

- `D:\ProjectPackage\Website\src\medical-kiosk.css`
- `D:\ProjectPackage\Website\src\medical-kiosk.test.js`
- `D:\ProjectPackage\Website\tests\kiosk-gallery.spec.js`
- `D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-rectangle-product-cards-revert\**`

## Non-Scope

- 不修改 `D:\ProjectPackage\Website\src\medical-kiosk.js`
- 不修改 `/showroom`
- 不修改 `V0\*` 原型目录
- 不修改公司详情、产品详情和后端契约
- 不新增 fallback、mock 成功路径或静默降级

## Previous Task Check

- 已检查前序同仓任务：`D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-square-product-cards\task.md`
- 该任务状态为 `Blocked`
- 已补记：2026-05-23 用户已明确撤回正方形方案，要求恢复长方形
- 影响：前序任务不再是目标交付状态；本次回退任务可以继续执行，但真实路径联调仍可能受同一 release runtime 阻塞影响

## Workspace Boundary Check

- 当前工作区与本任务直接相关的改动：
  - `D:\ProjectPackage\Website\src\medical-kiosk.css`
  - `D:\ProjectPackage\Website\src\medical-kiosk.test.js`
  - `D:\ProjectPackage\Website\tests\kiosk-gallery.spec.js`
  - `D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-square-product-cards\**`
- 当前工作区存在与本任务无关的未提交目录：
  - `D:\ProjectPackage\Website\doc\tasks\20260523-showroom-home-product-access-check\**`
- 本任务不会修改或提交无关目录

## Milestones

1. 建立回退任务文档并记录 BDD 场景。
2. 先将测试改为重新要求长方形卡片与手机 4 列，并完成 RED。
3. 仅回退 `medical-kiosk.css` 到原长方形卡片布局。
4. 完成 Vitest、Playwright、build、真实路径检查与证据回写。
5. 根据验证结果决定是否提交；若 live runtime 仍阻塞，则明确报告并不提交。

## Expected Verification

- `npm test -- --run src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js`
- `npm run build`
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260523-kiosk-rectangle-product-cards-revert/frontend-feature-evidence.md`
- Playwright 真实路径检查：`http://127.0.0.1:4174/`

## Milestone Status

### Milestone 1

- Status: Completed
- Completed work:
  - 已创建回退任务目录、执行日志与前端证据骨架。
  - 已确认本次请求是撤回当前未提交的正方形方案，恢复原长方形卡片布局。
  - 已确认首页 hero 继续保持现状，不属于本次回退范围。
- Verification evidence:
  - `D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-rectangle-product-cards-revert\task.md`
  - `D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-rectangle-product-cards-revert\execution-log.md`
  - `D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-rectangle-product-cards-revert\frontend-feature-evidence.md`
- Remaining blockers:
  - None.

### Milestone 2

- Status: Completed
- Completed work:
  - 已将 `src/medical-kiosk.test.js` 与 `tests/kiosk-gallery.spec.js` 的目标状态改回“长方形 + 手机 4 列”。
  - 已完成 RED 复现，确认当前卡片仍是 1:1 且手机仍为 3 列。
- Verification evidence:
  - `npm test -- --run src/medical-kiosk.test.js` -> FAIL
  - `npx playwright test tests/kiosk-gallery.spec.js --grep "gallery arrows switch showrooms and the card region scrolls internally|mobile non-home gallery restores four rectangular product cards and still opens detail"` -> FAIL
- Remaining blockers:
  - None.

### Milestone 3

- Status: Completed
- Completed work:
  - 已仅回退 `src/medical-kiosk.css`，恢复非首页产品卡片原长方形方案。
  - 已恢复手机竖屏 `<=760px` 下的 4 列 gallery 布局。
  - 已恢复卡片内部图片区与底部标题覆盖布局。
- Verification evidence:
  - `D:\ProjectPackage\Website\src\medical-kiosk.css`
- Remaining blockers:
  - None.

### Milestone 4

- Status: Completed
- Completed work:
  - 已完成 `medical-kiosk` 单测回归。
  - 已完成 `kiosk-gallery` / `kiosk-detail` Playwright 回归。
  - 已完成 `vite build`。
  - 已完成真实路径 `http://127.0.0.1:4174/` 检查与 `/showroom/release/current` 探测。
- Verification evidence:
  - `npm test -- --run src/medical-kiosk.test.js` -> PASS
  - `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js` -> PASS
  - `npm run build` -> PASS
  - Playwright real-path snapshot: `loadState="ready"`
  - `GET http://127.0.0.1:48081/showroom/release/current` -> `200`
- Remaining blockers:
  - None.

### Milestone 5

- Status: Completed
- Completed work:
  - 已完成前端证据校验。
  - 已执行 `task-closeout-cleanup` 预览；当前仅保留预览结果，未应用清理。
  - 已确认本任务已满足提交前验证条件。
- Verification evidence:
  - `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260523-kiosk-rectangle-product-cards-revert/frontend-feature-evidence.md`
  - `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260523-kiosk-rectangle-product-cards-revert --mode preview`
- Remaining blockers:
  - None.

## Current Status

- Status: Completed
- Completed work:
  - 已完成回退任务文档、BDD/TDD 记录与前端证据骨架。
  - 已将非首页产品卡片恢复为原长方形方案。
  - 已恢复手机竖屏下的 4 列 gallery 布局。
  - 已完成本地回归、build 和真实路径检查。
  - 已完成前端证据校验与 closeout preview。
- Remaining blockers:
  - None.

## Final Verification Result

- PASS: `npm test -- --run src/medical-kiosk.test.js`
- PASS: `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js`
- PASS: `npm run build`
- PASS: `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260523-kiosk-rectangle-product-cards-revert/frontend-feature-evidence.md`
- PASS: Playwright 真实路径 `http://127.0.0.1:4174/` 返回 `loadState="ready"`，未进入错误屏
- PASS: `GET http://127.0.0.1:48081/showroom/release/current` 返回 `200` 和有效 release 元数据
- PASS: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260523-kiosk-rectangle-product-cards-revert --mode preview`
