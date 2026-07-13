# Feature

展厅前端产品 item 横向 / 纵向默认间距改为 `8px`，供测试服务器 Website 静态产物后续发布使用。

## Acceptance

- AC1：无后端已保存配置时，产品 item 横向 / 纵向默认间距均为 `8px`。
- AC2：已保存配置仍覆盖默认值。
- AC3：本地测试路由默认运行端配置同步为 `8px`。

## BDD

BDD: 默认产品间距 8px -> Given 展厅前端未读取到已保存间距配置, When 展柜产品渲染, Then 横向 / 纵向 item 间距默认都是 `8px`。

BDD: 已保存间距覆盖默认值 -> Given 后端返回已保存横向 / 纵向间距, When 客户端加载配置, Then 已保存配置覆盖 `8px` 默认值。

## RED

RED: `npm test -- --run src/medical-kiosk.test.js` -> FAIL, 旧实现默认间距仍为 `12px`。

## GREEN

GREEN: `npm test -- --run src/medical-kiosk.test.js src/showroom-api.test.js src/runtime-client-state.test.js` -> PASS, 3 files / 129 tests.

GREEN: `npm run build` -> PASS.

## Verification

- 生产构建产物：`dist/assets/index-Bm-l0QOm.js` 与 `dist/assets/index-4G0jiaCH.css`。
- 源码和测试路由默认间距均为 `8px / 8px`。

## Blockers

- None for local code/build verification.
- 测试服务器远端部署不在本轮执行范围内。
