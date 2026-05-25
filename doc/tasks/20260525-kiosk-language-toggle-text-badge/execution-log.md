# 执行日志：语言切换按钮改为文字型图标

- BDD: 中文状态显示文字型语言按钮 -> Given 用户进入医疗展厅且当前语言为中文 / When 语音栏渲染语言切换按钮 / Then 按钮不再渲染语言 SVG，按钮文字显示 `中`。
- BDD: 英文状态显示文字型语言按钮 -> Given 用户点击语言切换按钮切换到英文 / When 语音栏重新渲染 / Then 按钮不再渲染语言 SVG，按钮文字显示 `ENG`。

## TDD 证据

- RED: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "renders the language toggle as a text badge"` -> FAIL, expected reason: 当前按钮仍渲染 `.kiosk-icon-button__icon--language` SVG，未显示纯文字 `中`/`ENG`。
- GREEN: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "renders the language toggle as a text badge"` -> PASS。
- REGRESSION: `npm test -- --run src/medical-kiosk.test.js` -> PASS。
- REGRESSION: `npx playwright test tests/kiosk-detail.spec.js --grep "opens a kiosk product detail page in English" --reporter=line` -> PASS。
- REGRESSION: `npm run build` -> PASS。
- REGRESSION: `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-kiosk-language-toggle-text-badge/frontend-feature-evidence.md` -> PASS。

## Closeout

- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-kiosk-language-toggle-text-badge --mode preview` -> PASS，status ready；keep 为 `task.md`、`execution-log.md`、`frontend-feature-evidence.md`，delete/blocked/warnings 均为 `<none>`。
