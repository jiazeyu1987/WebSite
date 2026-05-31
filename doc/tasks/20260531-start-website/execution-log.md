# Execution Log

BDD: Website local preview startup -> Given the Website repository has `package.json`, `node_modules`, and `run-website.bat`; When the Agent starts the stable preview server; Then `http://127.0.0.1:4173/` should respond successfully.

SETUP: 上一个任务文档 `doc/tasks/20260530-showroom-website-excel-publish-verify/task.md` 已标记 Completed。

SETUP: `package.json` 提供 `build`、`preview`、`dev` 脚本，`run-website.bat` 默认使用 `WEBSITE_RUNTIME_MODE=preview` 与 `WEBSITE_PORT=4173`。

SETUP: 启动前 `git status --short` 无输出，端口 `4173` 未检测到监听进程。

GREEN: `run-website.bat` -> PASS, Vite production build completed and stable preview started on `http://127.0.0.1:4173/`.

GREEN: `Invoke-WebRequest -Uri http://127.0.0.1:4173/ -UseBasicParsing -TimeoutSec 10` -> PASS, HTTP 200, response length 399.

VERIFY: `netstat -ano` shows `127.0.0.1:4173` LISTENING with PID `28900`.

VERIFY: `Get-CimInstance Win32_Process -Filter 'ProcessId = 28900'` shows `node.exe` running `vite preview --host 127.0.0.1 --port 4173 --strictPort`.

CLEANUP: `task_closeout.py --task-id 20260531-start-website --mode preview` -> PASS, only startup stdout/stderr logs were classified for deletion.

CLEANUP: initial apply was blocked because the redirected log file was still held by the active Website process.

GREEN: `run-website.bat` no-log restart -> PASS, stable preview restarted on the same URL with final listener PID `60836`.

GREEN: `Invoke-WebRequest -Uri http://127.0.0.1:4173/ -UseBasicParsing -TimeoutSec 3` -> PASS, HTTP 200, response length 399 after restart.

CLEANUP: `task_closeout.py --task-id 20260531-start-website --mode apply` -> PASS, removed startup stdout/stderr logs and kept only core task records.
