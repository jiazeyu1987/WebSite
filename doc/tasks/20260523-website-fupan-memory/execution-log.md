# Execution Log: 20260523-website-fupan-memory

INFO: Fupan task created after confirming usable evidence exists in AGENTS and task artifacts.

BDD: 只把项目级长期知识写入 memory -> Given candidate evidence contains both workflow-level lessons and page-specific incidents / When project memory is updated / Then only cross-task stable lessons should be kept and one-off UI details should be rejected.
GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\fupan\scripts\collect_error_evidence.py --project-root D:\ProjectPackage\Website --output D:\ProjectPackage\Website\doc\tasks\20260523-website-fupan-memory\candidate-error-evidence.md` -> PASS，candidate evidence 已生成。
GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\fupan\scripts\update_project_memory.py --memory-file D:\ProjectPackage\Website\docs\agent-memory\project-error-prevention.md --max-file-chars 800 --entry ...` -> PASS，memory 文件已创建，最终长度 `297` 字符。
INFO: Accepted lessons ->
- 前端测试不能只看单测和 build；还要补 live runtime 联调验证真实服务合同。
- 测试判责先抓真实 payload 与状态码；不要只靠本地夹具或重组数据猜合同口径。
- E2E 遇到遮挡或层级异常不要 force click 掩盖；先记录真实交互状态再提缺陷。
INFO: Rejected or deferred lessons ->
- `根 / 先切展厅再点产品卡片`：页面级步骤，拒绝写入长期 memory。
- `manifest hash` 具体算法差异：问题细节仍保留在任务文档，不提升为项目级 memory。
INFO: AGENTS promotion -> none，当前没有需要升级到 `AGENTS.md` 的新增稳定规则，也没有用户批准需求。
GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260523-website-fupan-memory --mode preview` -> PASS，预览建议仅保留 `task.md` 与 `execution-log.md`，删除 `candidate-error-evidence.md`。
