# 执行日志

BDD: 正式 Website 构建必须带公开 scope -> Given 构建环境提供 `VITE_SHOWROOM_SITE_KEY=yingtai-showroom` 与 `VITE_SHOWROOM_STAGE=TEST` / When 执行生产构建 / Then 生成的 JS bundle 必须内联 `yingtai-showroom` 与 `TEST`，正式入口不得触发 `SHOWROOM_SITE_SELECTOR_REQUIRED`。

INFO: 用户反馈正式入口 `http://172.30.30.57:8083/` 显示 `SHOWROOM_SITE_SELECTOR_REQUIRED: siteKey and stage are required for public showroom requests.`。

INFO: `curl http://172.30.30.57:8083/assets/index-Bl4Llfeh.js | rg "yingtai-showroom|TEST"` 无匹配，确认当前正式 JS 未内联公开 scope。

INFO: `.env.local` 存在 `VITE_SHOWROOM_SITE_KEY=yingtai-showroom` 与 `VITE_SHOWROOM_STAGE=TEST`。

RED: production bundle scope check -> FAIL, `http://172.30.30.57:8083/` 当前引用 `/assets/index-mQDrksR2.js`，该 JS 包含 `VITE_SHOWROOM_SITE_KEY` 字面量但不包含 `yingtai-showroom`，会导致 `SHOWROOM_SITE_SELECTOR_REQUIRED`。

GREEN: `npm test -- --run src/showroom-api-build-env.test.js` -> PASS，本机生产构建在显式提供 `VITE_SHOWROOM_SITE_KEY=yingtai-showroom` 与 `VITE_SHOWROOM_STAGE=TEST` 时会在生成 bundle 内联 `yingtai-showroom` 与 `TEST`，并移除这两个 env 变量名。

INFO: 本地 `dist/index.html` 当前引用 `/assets/index-Bl4Llfeh.js`，本地 `dist/assets/index-Bl4Llfeh.js` 包含 `yingtai-showroom`、`TEST` 与 `medical-kiosk-last-opened-hall`。

GREEN: `npm test -- --run src/showroom-api-build-env.test.js` -> PASS, 1 test passed.

GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS, 41 tests passed.

GREEN: `npm run build` -> PASS, generated `dist/assets/index-Bl4Llfeh.js`.

GREEN: local bundle marker check -> PASS, `yingtai-showroom` present, `TEST` present, `VITE_SHOWROOM_SITE_KEY` absent, `VITE_SHOWROOM_STAGE` absent, `medical-kiosk-last-opened-hall` present.

INFO: deployed verified local `dist` to production `/opt/intruoyi/runtime/website/dist`; preserved bad production dist at `/opt/intruoyi/runtime/website.dist-backup-20260602183829-bad-env`; restarted `intruoyi-website`.

GREEN: production html check -> PASS, `http://172.30.30.57:8083/` returned HTTP 200 and references `/assets/index-Bl4Llfeh.js`.

GREEN: production bundle marker check -> PASS, `http://172.30.30.57:8083/assets/index-Bl4Llfeh.js` returned HTTP 200, contains `yingtai-showroom`, does not contain `VITE_SHOWROOM_SITE_KEY` or `VITE_SHOWROOM_STAGE`.

GREEN: production scoped release current check -> PASS, `http://172.30.30.57:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current` returned HTTP 200 and release `20260602T065841Z-be276b74dfa8-ca5704904844`.
