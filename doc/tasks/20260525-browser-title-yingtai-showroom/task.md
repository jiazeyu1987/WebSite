# 任务：将浏览器标题改为瑛泰展厅

## 任务目标

- 将 Website 根入口的浏览器标题从 `介入医疗产品切换 Demo` 改为 `瑛泰展厅`。
- 确保微信/移动浏览器顶部标题读取到的新名称为 `瑛泰展厅`。

## 非目标

- 不修改页面内展厅标题、产品分类标题或产品数据。
- 不修改 release runtime、接口契约或缓存策略。
- 不增加兜底标题或兼容分支。

## 前置任务检查

- 最近同仓任务：`20260525-http-release-runtime-storage`。
- 上一任务状态：`Completed`。
- 影响：上一任务已完成，本次只改静态 HTML 标题与对应测试。

## BDD 场景

- BDD: 浏览器标题显示瑛泰展厅 -> Given 用户通过移动浏览器或微信打开 Website 根入口, When 页面加载 `index.html`, Then 浏览器顶部标题应显示 `瑛泰展厅`，不再显示 `介入医疗产品切换 Demo`。

## 里程碑

- [x] M1：确认上一任务完成并定位标题来源。
- [x] M2：补 RED 测试锁定 `index.html` 标题。
- [x] M3：最小修改 `<title>` 为 `瑛泰展厅`。
- [x] M4：运行定向测试、构建与标题扫描验证。
- [x] M5：记录证据、执行 closeout 预览，并提交本次变更。

## 预期验证

- `npm test -- --run src/main-entry.test.js -t "uses 瑛泰展厅 as the browser title"`
- `npm run build`
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-browser-title-yingtai-showroom/frontend-feature-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\clear-frontend-copy\scripts\scan_frontend_copy.py --root . --format markdown`
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-browser-title-yingtai-showroom --mode preview`

## 当前状态

- 状态：completed
- 已完成：
  - 已确认标题来源为 `index.html` 的 `<title>`。
  - 已确认上一任务 `20260525-http-release-runtime-storage` 状态为 completed。
  - 已补充 `src/main-entry.test.js` 定向测试，锁定 `index.html` 浏览器标题。
  - 已将 `index.html` 的 `<title>` 改为 `瑛泰展厅`。
  - 已完成 GREEN、入口回归、生产构建、构建产物标题核验、Playwright CLI 浏览器标题读取和前端文案扫描。
  - 已完成 frontend feature evidence 校验和 closeout 预览。
- 阻塞与影响：
  - 暂无阻塞。

## 验证结果

- PASS: `npm test -- --run src/main-entry.test.js -t "uses 瑛泰展厅 as the browser title"`
- PASS: `npm test -- --run src/main-entry.test.js`
- PASS: `npm run build`
- PASS: `rg -n "介入医疗产品切换 Demo|<title>" index.html dist\index.html` -> `index.html` 与 `dist\index.html` 均为 `<title>瑛泰展厅</title>`，无旧标题命中。
- PASS: Playwright CLI `http://127.0.0.1:4181/` -> `Page Title: 瑛泰展厅`，`document.title=瑛泰展厅`。
- PASS: 测试服 `curl.exe -s http://172.30.30.58:8083/showroom` -> HTML 返回 `<title>瑛泰展厅</title>`。
- PASS: `python -X utf8 C:\Users\BJB110\.codex\skills\clear-frontend-copy\scripts\scan_frontend_copy.py --root . --format markdown` -> 扫描完成；本次目标标题无旧文案残留。扫描列出 304 个既有文案项，主要位于既有 V0 目录、测试夹具、未跟踪 `.playwright-cli` 与 `output` 记录，不属于本次标题改名范围。
- PASS: `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-browser-title-yingtai-showroom/frontend-feature-evidence.md`
- PASS: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-browser-title-yingtai-showroom --mode preview` -> keep `task.md` / `execution-log.md` / `frontend-feature-evidence.md`; delete `<none>`; blocked `<none>`; warnings `<none>`。

## 最终验证结果

- PASS: 浏览器标题已从 `介入医疗产品切换 Demo` 改为 `瑛泰展厅`。
- PASS: 定向测试、入口回归、构建、本地浏览器读取、测试服 HTML 标题读取、文案扫描、evidence 校验和 closeout 预览均通过。
- 阻塞：无。

## Cleanup Keep

- `doc/tasks/20260525-browser-title-yingtai-showroom/frontend-feature-evidence.md`
