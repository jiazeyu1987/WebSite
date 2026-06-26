# Frontend Feature Evidence：运行 Website 前端并适配最新展厅发布包

## Feature Goal

运行 Website 前端并确认它读取最新 `yingtai-showroom / TEST` 发布包。

## Non-goals

- 不访问测试服、备份服或正式服。
- 不写入 IntRuoyi 数据库。
- 不使用 mock 发布包替代真实发布数据。

## Requirements And Acceptance

- A1：Website dev server 可启动。
- A2：页面加载真实发布包，不静默回退 mock。
- A3：最新发布包结构可被页面正确渲染。

## UI Entry Points

- Website 首页：`http://localhost:8083/`

## API Contracts And Data States

- Site key：`yingtai-showroom`
- Stage：`TEST`
- 数据状态：使用本机 IntRuoyi 已发布包。

## BDD Scenarios

- `BDD: Website 读取最新 TEST 发布包 -> Given 本机 IntRuoyi 已发布 yingtai-showroom TEST 包 / When 打开 Website 前端 / Then 页面加载真实发布文档和资产，不使用 mock 数据`
- `BDD: Website 发布包适配失败可见 -> Given 发布包结构与前端契约不一致 / When Website 渲染失败 / Then 页面或控制台暴露明确错误，不静默显示旧数据`

## RED

- `RED: inline-playwright-encoding -> FAIL`
  - 命令：PowerShell here-string inline Playwright probe。
  - 预期失败原因：中文编码污染必须暴露，不能把乱码脚本作为正式验证。
  - 实际失败原因：中文正则被污染为 `??`，Node 抛出无效正则语法错误。

## GREEN

- `GREEN: release-current -> PASS`
  - 命令：`Invoke-WebRequest -UseBasicParsing http://127.0.0.1:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current`
  - 结果：返回 `releaseId=20260626T170743Z-cdf9733a057e-cdec2745b3a1`。
- `GREEN: website-dev-server -> PASS`
  - 命令：`npm run dev -- --host 0.0.0.0 --port 8083`
  - 结果：`http://localhost:8083/` 可访问。
- `GREEN: website-latest-release-e2e -> PASS`
  - 命令：`node doc/tasks/20260627-run-website-adapt-latest-showroom-release/verify-website-latest-release.mjs`
  - 结果：真实页面加载最新发布包，无控制台错误、页面错误或失败请求。
- `GREEN: website-build -> PASS`
  - 命令：`npm run build`
  - 结果：Vite production build 成功。

## Responsive Accessibility Loading Empty Error Permission

- Loading：页面从 release runtime 加载到首页内容，未停留在错误或加载失败状态。
- Error：未出现 `SHOWROOM_` 运行时错误文案，`consoleErrors=[]`、`pageErrors=[]`、`failedRequests=[]`。
- Permission：Website 仅读取公开 `/showroom/sites/...` 发布接口和资产接口，不需要登录态。
- Data：IndexedDB 存在 `showroom-release-delivery-v1`，说明 release runtime 已安装本地发布包。

## E2E Verification Path

- 打开 `http://localhost:8083/`。
- 等待首页或产品卡片渲染。
- 验证 title 为“瑛泰展厅”，release 接口命中 `20260626T170743Z-cdf9733a057e-cdec2745b3a1`。
- 截图：`output/playwright/20260627-run-website-adapt-latest-showroom-release/website-home.png`
- 证据：`output/playwright/20260627-run-website-adapt-latest-showroom-release/website-evidence.json`

## Blockers And Follow-up

当前无阻塞。
