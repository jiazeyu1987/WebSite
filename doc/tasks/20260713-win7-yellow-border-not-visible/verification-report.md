# Verification Report

## Scope

- 验证本机 Website 黄色边框修复已被本机服务加载。
- 验证本机手动发布后的真实展厅数据中，附件产品边框可见。

## Result

- PASS：`npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js`。
- PASS：`npx playwright test tests/kiosk-product-card-attachments.spec.js --reporter=line`。
- PASS：`npm test -- --run src/vite-config.test.js`。
- PASS：`npm run build` 生成 `index-uc1ut_NY.js` / `index-Dfm0d3FS.css`。
- PASS：本机 4173 服务来自 `D:/ProjectPackage/Website`。
- PASS：本机 4173 的 `/showroom/display/runtime-client-settings` 返回 200。
- PASS：真实本机页面切入首个展柜后，附件产品黄色边框可见，普通产品非黄色边框。
- PASS：Win7 native 默认启动本机 4173 并返回 200。
