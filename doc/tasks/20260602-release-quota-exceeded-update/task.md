# 20260602-release-quota-exceeded-update

## 任务目标

分析并修复正式 Website 在旧 Chrome 中提示 `SHOWROOM_RELEASE_QUOTA_EXCEEDED` 的原因；允许修改 Website 源码和测试，仍不直接部署、不改正式服务状态。

## 故障现象

- 当前仍运行 release: `20260528T052343Z-5b7c372eda20`
- 目标 release: `20260602T065841Z-be276b74dfa8-ca5704904844`
- 错误码: `SHOWROOM_RELEASE_QUOTA_EXCEEDED`

## 里程碑

1. 记录任务边界和故障现象。
2. 阅读 release runtime 的 quota 预检逻辑。
3. 只读核对正式 current release、manifest 与资源规模。
4. 判断是浏览器真实配额不足、历史缓存残留、release 体积变化，还是 runtime 估算问题。
5. 记录分析结论、证据和后续建议。
6. 将 release runtime 的无环境变量默认缓存预算修正为 kiosk 发布场景需要的默认值，并用回归测试锁定。

## BDD 场景

BDD: 正式 Website 更新失败时保留当前 active release -> Given Chrome 已有可运行 active release `20260528T052343Z-5b7c372eda20` / When runtime 发现目标 release `20260602T065841Z-be276b74dfa8-ca5704904844` 但 quota 预检失败 / Then 页面必须继续运行当前 active release，并显示明确错误码 `SHOWROOM_RELEASE_QUOTA_EXCEEDED`。

BDD: Website 构建未显式提供缓存环境变量时使用 kiosk 发布预算 -> Given Website production build 未显式传入 `VITE_MAX_LOCAL_CACHE_BYTES` 和 `VITE_MAX_LOCAL_RELEASES` / When release runtime 计算本地安装 quota / Then 默认本地缓存预算为 `3221225472` 字节且最多保留 `1` 个本地 release。

## 预期验证

- 只读检查正式 `release/current`。
- 只读检查相关 release manifest 与资产字节规模。
- 源码级核对 quota 预检触发条件。
- `npx vitest run src/showroom-api.test.js --testNamePattern "uses kiosk release cache defaults"` 先失败后通过。
- `npm run build` 通过，并确认构建产物内联 `3221225472` 与 `1`。

## 当前状态

Completed. 已确认 `172.30.30.57:8083` 当前目标 release `20260602T065841Z-be276b74dfa8-ca5704904844` 的 `installBytes` 约 651MB；修复 Website release runtime 默认本地预算为 3GB / 1 release，并补充单元与构建级回归测试。未执行正式部署或重启，当前远端 `172.30.30.57:8083` 仍在服务旧 bundle `/assets/index-Bl4Llfeh.js`。

## 完成记录

- Milestone 1-5: 已完成，只读确认正式 release current、manifest 规模、线上 bundle 默认值与入口缓存头。
- Milestone 6: 已完成，将无环境变量默认值修正为 `MAX_LOCAL_CACHE_BYTES=3221225472`、`MAX_LOCAL_RELEASES=1`。
- 验证: `npx vitest run src/showroom-api.test.js src/showroom-api-build-env.test.js tests/run-website-bat.test.js src/vite-config.test.js` 通过，`npm run build` 通过。
- 部署状态: 未部署、未重启正式服务；远端 8083 仍需接入新构建产物后，旧 Chrome 才会自动拿到修复。
