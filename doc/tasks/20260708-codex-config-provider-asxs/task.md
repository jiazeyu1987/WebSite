# Codex 配置 provider asxs 缺失修复

## 任务目标

- 修复重新打开对话串时报错 `Model provider "asxs" not found` 的配置问题。
- 保留当前活跃默认 provider，不切换默认模型来源。
- 将备用配置 `config1.toml` 中已存在的 `asxs` provider 定义补充到活跃 `C:\Users\BJB110\.codex\config.toml`。

## 前置任务检查

- 当前仓库：`D:\ProjectPackage\Website`
- 最近任务 `20260708-win7-attachment-cache-open` 已标记 `completed`，但工作区仍有该任务未提交改动；本任务不修改这些未提交业务文件。
- 本任务仅修改 Codex 用户配置与本任务文档，不改 Website 生产代码、不操作服务器、不写数据库。

## BDD 场景

BDD: asxs provider 可被解析 -> Given 某个对话串引用 `model_provider = "asxs"` / When Codex 加载活跃 `config.toml` / Then 配置中必须存在 `[model_providers.asxs]` 定义，加载不应因 provider 缺失失败。

BDD: 默认 provider 不被切换 -> Given 当前活跃配置默认使用 `model_provider = "OpenAI"` / When 补充 `asxs` provider 定义 / Then 默认 provider 必须仍为 `OpenAI`，避免影响新对话默认行为。

## 里程碑

1. Completed: 检查活跃配置与备用配置中的 provider 定义。
2. Completed: 补充任务文档并修复活跃配置。
3. Completed: 验证活跃配置中 `asxs` provider 可解析且默认 provider 未改变。
4. Completed: 更新执行日志并完成任务状态。

## 预期验证

- 读取 `C:\Users\BJB110\.codex\config.toml`，确认存在 `[model_providers.asxs]`。
- 读取 `C:\Users\BJB110\.codex\config.toml`，确认首行仍为 `model_provider = "OpenAI"`。

## 当前状态

completed
