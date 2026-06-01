# 执行日志

BDD: Website 8083 展示媒体资源 -> Given 用户打开 `http://172.30.30.57:8083/` / When 页面进入展厅或产品展示路径 / Then 图片资源应返回可渲染的图片响应，声音资源应返回可播放的音频响应，不应出现 404、空响应、错误 MIME 或 release 数据缺失。

SETUP: 已确认 Website 工作区 `git status --short` 初始为空。

SETUP: 前序最近有效任务 `doc/tasks/20260601-showroom-hall-description-right-panel/task.md` 已标记 Completed；两个更新的空目录无 `task.md`，不作为有效任务文档阻塞本次排查。

REPRO: `Invoke-WebRequest -UseBasicParsing -Uri "http://172.30.30.57:8083/"` -> PASS, 入口 HTML 200；`Invoke-WebRequest -UseBasicParsing -Uri "http://172.30.30.57:8083/assets/index-D1mSjGO0.js"` -> PASS，JS 200。

REPRO: `Invoke-RestMethod -Uri "http://172.30.30.57:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current"` -> PASS，当前 release 为 `20260528T052343Z-5b7c372eda20`，`installBytes=667755018`。

RED: Playwright 真实浏览器在 3 秒时进入 `kiosk-loading`，`imageCount=0`，`loadedImages=0` -> FAIL, 页面在首次同步 release 期间不会立即展示图片和声音。

GREEN: Playwright 真实浏览器在 20 秒时进入 `ready`，`imageCount=7`，`loadedImages=7`，无控制台错误、无失败请求 -> PASS。

CHECK: 抽样媒体资源 `company-home-image`、`company-audio-zh`、`product-253-preview` 均返回 200，`Content-Type` 与 manifest 一致，长度匹配。

Root Cause: 根因不是单个图片或音频 URL 失效，而是根路径 app 启动时会先通过 release runtime 完整同步 503 个媒体资源，约 667 MB 的 release 在同步完成前页面只显示加载态，因此表面上像“图片和声音看不到了”。

Verification: `playwright` 真实路径脚本通过；证据截图已写入 `doc/tasks/20260601-website-8083-media-missing/evidence-loading-3s.png` 和 `doc/tasks/20260601-website-8083-media-missing/evidence-ready.png`。

GREEN: `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence D:\ProjectPackage\Website\doc\tasks\20260601-website-8083-media-missing\bug-regression-evidence.md` -> PASS。

CLOSEOUT: `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260601-website-8083-media-missing --mode preview` -> ready，keep 为 task/execution-log/bug evidence/screenshots，delete/blocked/warnings 均为 none。
