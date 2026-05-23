# Execution Log: Run Website Startup Check

- 2026-05-23 任务创建：建立 `run-website.bat` 启动能力检查任务包。
- 2026-05-23 前序检查：`20260523-mobile-operation-regression-fixes` 状态为 `Completed`。
- 2026-05-23 检查方法：先读脚本与 Vite 配置，再核对当前 `4173` / `48081` 监听状态与进程归属，最后给出结论。
- 2026-05-23 脚本审阅结果：
  - `run-website.bat` 仅包含 `call npm run dev -- --host %WEBSITE_HOST% --port %WEBSITE_PORT% --strictPort`
  - 脚本未包含任何 `java -jar`、后端 bat、后端 PowerShell、服务启动器或多进程编排逻辑
- 2026-05-23 配置审阅结果：
  - `.env.local` 为 `VITE_SHOWROOM_USE_MOCK=false`
  - `vite.config.js` 将 `/showroom/release`、`/showroom/assets`、`/showroom/display` 和 `/admin-api/infra/file` 代理到 `http://127.0.0.1:48081`
- 2026-05-23 运行态证据：
  - `4173` 监听进程为 `node.exe ... D:\ProjectPackage\Website\node_modules\...\vite.js`
  - `48081` 监听进程为独立 `java.exe -jar ...`
  - `http://127.0.0.1:4173/` -> `200`
  - `http://127.0.0.1:4173/showroom/release/current` -> `200`
- 2026-05-23 结论：
  - `run-website.bat` 只能启动前端
  - 当前可联通前后端，是因为后端已预先独立运行，而不是该 bat 同时启动了前后端
