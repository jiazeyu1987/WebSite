# Task: Website 项目复盘记忆整理

## Goal

基于 `Website` 仓已有任务文档、执行日志与 `AGENTS.md`，提炼可长期复用的项目级错误预防记忆，写入紧凑 memory 文件，减少后续同类错误重复发生。

## Scope

- `D:\ProjectPackage\Website\doc\tasks\20260523-website-fupan-memory\**`
- `D:\ProjectPackage\Website\doc\tasks\**`
- `D:\ProjectPackage\Website\AGENTS.md`
- `D:\ProjectPackage\Website\docs\agent-memory\project-error-prevention.md`

## Non-Scope

- 不修改生产代码
- 不修改 `AGENTS.md`
- 不把一次性页面细节写进长期 memory

## Previous Task Check

- 已检查最近任务：`D:\ProjectPackage\Website\doc\tasks\20260523-showroom-home-product-access-check\task.md`
- 前序任务状态：`Completed`
- 不阻塞本次复盘

## Milestones

- [x] M1：建立任务文档并确认可用证据来源。
- [x] M2：收集 candidate evidence 并筛掉一次性条目。
- [x] M3：生成或更新项目 memory 文件。
- [x] M4：记录接受、拒绝与待升级规则。

## Expected Verification

- `python -X utf8 C:\Users\BJB110\.codex\skills\fupan\scripts\collect_error_evidence.py --project-root D:\ProjectPackage\Website --output D:\ProjectPackage\Website\doc\tasks\20260523-website-fupan-memory\candidate-error-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\fupan\scripts\update_project_memory.py --memory-file D:\ProjectPackage\Website\docs\agent-memory\project-error-prevention.md --entry "..."`

## Current Status

- Status: Completed
- Completed work:
  - 已建立 repo-local 复盘任务文档。
  - 已确认前序任务已完成。
  - 已确认可用证据来源存在：`AGENTS.md`、`doc/tasks/*/task.md`、`doc/tasks/*/execution-log.md`。
  - 已通过 `collect_error_evidence.py` 生成 candidate evidence。
  - 已创建项目 memory 文件：
    - `D:\ProjectPackage\Website\docs\agent-memory\project-error-prevention.md`
  - 已接受的长期记忆：
    - 前端测试不能只看单测和 build；还要补 live runtime 联调验证真实服务合同。
    - 测试判责先抓真实 payload 与状态码；不要只靠本地夹具或重组数据猜合同口径。
    - E2E 遇到遮挡或层级异常不要 force click 掩盖；先记录真实交互状态再提缺陷。
  - 已拒绝/延后写入的候选项：
    - 根 `/` 先切展厅再点产品卡片：页面级步骤，拒绝写入长期 memory。
    - 具体 release manifest hash 算法细节：保留在任务文档，不提升为项目级 memory。
  - 已执行 closeout preview，并按建议清理临时 `candidate-error-evidence.md`。
- Remaining blockers:
  - 无
