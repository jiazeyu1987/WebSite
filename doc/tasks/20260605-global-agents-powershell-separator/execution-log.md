# 执行日志：写入全局 PowerShell 命令串联规则

BDD: 全局 PowerShell 命令串联规则持久化 -> Given 用户要求将 PowerShell 不能使用 `&&` 的规则写入全局 `AGENTS.md`；When 后续 Agent 读取用户级全局 `AGENTS.md`；Then 应能看到 PowerShell 命令不得使用 `&&`、需要串联命令时使用分行或分号的 Thread baseline。

## 执行记录

- 已确认目标文件：`C:\Users\BJB110\.codex\AGENTS.md`。
- 已确认工作区存在未提交改动，本任务不触碰无关文件。
- RED: 检查用户级全局 `AGENTS.md` 是否包含 PowerShell 命令串联规则 -> FAIL, expected reason: missing baseline。
- GREEN: 检查用户级全局 `AGENTS.md` 是否包含 PowerShell 命令串联规则 -> PASS。
- UTF-8 验证：使用 `Get-Content -Encoding utf8` 读取目标文件末尾，确认新增中文基线正常显示。
- CLOSEOUT PREVIEW: `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-global-agents-powershell-separator --mode preview` -> PASS, status: ready, delete: none, blocked: none, warnings: none。
