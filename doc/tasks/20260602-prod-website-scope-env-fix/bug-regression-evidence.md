# Bug Regression Evidence: prod website scope env

## Bug Summary

正式 Website `http://172.30.30.57:8083/` 展示 `SHOWROOM_SITE_SELECTOR_REQUIRED: siteKey and stage are required for public showroom requests.`。

## Expected Behavior

正式入口加载的前端 bundle 必须内联公开 scope：`siteKey=yingtai-showroom`、`stage=TEST`，并使用 `/showroom/sites/yingtai-showroom/stages/TEST/...` 公开 release 路径。

## Reproduction

访问 `http://172.30.30.57:8083/`，首页当前引用 `/assets/index-mQDrksR2.js`。

`Invoke-WebRequest http://172.30.30.57:8083/assets/index-mQDrksR2.js` 检查结果：

- `yingtai-showroom` absent
- `VITE_SHOWROOM_SITE_KEY` present
- `SHOWROOM_SITE_SELECTOR_REQUIRED` present
- `medical-kiosk-last-opened-hall` present

## Root Cause

正式服务器 `/opt/intruoyi/runtime/website/dist` 当前仍在服务错误构建产物 `/assets/index-mQDrksR2.js`。本地当前 `dist/assets/index-Bl4Llfeh.js` 已包含 `yingtai-showroom` 与 `TEST`，因此本次不是后端数据失败，也不是当前本机构建无法内联 env，而是正式静态资源目录与已验证本地 dist 不一致。

## Regression Test

新增 `src/showroom-api-build-env.test.js`，通过 Vitest 触发一次临时生产构建，并断言生成 bundle 包含 `yingtai-showroom` 与 `TEST`，且不包含 `VITE_SHOWROOM_SITE_KEY` 与 `VITE_SHOWROOM_STAGE` 字面量。

## RED:

`production bundle scope check` -> FAIL，正式 `/assets/index-mQDrksR2.js` 未包含 `yingtai-showroom`，包含未替换的 `VITE_SHOWROOM_SITE_KEY`。

## GREEN:

`npm test -- --run src/showroom-api-build-env.test.js` -> PASS。

`npm test -- --run src/medical-kiosk.test.js` -> PASS，41 tests passed。

`npm run build` -> PASS，生成 `dist/assets/index-Bl4Llfeh.js`。

正式部署后：

- `http://172.30.30.57:8083/` -> HTTP 200，引用 `/assets/index-Bl4Llfeh.js`
- `http://172.30.30.57:8083/assets/index-Bl4Llfeh.js` -> HTTP 200，`yingtai-showroom` present、`VITE_SHOWROOM_SITE_KEY` absent、`VITE_SHOWROOM_STAGE` absent
- `http://172.30.30.57:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> HTTP 200，返回 release `20260602T065841Z-be276b74dfa8-ca5704904844`

## Verification

本地验证覆盖构建级 env 内联与 kiosk 回归，正式验证覆盖 HTML 入口、JS bundle 内容与 scoped release current 只读接口。

## Risk And Regression Scope

风险集中在正式静态资源替换：仅替换 Website dist，不修改数据库、不修改后端、不修改 EXE、不改受保护展厅媒体配置。回归范围覆盖构建产物 env 内联、kiosk 上次展柜记忆逻辑、正式入口 HTML/JS 引用。

## Blockers And Follow-up

无阻塞。错误正式 dist 已备份到 `/opt/intruoyi/runtime/website.dist-backup-20260602183829-bad-env`。
