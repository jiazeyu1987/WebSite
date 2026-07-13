# Frontend Feature Evidence

## Feature Goal And Non-Goals

- Goal：在 Win7 展厅公司详情设置入口增加产品 item 横向 / 纵向间距配置，并在后端不可用时保持当前前端本地生效。
- Non-goals：不重做展柜布局算法，不变更发布布局坐标，不新增独立设置页面。

## Requirements And Acceptance

- R1：横向 / 纵向间距默认值均为 12px，可配置范围 0-48px。
- R2：设置项位于公司详情右上角现有齿轮配置入口。
- R3：配置优先通过 `/showroom/display/runtime-client-settings` 按 `siteKey + stage` 保存和恢复。
- R4：保存或加载运行端配置失败时，不展示用户可见错误，当前前端配置仍立即生效。

## UI Entry Points And Owned Files

- Entry：`[data-company-detail-settings-toggle]`
- Files：`src/medical-kiosk.js`、`src/medical-kiosk.css`、`src/showroom-api.js`
- Tests：`src/medical-kiosk.test.js`、`src/showroom-api.test.js`

## API Contracts And Data States

- GET `/showroom/display/runtime-client-settings?siteKey=<siteKey>&stage=<stage>`
- PUT `/showroom/display/runtime-client-settings`
- Payload：`companyDetailSettings.productItemHorizontalGap`、`companyDetailSettings.productItemVerticalGap`

## BDD Scenarios

- BDD: 默认展柜产品间距 -> Given 后端没有配置间距, When Win7 客户端渲染展柜产品, Then 默认 12px 横向 / 纵向间距生效。
- BDD: 保存并恢复展柜产品间距 -> Given 后端返回已保存配置, When 客户端加载, Then 远端返回值覆盖本地默认并写回本地存储。
- BDD: 后端保存失败时本地生效 -> Given 保存 Promise reject, When 用户调整横向间距, Then CSS 变量与 localStorage 仍更新且无用户可见错误。
- BDD: 配置入口一致性 -> Given 用户打开公司详情设置, When 面板渲染, Then 新增设置项复用现有公司详情设置面板。

## Verification

- RED: `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js` -> FAIL, 新增间距配置项和运行端配置 API 未实现前测试不满足需求。
- GREEN: `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js src/runtime-client-state.test.js` -> PASS, 129 tests。
- GREEN: `npm run build` -> PASS。
- GREEN: `npx playwright test tests/kiosk-gallery.spec.js -g "company detail settings sliders update"` -> PASS。
- GREEN: `npx playwright test tests/kiosk-gallery.spec.js -g "company detail (settings sliders update|product gaps stay local)"` -> PASS, 2 tests。

## Responsive, Accessibility, Loading, Empty, Error, Permission Checks

- 设置项使用既有 range input、label、output、aria-label。
- 后端不可用时不渲染用户可见错误提示，仅保留 info 日志说明本地生效。

## Blockers

- 无。
