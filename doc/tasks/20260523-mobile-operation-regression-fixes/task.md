# Task: Mobile Operation Regression Fixes

## Goal

修复 `D:\ProjectPackage\Website` 前端移动端操作审查中发现的 3 个问题：

- `showroom` 详情页底部固定操作栏遮挡正文尾部内容
- `showroom` 语言切换按钮触控高度不足
- `kiosk` 讲解面板折叠/展开按钮触控高度不足

并补齐对应 Playwright 回归断言，按 BDD + 严格 TDD 完成闭环。

## Scope

- `D:\ProjectPackage\Website\src\showroom-app.css`
- `D:\ProjectPackage\Website\src\medical-kiosk.css`
- `D:\ProjectPackage\Website\tests\showroom-app.spec.js`
- `D:\ProjectPackage\Website\tests\kiosk-gallery.spec.js`
- `D:\ProjectPackage\Website\doc\tasks\20260523-mobile-operation-regression-fixes\**`

## Non-Scope

- 不修改 `IntRuoyi` 或其他关联仓库
- 不新增 fallback、兼容分支或 mock 成功路径
- 不扩展与本次 3 个移动端问题无关的视觉重做

## Previous Task Check

- 已检查上一个任务：`D:\ProjectPackage\Website\doc\tasks\20260523-frontend-mobile-operation-audit\task.md`
- 该任务状态为 `Completed`
- 审查结论已明确 3 个待修问题，不阻塞本任务启动

## Milestones

- [x] M1：建立修复任务文档并确认前序审查任务完成。
- [x] M2：为 3 个移动端问题补失败回归测试并记录 RED。
- [x] M3：实施最小修复并完成 GREEN。
- [x] M4：完成定向回归、构建验证与证据回写。

## Expected Verification

- `npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js --grep "mobile showroom landing uses wide controls|mobile showroom detail keeps transcript copy readable above the fixed action bar|mobile portrait voice panel starts compact and can expand on demand"`
- `npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js`
- `npm run build`
- `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence D:\ProjectPackage\Website\doc\tasks\20260523-mobile-operation-regression-fixes\bug-regression-evidence.md`

## Current Status

- Status: Completed
- Completed work:
  - 已确认前序移动端审查任务完成，且本任务直接承接该审查结论。
  - 已在 `tests/showroom-app.spec.js` 中补充移动端语言按钮高度与详情页正文避让固定底栏的回归断言。
  - 已在 `tests/kiosk-gallery.spec.js` 中补充讲解面板折叠/展开按钮高度回归断言。
  - 已在 `src/showroom-app.css` 中补足手机端语言切换按钮触控高度，并为详情页固定操作栏增加底部滚动避让空间。
  - 已在 `src/medical-kiosk.css` 中补足讲解面板折叠/展开按钮触控高度。
  - 已完成 RED -> GREEN -> 全量相关回归 -> build -> evidence 校验闭环。
- Remaining blockers:
  - None.

## Final Verification Result

- PASS: `npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js --grep "mobile showroom landing uses wide controls|mobile showroom detail keeps transcript copy readable above the fixed action bar|mobile portrait voice panel starts compact and can expand on demand"`
- PASS: `npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js`
- PASS: `npm run build`
- PASS: `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence D:\ProjectPackage\Website\doc\tasks\20260523-mobile-operation-regression-fixes\bug-regression-evidence.md`
