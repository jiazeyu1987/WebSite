# 20260602-prod-website-scope-env-fix

## 任务目标

修复正式 Website `http://172.30.30.57:8083/` 报错 `SHOWROOM_SITE_SELECTOR_REQUIRED` 的回归，确保生产构建产物内联 `siteKey=yingtai-showroom` 与 `stage=TEST`，并重新部署正式 `dist`。

## 影响范围

- 前端源码：本次排查确认无需修改业务源码。
- 回归测试：构建产物必须包含 `yingtai-showroom` 与 `TEST`
- 正式服务器：仅替换 `172.30.30.57` 的 Website 静态 `dist`，不改数据库、不改后端、不改 EXE。

## 里程碑

1. 记录任务与正式报错证据。
2. 复现正式服务器当前 bundle 未内联 scope 的失败证据。
3. 增加构建级回归测试，确认本机构建会内联公开 scope。
4. 重新运行回归测试、构建与产物检查。
5. 重新部署正式 Website dist 并验证入口恢复。
6. 运行收尾清理预览并提交本任务改动。

## BDD 场景

BDD: 正式 Website 构建必须带公开 scope -> Given 构建环境提供 `VITE_SHOWROOM_SITE_KEY=yingtai-showroom` 与 `VITE_SHOWROOM_STAGE=TEST` / When 执行生产构建 / Then 生成的 JS bundle 必须内联 `yingtai-showroom` 与 `TEST`，正式入口不得触发 `SHOWROOM_SITE_SELECTOR_REQUIRED`。

## 预期验证

- RED：正式服务器当前 bundle 检查失败，证明线上入口未内联 scope。
- GREEN：构建级回归测试与重新部署后的正式 bundle 检查通过。
- `npm test -- --run src/showroom-api-build-env.test.js`
- `npm test -- --run src/medical-kiosk.test.js`
- `npm run build`
- 正式 HTTP 验证首页与新 bundle。

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否。
- `是否从根因和长期维护角度解决`：是，重新部署已确认内联 scope 的正式 dist，并增加构建级回归测试防止错误产物再次发布。
- `是否存在临时补丁或绕过`：否。
- `是否修改数据库或受保护展厅媒体配置`：否。

## 当前状态

已完成。

## Current Status

completed

## 诊断更新

- 本地 `dist/assets/index-Bl4Llfeh.js` 已包含 `yingtai-showroom` 与 `TEST`。
- `npm test -- --run src/showroom-api-build-env.test.js` 已确认本机生产构建会内联 `VITE_SHOWROOM_SITE_KEY=yingtai-showroom` 与 `VITE_SHOWROOM_STAGE=TEST`。
- 正式服务器当前首页引用 `/assets/index-mQDrksR2.js`，该 bundle 包含 `VITE_SHOWROOM_SITE_KEY` 字面量但不包含 `yingtai-showroom`，根因是正式服务器仍在服务错误构建产物。

## 完成记录

- 已新增 `src/showroom-api-build-env.test.js`，构建级断言公开 scope 必须进入生产 bundle。
- 已重新执行 `npm run build`，生成并验证 `dist/assets/index-Bl4Llfeh.js`。
- 已将本机已验证 `dist` 重新部署到正式服务器 `/opt/intruoyi/runtime/website/dist`。
- 已保留错误正式 dist 备份：`/opt/intruoyi/runtime/website.dist-backup-20260602183829-bad-env`。
- 已重启 `intruoyi-website` 容器。

## 最终验证

- `npm test -- --run src/showroom-api-build-env.test.js` -> PASS。
- `npm test -- --run src/medical-kiosk.test.js` -> PASS，41 tests passed。
- `npm run build` -> PASS，生成 `dist/assets/index-Bl4Llfeh.js`。
- 本地 bundle 检查 -> PASS，`yingtai-showroom` present、`TEST` present、`VITE_SHOWROOM_SITE_KEY` absent、`VITE_SHOWROOM_STAGE` absent、`medical-kiosk-last-opened-hall` present。
- 正式首页 `http://172.30.30.57:8083/` -> PASS，HTTP 200 且引用 `/assets/index-Bl4Llfeh.js`。
- 正式 JS `http://172.30.30.57:8083/assets/index-Bl4Llfeh.js` -> PASS，HTTP 200，`yingtai-showroom` present、`VITE_SHOWROOM_SITE_KEY` absent、`VITE_SHOWROOM_STAGE` absent。
- 正式 scoped release current `http://172.30.30.57:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> PASS，HTTP 200，返回 release `20260602T065841Z-be276b74dfa8-ca5704904844`。

## Cleanup Keep

- `doc/tasks/20260602-prod-website-scope-env-fix/bug-regression-evidence.md`
