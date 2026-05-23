# Task: Kiosk 切展厅后右栏默认显示首个产品讲解

## Goal

修复根路径 `medical-kiosk` 展厅切换后的默认讲解行为：每次切换到新的展厅时，右侧讲解栏默认显示当前展厅第一个产品的介绍文字，而不是继续显示展厅简介或空白提示。

## Scope

- `D:\ProjectPackage\Website\src\medical-kiosk.js`
- `D:\ProjectPackage\Website\src\medical-kiosk.test.js`
- `D:\ProjectPackage\Website\tests\kiosk-gallery.spec.js`
- `D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-hall-switch-default-first-product-narration\**`

## Non-Scope

- 不修改 `D:\ProjectPackage\Website\src\medical-kiosk.css`
- 不修改产品详情页字段映射、公司详情页或 `/showroom`
- 不修改后端接口契约
- 不新增 fallback、mock 成功路径或静默降级

## Previous Task Check

- 已检查前序同仓任务：`D:\ProjectPackage\Website\doc\tasks\20260523-website-fupan-memory\task.md`
- 前序任务状态：`Completed`
- 不阻塞本次 bug 修复

## Workspace Boundary Check

- 当前工作区存在与本任务无关的未提交任务目录：
  - `D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-square-product-cards\**`
  - `D:\ProjectPackage\Website\doc\tasks\20260523-showroom-home-product-access-check\**`
- 本任务不会修改或提交以上无关目录

## Milestones

1. 建立任务文档、执行日志和 bug 证据骨架，记录 BDD 场景与验证目标。
2. 先补 Vitest 与 Playwright RED，用例锁定“切展厅后右栏默认显示首个产品讲解”。
3. 仅在 `medical-kiosk` 展厅页默认选中逻辑中做最小修复。
4. 完成定向回归、build、真实路径检查与证据回写。
5. 执行 `task-closeout-cleanup` preview，并根据验证结果决定是否提交。

## Expected Verification

- `npm test -- --run src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js --config doc/tasks/20260523-kiosk-hall-switch-default-first-product-narration/playwright-4175.config.js`
- `npm run build`
- Playwright 真实路径检查：`http://127.0.0.1:4174/`
- `python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-hall-switch-default-first-product-narration\bug-regression-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260523-kiosk-hall-switch-default-first-product-narration --mode preview`

## Milestone Status

### Milestone 1

- Status: Completed
- Completed work:
  - 已创建 repo-local 任务目录。
  - 已确认前序同仓任务已完成。
  - 已建立 `task.md`、`execution-log.md`、`bug-regression-evidence.md` 骨架。
- Verification evidence:
  - `D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-hall-switch-default-first-product-narration\task.md`
  - `D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-hall-switch-default-first-product-narration\execution-log.md`
  - `D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-hall-switch-default-first-product-narration\bug-regression-evidence.md`
- Remaining blockers:
  - None.

### Milestone 2

- Status: Completed
- Completed work:
  - 已在 `src/medical-kiosk.test.js` 增加切展厅后默认显示首个产品讲解的单测。
  - 已在 `tests/kiosk-gallery.spec.js` 增加真实浏览器路径回归。
  - 已发现 `tests/kiosk-detail.spec.js` 中存在与新行为冲突的旧断言，并已纳入回归修正范围。
- Verification evidence:
  - `npm test -- --run src/medical-kiosk.test.js -t "defaults the narration panel to the first product when switching halls"` -> FAIL
  - `npx playwright test tests/kiosk-gallery.spec.js --config doc/tasks/20260523-kiosk-hall-switch-default-first-product-narration/playwright-4175.config.js --grep "defaults the narration panel to the first product when switching halls"` -> FAIL
- Remaining blockers:
  - None.

### Milestone 3

- Status: Completed
- Completed work:
  - 已仅修改 `src/medical-kiosk.js` 的 `resolveReadyViewData`。
  - 已让 `gallery` 右栏在未显式打开产品详情时，默认取当前展厅第一个产品的讲解文案。
  - 未修改公司页、产品详情页、样式文件与后端契约。
- Verification evidence:
  - `D:\ProjectPackage\Website\src\medical-kiosk.js`
- Remaining blockers:
  - None.

### Milestone 4

- Status: Completed
- Completed work:
  - 已完成 `medical-kiosk` 全量单测回归。
  - 已完成 `kiosk-gallery` 与 `kiosk-detail` Playwright 回归。
  - 已完成 `vite build`。
  - 已用 Playwright 直连本地真实入口 `http://127.0.0.1:4174/` 验证切展厅后的右栏文案。
- Verification evidence:
  - `npm test -- --run src/medical-kiosk.test.js` -> PASS
  - `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js --config doc/tasks/20260523-kiosk-hall-switch-default-first-product-narration/playwright-4175.config.js` -> PASS
  - `npm run build` -> PASS
  - Playwright real path on `http://127.0.0.1:4174/` -> PASS
- Remaining blockers:
  - None.

### Milestone 5

- Status: Completed
- Completed work:
  - 已完成 bug 证据校验。
  - 已完成 `task-closeout-cleanup` preview。
  - 已完成 `task-closeout-cleanup` apply，清理 `bug-regression-evidence.md` 与临时 Playwright 端口配置。
- Verification evidence:
  - `python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-hall-switch-default-first-product-narration\bug-regression-evidence.md` -> PASS
  - `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260523-kiosk-hall-switch-default-first-product-narration --mode preview` -> PASS
  - `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260523-kiosk-hall-switch-default-first-product-narration --mode apply` -> PASS
- Remaining blockers:
  - None.

## Current Status

Completed

- 已完成任务文档初始化。
- 已完成 RED -> GREEN 修复闭环。
- 已确认根路径 kiosk 切换展厅后，右栏默认显示当前展厅首个产品讲解。
- 已完成定向与相关回归、构建，以及真实入口检查。
- 已完成 bug 证据校验与 closeout cleanup。
- Remaining blockers: None.

## Final Verification Result

- PASS: `npm test -- --run src/medical-kiosk.test.js`
- PASS: `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js --config doc/tasks/20260523-kiosk-hall-switch-default-first-product-narration/playwright-4175.config.js`
- PASS: `npm run build`
- PASS: `python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence D:\ProjectPackage\Website\doc\tasks\20260523-kiosk-hall-switch-default-first-product-narration\bug-regression-evidence.md`
- PASS: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260523-kiosk-hall-switch-default-first-product-narration --mode preview`
- PASS: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260523-kiosk-hall-switch-default-first-product-narration --mode apply`
- PASS: Playwright 真实路径 `http://127.0.0.1:4174/` 已验证切到首个展厅后右栏显示产品讲解 `这是一个探针,用来辅助医生治疗.`

## Cleanup Candidates

- `doc/tasks/20260523-kiosk-hall-switch-default-first-product-narration/bug-regression-evidence.md`
- `doc/tasks/20260523-kiosk-hall-switch-default-first-product-narration/playwright-4175.config.js`
