# 执行日志

BDD: 正式 Website 更新失败时保留当前 active release -> Given Chrome 已有可运行 active release `20260528T052343Z-5b7c372eda20` / When runtime 发现目标 release `20260602T065841Z-be276b74dfa8-ca5704904844` 但 quota 预检失败 / Then 页面必须继续运行当前 active release，并显示明确错误码 `SHOWROOM_RELEASE_QUOTA_EXCEEDED`。

INFO: 用户反馈 Chrome 访问正式 Website 时页面提示 `更新失败，当前仍运行 release 20260528T052343Z-5b7c372eda20；目标 release 20260602T065841Z-be276b74dfa8-ca5704904844；errorCode=SHOWROOM_RELEASE_QUOTA_EXCEEDED`。

INFO: 本任务按用户要求只分析原因，不修改业务代码、不部署、不改正式服务状态。

INFO: 用户要求继续后，任务范围调整为允许修改 Website 源码和测试；仍不直接部署、不改正式服务状态。

CHECK: `Invoke-WebRequest http://172.30.30.57:8083/` -> PASS, 根 HTML 返回 200 但 `Cache-Control` 为空，说明旧 Chrome 可能继续持有旧入口/runtime。

CHECK: `Invoke-WebRequest http://172.30.30.57:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> PASS, 当前目标 release 为 `20260602T065841Z-be276b74dfa8-ca5704904844`，`installBytes=651196518`。

CHECK: 目标 manifest 只读统计 -> PASS, `manifestBytes=129741`、`docBytes=608203`、`assetBytes=650458564`、总计约 `651196508` 字节。

CHECK: 线上 JS bundle 检查 -> PASS, 当前 bundle 包含 `20260601-storage-repair-v2`，但 release cache 默认仍为 `MAX_LOCAL_CACHE_BYTES=1073741824`、`MAX_LOCAL_RELEASES=2`。

CHECK: 临时构建验证 -> PASS, 显式设置 `VITE_MAX_LOCAL_CACHE_BYTES=3221225472` 与 `VITE_MAX_LOCAL_RELEASES=1` 时 Vite 能正确内联；当前线上包缺失这些内联值。

BDD: Website 构建未显式提供缓存环境变量时使用 kiosk 发布预算 -> Given Website production build 未显式传入 `VITE_MAX_LOCAL_CACHE_BYTES` 和 `VITE_MAX_LOCAL_RELEASES` / When release runtime 计算本地安装 quota / Then 默认本地缓存预算为 `3221225472` 字节且最多保留 `1` 个本地 release。

RED: `npx vitest run src/showroom-api.test.js --testNamePattern "uses kiosk release cache defaults"` -> FAIL, expected `MAX_LOCAL_CACHE_BYTES=3221225472` but received `1073741824`。

GREEN: `npx vitest run src/showroom-api.test.js --testNamePattern "uses kiosk release cache defaults"` -> PASS。

REGRESSION: `npx vitest run src/showroom-api.test.js src/showroom-api-build-env.test.js tests/run-website-bat.test.js src/vite-config.test.js` -> FAIL, existing GC test implicitly relied on the old default of `maxLocalReleases=2`; this conflicted with the new default `1`。

GREEN: explicit `maxLocalReleases: 2` in the GC behavior test -> PASS, `npx vitest run src/showroom-api.test.js src/showroom-api-build-env.test.js tests/run-website-bat.test.js src/vite-config.test.js` reported 4 files / 36 tests passed。

GREEN: `npm run build` -> PASS, generated `dist/assets/index-B1lPB_BO.js`。

CHECK: local production bundle inspection -> PASS, generated JS contains `3221225472`, does not contain `1073741824`, and uses `VITE_MAX_LOCAL_RELEASES || 1`。

CHECK: remote `http://172.30.30.57:8083/` after local build -> PASS for observation, remote still serves `/assets/index-Bl4Llfeh.js`; that remote asset still contains `1073741824` and does not contain `3221225472`。Conclusion: source/build fix is ready, but formal deployment or static service refresh has not happened in this task。

CLOSEOUT: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260602-release-quota-exceeded-update --mode preview` -> PASS, keep `task.md` and `execution-log.md`, delete `<none>`, blocked `<none>`, warnings `<none>`。

FINAL: Source fix completed. No formal deployment/restart performed.
