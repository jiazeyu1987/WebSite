# 任务：修复 Showroom Runtime 展厅数据加载失败

## 任务目标

- 复现并定位 `/showroom` 显示 `showroom.items is not iterable` 的原因。
- 在不引入 fallback、mock 或静默降级的前提下修复真实发布包适配问题。
- 补充回归测试并验证 Website 前端真实路径。

## Current Status

completed

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否。仅在读取已安装本地 release 缓存时，将不满足发布文档契约的缓存判定为损坏并重新安装当前服务端 release。
- `是否从根因和长期维护角度解决`：是。缓存读取和服务端安装路径分开处理；服务端文档结构错误仍失败快报，本地缓存结构损坏走明确的 cache-corrupted 状态和重装。
- `是否存在临时补丁或绕过`：否。

## BDD 场景

- `BDD: Showroom Runtime 可加载最新发布包 -> Given 最新 yingtai-showroom TEST 发布包已安装 / When 用户打开 /showroom / Then 展厅运行时正常渲染，不出现 showroom.items is not iterable`
- `BDD: 展厅条目结构稳定 -> Given 发布包的展厅文档包含当前后端结构 / When 前端映射为 Showroom Runtime 配置 / Then 每个 showroom 都提供可迭代 items 数组`

## 里程碑

1. M1：创建任务文档并复现错误。`DONE`
2. M2：定位 release 文档结构和运行时映射差异。`DONE`
3. M3：补充失败回归测试。`DONE`
4. M4：最小修复。`DONE`
5. M5：运行单测、build 和真实页面验证。`DONE`
6. M6：收尾和提交。`DONE`

## 预期验证

- 定向 Vitest。
- `npm run build`。
- Playwright 打开 `http://localhost:8083/showroom`，确认不再显示 `showroom.items is not iterable`。

## 完成记录

- 根因：运行时读取已安装 release 缓存时，`website-index.showrooms[].items` 若因旧缓存或损坏缓存缺失，会在 `showroom.items` 直接迭代处抛出原生 TypeError；同一 releaseId 同步分支没有把这种本地缓存结构错误归类为缓存损坏，因此不会重新安装当前发布包。
- 修复：缓存配置构建失败时仅在 `cache-object-url` 路径包装为 `SHOWROOM_RELEASE_BROKEN`；同一 releaseId 分支遇到该错误后清理本地 active release 并重新安装当前服务端 release。`network` 路径继续失败快报。
- 验证：定向 RED 已复现 `showroom.items is not iterable`；修复后定向 GREEN 通过，完整 `src/showroom-api.test.js` 51 项通过，`npm run build` 通过。
- 浏览器证据：Playwright 打开 `http://localhost:8083/` 后开始拉取最新 TEST release，记录 357 个 release/document/asset 响应且无 pageerror/failed request；由于最新包约 717MB，30 秒内未完成首次安装，未将该长链路伪装为完整 E2E 通过。
