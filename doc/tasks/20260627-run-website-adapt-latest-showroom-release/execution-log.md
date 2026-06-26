# 执行日志：运行 Website 前端并适配最新展厅发布包

BDD: Website 读取最新 TEST 发布包 -> Given 本机 IntRuoyi 已发布 yingtai-showroom TEST 包 / When 打开 Website 前端 / Then 页面加载真实发布文档和资产，不使用 mock 数据
BDD: Website 发布包适配失败可见 -> Given 发布包结构与前端契约不一致 / When Website 渲染失败 / Then 页面或控制台暴露明确错误，不静默显示旧数据

INFO: scope -> PASS，本任务只运行本机 `D:\ProjectPackage\Website`，不访问远端服务器，不向 IntRuoyi 数据库写入。
GREEN: experience-preflight -> PASS，本次需要本机浏览器验证 Website 前端；目标入口为本机 dev server，数据源为已发布 `yingtai-showroom / TEST` 包。
INFO: release-current -> PASS, `Invoke-WebRequest -UseBasicParsing http://127.0.0.1:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current` 返回 `releaseId=20260626T170743Z-cdf9733a057e-cdec2745b3a1`、`documentCount=207`、`assetCount=651`、`installBytes=717446664`。
GREEN: website-dev-server -> PASS, `npm run dev -- --host 0.0.0.0 --port 8083` 已启动，`http://localhost:8083/` 返回 HTTP 200。
RED: inline-playwright-encoding -> FAIL, PowerShell here-string 携带中文正则导致脚本内容被污染为 `??` 并产生无效正则；已改为 UTF-8 文件 `verify-website-latest-release.mjs`。
GREEN: website-latest-release-e2e -> PASS, `node doc/tasks/20260627-run-website-adapt-latest-showroom-release/verify-website-latest-release.mjs`，真实浏览器加载 `http://localhost:8083/`，读取最新 `20260626T170743Z-cdf9733a057e-cdec2745b3a1` 发布包，无 console error、page error、requestfailed。
GREEN: website-build -> PASS, `npm run build`。
INFO: production-code -> PASS, Website 当前配置已适配最新发布包，无需修改生产代码。
