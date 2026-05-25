# Frontend Feature Evidence: 将浏览器标题改为瑛泰展厅

## Feature Goal

- 将 Website 根入口浏览器标题统一为 `瑛泰展厅`。

## Non-goals

- 不修改页面内展厅标题、产品分类标题或产品数据。
- 不修改接口、缓存、release runtime 或运行模式。
- 不增加兜底标题或兼容分支。

## Requirements And Acceptance

- `AC-TITLE-1`: `index.html` 的 `<title>` 必须为 `瑛泰展厅`。
- `AC-TITLE-2`: 旧标题 `介入医疗产品切换 Demo` 不应继续出现在 `index.html`。

## UI Entry Points And Owned Files

- Entry point: `/`
- Owned files:
  - `index.html`
  - `src/main-entry.test.js`

## API Contracts And Data States

- 不涉及 API contract。
- 不涉及 loading、empty、error、permission 数据状态。

## BDD Scenarios

- BDD: 浏览器标题显示瑛泰展厅 -> Given 用户通过移动浏览器或微信打开 Website 根入口 / When 页面加载 `index.html` / Then 浏览器顶部标题应显示 `瑛泰展厅`，不再显示 `介入医疗产品切换 Demo`。

## Verification Evidence

- RED: `npm test -- --run src/main-entry.test.js -t "uses 瑛泰展厅 as the browser title"` -> FAIL, expected reason: `index.html` 仍包含 `<title>介入医疗产品切换 Demo</title>`，尚未包含 `<title>瑛泰展厅</title>`。
- GREEN: `npm test -- --run src/main-entry.test.js -t "uses 瑛泰展厅 as the browser title"` -> PASS。
- Regression: `npm test -- --run src/main-entry.test.js` -> PASS, 2 tests passed。
- Build: `npm run build` -> PASS。
- Static title scan: `rg -n "介入医疗产品切换 Demo|<title>" index.html dist\index.html` -> PASS, `index.html` 与 `dist\index.html` 均为 `<title>瑛泰展厅</title>`，无旧标题命中。
- Browser title check: Playwright CLI `http://127.0.0.1:4181/` -> PASS, `Page Title: 瑛泰展厅` and `document.title=瑛泰展厅`。
- Test server check: `curl.exe -s http://172.30.30.58:8083/showroom` -> PASS, HTML returned `<title>瑛泰展厅</title>`。
- Copy scan: `python -X utf8 C:\Users\BJB110\.codex\skills\clear-frontend-copy\scripts\scan_frontend_copy.py --root . --format markdown` -> PASS, scan completed; 本次目标标题无旧文案残留。扫描列出 304 个既有文案项，主要位于既有 V0 目录、测试夹具、未跟踪 `.playwright-cli` 与 `output` 记录，不属于本次标题改名范围。
- Evidence validation: `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-browser-title-yingtai-showroom/frontend-feature-evidence.md` -> PASS。
- Closeout preview: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-browser-title-yingtai-showroom --mode preview` -> PASS, keep `task.md` / `execution-log.md` / `frontend-feature-evidence.md`; delete `<none>`; blocked `<none>`; warnings `<none>`。

## Responsive, Accessibility, Loading, Empty, Error, Permission Checks

- Responsive: 浏览器标题与视口无关，定向测试读取静态 HTML。
- Accessibility: 页面标题是浏览器/辅助技术可读的文档标题来源。
- Loading/empty/error/permission: 不涉及运行态数据状态。

## Blockers

- 暂无。
