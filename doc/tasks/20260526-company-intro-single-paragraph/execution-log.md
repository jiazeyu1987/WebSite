# Execution Log

## BDD Scenarios

BDD: 公司介绍只显示一段完整文本 -> Given 用户打开公司详情 / When 公司介绍内容渲染 / Then 公司介绍卡片标题显示为“公司介绍”，字段内容合并为一段文本，页面不再显示多个字段卡片。

BDD: 公司介绍字段契约仍失败快查 -> Given 后端缺少固定公司介绍字段 / When 用户打开公司详情 / Then 页面显示明确错误，不用空段落、默认成功或 fallback 掩盖缺失字段。

## Evidence

- M1: 创建任务文档与执行日志 -> PASS。
- 前端约束：已读取 `D:\ProjectPackage\Int\IntPP\FRONTEND_STYLE.md` 与 `frontend-feature-delivery` evidence contract。
- 前置任务检查：`doc/tasks/20260526-company-detail-portrait-header-row/task.md` 已标记 blocked，本任务不继续旧任务生产代码。

## TDD

- RED: `npm test -- --run src/medical-kiosk.test.js -t "renders company introduction as one paragraph"` -> FAIL，预期原因：旧实现仍渲染 `[data-company-detail-field]` 多个字段卡片。
- RED: `npm test -- --run src/showroom-app.test.js -t "renders company introduction as one paragraph"` -> FAIL，预期原因：旧实现仍渲染 `[data-company-field]` 多个字段卡片。
- GREEN: `npm test -- --run src/medical-kiosk.test.js -t "renders company introduction as one paragraph"` -> PASS。
- GREEN: `npm test -- --run src/showroom-app.test.js -t "renders company introduction as one paragraph"` -> PASS。
- REGRESSION: `npm test -- --run src/medical-kiosk.test.js src/showroom-app.test.js` -> PASS，46 tests passed。
- REGRESSION: `npm test -- --run` -> PASS，78 tests passed。
- E2E scoped: `npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js -g "bilingual showroom company flow|company introduction|clicking the home hero|company detail keeps the playback dock|right-side introduction"` -> PASS，6 tests passed。
- BUILD: `npm run build` -> PASS。

## Verification Blockers

- E2E broad run: `npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js` -> FAIL，25 passed / 2 failed。
- Unrelated failure 1: `tests/kiosk-gallery.spec.js:311` portrait non-home gallery product card image height expected `>= 99`, received `87.49688720703125`; this is product gallery/card behavior, not company introduction rendering.
- Unrelated failure 2: `tests/kiosk-gallery.spec.js:555` product card label color expected `rgb(255, 51, 68)`, received `rgb(255, 255, 255)`; this is product card label color/settings behavior, not company introduction rendering.
- Impact: Full broad Playwright verification is not clean, so final commit is blocked unless the user confirms the current-scope verification is sufficient or the unrelated product-card issues are fixed in a separate task.

## Closeout

- CLOSEOUT PREVIEW: `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260526-company-intro-single-paragraph --mode preview` -> PASS。
- Preview keep: `task.md`, `execution-log.md`。
- Preview delete candidate: `frontend-feature-evidence.md`。
- Apply not run because task commit/closeout is blocked by broad E2E failures.
