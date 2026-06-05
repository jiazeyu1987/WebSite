# 任务：写入全局 PowerShell 命令串联规则

## 任务目标

将“PowerShell 命令不得使用 `&&`；需要串联命令时用分行或分号”写入用户级全局 `AGENTS.md`，让后续所有项目默认遵守该命令书写规则。

## 里程碑

1. 已完成：确认目标文件为用户级 `C:\Users\BJB110\.codex\AGENTS.md`，并检查当前规则是否已存在。
2. 已完成：记录 BDD 场景并执行严格 TDD 的 RED 检查。
3. 已完成：向用户级全局 `AGENTS.md` 追加单条 Thread baseline。
4. 已完成：执行收尾清理预览，并提交本次任务文档。

## 预期验证

- RED：在写入前检查用户级全局 `AGENTS.md` 不包含目标 Thread baseline，命令应失败。
- GREEN：写入后重新检查用户级全局 `AGENTS.md` 包含目标 Thread baseline，命令应通过。
- 编码验证：使用 UTF-8 读取目标文件，确认中文未损坏。

## 当前状态

已完成。

## 完成记录

- 已向 `C:\Users\BJB110\.codex\AGENTS.md` 追加：`- Thread baseline: PowerShell 命令不得使用 &&；需要串联命令时用分行或分号。`
- RED 验证：写入前精确匹配检查失败，原因是目标基线不存在。
- GREEN 验证：写入后精确匹配检查通过。
- UTF-8 验证：使用 `Get-Content -Encoding utf8` 读取文件末尾，中文内容正常。
- 收尾清理预览：`task-closeout-cleanup` 返回 `status: ready`，仅保留 `task.md` 与 `execution-log.md`，无删除项、无阻塞、无警告。

## 风险与边界

- 本次只追加一条全局基线，不修改工作区业务代码。
- 工作区已有未提交改动，本任务不触碰、不暂存、不提交这些无关改动。
