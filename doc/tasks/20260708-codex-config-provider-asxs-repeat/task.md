# Codex 配置 provider asxs 再次缺失修复

## 任务目标

- 再次修复重新打开对话串时报错 `Model provider asxs not found` 的配置问题。
- 保留当前活跃默认 provider，不切换默认模型来源。
- 将备用配置 `config1.toml` 中已存在的 `asxs` provider 定义再次补充到活跃 `C:\Users\BJB110\.codex\config.toml`。

## 前置任务检查

- 当前仓库：`D:\ProjectPackage\Website`
- 上一条同类任务 `20260708-codex-config-provider-asxs` 已标记 `completed`。
- 本任务仅修改 Codex 用户配置与本任务文档，不改 Website 生产代码、不操作服务器、不写数据库。

## BDD 场景

BDD: 再次缺失的 asxs provider 可恢复解析 -> Given 某个对话串引用 `model_provider = "asxs"` / When Codex 重新加载活跃 `config.toml` / Then 配置中必须重新存在 `[model_providers.asxs]` 定义，加载不应因 provider 缺失失败。

BDD: 默认 provider 仍保持 OpenAI -> Given 当前活跃配置默认使用 `model_provider = "OpenAI"` / When 重新补充 `asxs` provider 定义 / Then 默认 provider 必须仍为 `OpenAI`，避免影响新对话默认行为。

## 里程碑

1. Completed: 复现活跃配置再次缺失 `asxs` provider。
2. Completed: 创建本次重复修复任务文档并记录 RED 证据。
3. Completed: 以最小改动补齐活跃配置中的 `[model_providers.asxs]`。
4. Completed: 运行 GREEN 验证、更新执行日志并完成任务状态。

## 预期验证

- 读取 `C:\Users\BJB110\.codex\config.toml`，确认存在 `[model_providers.asxs]`。
- 用 TOML 解析脚本确认 `model_provider = "OpenAI"` 且 `model_providers.asxs` 字段完整。

## 设计约束检查

- 是否引入 fallback/降级/吞异常：否。
- 是否保持最小修复范围：是。
- 是否改动默认 provider：否。

## 当前状态

completed
