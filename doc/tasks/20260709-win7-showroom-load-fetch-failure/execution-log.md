# Execution Log

## 2026-07-09

- BDD: Win7 正式展厅资源下载失败不阻断首屏 -> Given Win7 客户端打开正式展厅 URL，且当前发布 manifest 与文档接口可用 / When 大资源或附件资源下载发生 `Failed to fetch` / Then 展厅先展示真实发布数据，并记录资源缓存失败状态。
- GREEN: experience-preflight -> PASS, 已读取 IntRuoyi PowerShell、服务器访问、登录访问、发布备份恢复、bug 回归修复与 Playwright 相关要求；当前正式环境操作限定为只读 HTTP 探测。
- NOTE: 正式 `http://172.30.30.57:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current` 返回发布包包含 194 个文档、612 个资源、约 742MB 安装体积；首屏等待全量资源缓存会放大 Win7 fetch 失败风险。
- RED: npm test -- --run src/showroom-api.test.js --testNamePattern "activates a release before deferred asset install completes" -> FAIL, current runtime throws raw `Failed to fetch` while downloading first asset.
- GREEN: npm test -- --run src/showroom-api.test.js --testNamePattern "activates a release before deferred asset install completes" -> PASS, deferred asset install activates release before asset cache failure.
- GREEN: npm test -- --run src/showroom-api.test.js -> PASS, 53 tests passed.
- GREEN: npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/medical-kiosk.test.js -> PASS, 134 tests passed.
- GREEN: npm run build -> PASS, Vite production build generated `dist/assets/index-Dh4mxxEF.js`.
