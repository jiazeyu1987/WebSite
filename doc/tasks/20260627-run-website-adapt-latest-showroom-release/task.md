# 任务：运行 Website 前端并适配最新展厅发布包

## 任务目标

- 运行 `D:\ProjectPackage\Website` 展厅前端。
- 确认前端读取刚发布的 `yingtai-showroom / TEST` 发布包。
- 如当前前端不能正确适配该发布包，按现有契约做最小修复并完成真实页面验证。

## Current Status

completed

## 经验门禁

- 来源：`D:\ProjectPackage\Int\IntRuoyi\docs\experience-index.md`
- 命中文档：
  - `docs/server-access.md`
  - `docs/login-access.md`
- 适用强制门禁：
  - 当前任务只运行本机 Website 前端，不访问测试服、备份服或正式服。
  - Website 默认只读 IntRuoyi 已发布数据，不向 IntRuoyi 数据库写入。
  - 如需要真实浏览器验证，必须记录 `GREEN: experience-preflight -> PASS` 后执行。
  - 不使用 mock 发布包，不静默切换 siteKey/stage。

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否。缺少发布包或接口错误时直接暴露。
- `是否从根因和长期维护角度解决`：是。以 Website 现有发布包读取契约为准适配最新包。
- `是否存在临时补丁或绕过`：否。

## BDD 场景

- `BDD: Website 读取最新 TEST 发布包 -> Given 本机 IntRuoyi 已发布 yingtai-showroom TEST 包 / When 打开 Website 前端 / Then 页面加载真实发布文档和资产，不使用 mock 数据`
- `BDD: Website 发布包适配失败可见 -> Given 发布包结构与前端契约不一致 / When Website 渲染失败 / Then 页面或控制台暴露明确错误，不静默显示旧数据`

## 里程碑

1. M1：创建任务文档、读取门禁和前端契约。`COMPLETED`
2. M2：检查 Website 数据加载配置和发布包接口。`COMPLETED`
3. M3：运行前端并复现/确认适配问题。`COMPLETED`
4. M4：按需最小修复。`COMPLETED`
5. M5：Playwright 验证真实页面。`COMPLETED`
6. M6：收尾、清理和提交。`COMPLETED`

## 预期验证

- `npm run build`
- 本机 Website dev server 可访问。
- Playwright 打开 Website 页面，确认真实发布包关键内容、无控制台错误或发布包加载失败。

## 执行结果

- Website dev server 已启动：`http://localhost:8083/`
- 当前 `.env.local` 已指向真实发布包：`VITE_SHOWROOM_USE_MOCK=false`、`VITE_SHOWROOM_SITE_KEY=yingtai-showroom`、`VITE_SHOWROOM_STAGE=TEST`。
- 本机后端当前发布探针返回最新包：`releaseId=20260626T170743Z-cdf9733a057e-cdec2745b3a1`。
- 真实浏览器验证已通过：页面标题为“瑛泰展厅”，加载 IndexedDB `showroom-release-delivery-v1`，无控制台错误、无页面错误、无失败请求。
- 生产构建已通过：`npm run build`。
- 未修改 Website 生产代码；本次只新增任务记录与验证脚本。

## 最终验证结果

- `Invoke-WebRequest -UseBasicParsing http://127.0.0.1:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> PASS，返回 `releaseId=20260626T170743Z-cdf9733a057e-cdec2745b3a1`。
- `npm run dev -- --host 0.0.0.0 --port 8083` -> PASS，Website 本机服务已启动。
- `node doc/tasks/20260627-run-website-adapt-latest-showroom-release/verify-website-latest-release.mjs` -> PASS，真实页面加载最新发布包。
- `npm run build` -> PASS。

## Cleanup Keep

- `doc/tasks/20260627-run-website-adapt-latest-showroom-release/task.md`
- `doc/tasks/20260627-run-website-adapt-latest-showroom-release/execution-log.md`
- `doc/tasks/20260627-run-website-adapt-latest-showroom-release/frontend-feature-evidence.md`
- `doc/tasks/20260627-run-website-adapt-latest-showroom-release/verify-website-latest-release.mjs`
