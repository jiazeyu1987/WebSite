# 20260713-showroom-item-gap-config-development

## 任务目标

实现展厅 Win7 客户端公司详情设置入口中的产品 item 横向 / 纵向间距配置：默认给出可用值，用户调整后本地立即生效，并通过后端运行端配置保存，后端不可用时不向用户报错且保持当前前端间距。

## 里程碑

- [x] 创建 Website 任务记录并确认沿用现有配置入口
- [x] 增加横向 / 纵向间距设置项、CSS 渲染变量和后端读写 API 调用
- [x] 覆盖默认值、远端恢复、保存失败本地生效和 API 契约测试
- [x] 完成验证并更新证据

## 预期验证

- `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js src/runtime-client-state.test.js`
- 后端保存失败时，当前页面间距仍更新，且不出现用户可见错误提示。

## 当前状态

completed

## 验证结果

- PASS：`npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js src/runtime-client-state.test.js` 通过，129 tests。
- PASS：`npm run build` 通过，生成 `dist/assets/index-DnrQ0kEk.js` 与 `dist/assets/index-4G0jiaCH.css`。
- PASS：`npx playwright test tests/kiosk-gallery.spec.js -g "company detail settings sliders update"` 通过，真实浏览器验证公司详情设置入口、横向 / 纵向间距生效和刷新恢复。
- PASS：按用户要求本机复验 `npx playwright test tests/kiosk-gallery.spec.js -g "company detail (settings sliders update|product gaps stay local)"` 通过，2 tests，覆盖后端可用保存恢复与后端不可用时本地生效。

## 设计约束检查

- 是否引入 fallback/降级/吞异常：是；用户明确要求后端未连上或保存失败时只设置当前前端间距、不报错。代码仅在运行端配置加载/保存失败时启用本地生效，并写入 info 级日志。
- 是否从根因和长期维护角度解决：是；沿用公司详情现有设置入口和运行端配置 API，不新增平行配置入口。
- 是否存在临时补丁或绕过：否；本地生效是明确需求范围，非全局绕过。
