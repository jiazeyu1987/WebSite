# Task: Run Website Startup Check

## Goal

检查 `D:\ProjectPackage\Website\run-website.bat` 当前是否能够启动前端与后端，并给出基于脚本实现、配置和本机运行状态的明确结论。

## Scope

- `D:\ProjectPackage\Website\run-website.bat`
- `D:\ProjectPackage\Website\vite.config.js`
- `D:\ProjectPackage\Website\.env.local`
- `D:\ProjectPackage\Website\tests\run-website-bat.test.js`
- `D:\ProjectPackage\Website\doc\tasks\20260523-run-website-startup-check\**`

## Non-Scope

- 不修改脚本或前后端代码
- 不停止现有监听进程
- 不新增 fallback 或 mock 行为

## Previous Task Check

- 已检查上一个任务：`D:\ProjectPackage\Website\doc\tasks\20260523-mobile-operation-regression-fixes\task.md`
- 该任务状态为 `Completed`
- 不阻塞当前检查

## Milestones

- [x] M1：确认前序任务完成并建立检查任务文档。
- [x] M2：审阅批处理脚本、Vite 配置和现有测试。
- [x] M3：核对当前本机前后端监听状态与进程归属。
- [x] M4：输出检查结论与启动边界。

## Expected Verification

- 静态检查：阅读 `run-website.bat`、`vite.config.js`、`.env.local`、`tests/run-website-bat.test.js`
- 运行状态检查：核对 `4173` 与 `48081` 当前监听进程
- 审查输出：明确回答“脚本是否能启动前后端”

## Current Status

- Status: Completed
- Completed work:
  - 已确认前序任务完成。
  - 已建立启动脚本检查任务文档。
  - 已审阅 `run-website.bat`、`vite.config.js`、`.env.local` 与 `tests/run-website-bat.test.js`。
  - 已确认 `run-website.bat` 唯一启动命令为 `npm run dev -- --host 127.0.0.1 --port 4173 --strictPort`。
  - 已确认默认配置 `VITE_SHOWROOM_USE_MOCK=false`，`/showroom/*` 与 `/admin-api/infra/file` 均通过 Vite 代理转发到 `http://127.0.0.1:48081`。
  - 已确认当前本机 `4173` 监听进程为本仓 `node ... vite.js`，`48081` 监听进程为独立 `java.exe -jar ...` 后端。
  - 已确认当前机器访问 `http://127.0.0.1:4173/` 与 `http://127.0.0.1:4173/showroom/release/current` 均返回 `200`。
- Remaining blockers:
  - None.

## Final Verification Result

- PASS: 静态检查完成
- PASS: 当前 `4173` / `48081` 监听状态与进程归属核对完成
- PASS: `http://127.0.0.1:4173/` -> `200`
- PASS: `http://127.0.0.1:4173/showroom/release/current` -> `200`

## Conclusion

- 结论：当前 `run-website.bat` **不能启动前后端两者**，它只能启动或重启前端 Vite 开发服务器。
- 之所以当前前后联通可用，是因为本机已经另有一个独立的 Java 后端进程监听 `48081`，前端通过 Vite 代理访问它。
- 若 `48081` 后端未先启动，且 `.env.local` 保持 `VITE_SHOWROOM_USE_MOCK=false`，则执行 `run-website.bat` 后只能得到前端 dev server，`/showroom/*` 后端接口不会被该 bat 自行拉起。
