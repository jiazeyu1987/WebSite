# Win7 测试服指向与默认 8px 间距

## Task Goal

配合 Win7 客户端恢复测试服务器入口，将展厅前端产品 item 横向 / 纵向默认间距改为 `8px`，确保测试服页面在无已保存配置时使用新默认值。

## Milestones

- [x] 定位展厅前端默认间距与测试覆盖
- [x] 先补充失败测试，覆盖 `8px` 默认间距
- [x] 修改默认值与本地测试路由默认配置
- [x] 运行前端定向测试与构建
- [x] 记录验证证据

## Expected Verification

- 无后端已保存配置时，横向 / 纵向默认间距为 `8px`
- 既有保存恢复和后端不可用本地生效逻辑不变
- 前端定向测试通过
- 生产构建通过

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否；本次仅修改默认值。
- `是否从根因和长期维护角度解决`：是；修改统一默认设置定义，并同步测试路由默认值。
- `是否存在临时补丁或绕过`：否。

## 经验门禁

- PowerShell / Windows shell：已读取编码门禁；中文读写使用 UTF-8 aware 路径。
- 前端样式：已读取统一前端样式；本次不新增 UI。
- 服务器访问：已读取测试服务器说明；本轮本地修改，不执行远端写入或重启。

## Current Status

completed

## Verification Result

- PASS：`npm test -- --run src/medical-kiosk.test.js src/showroom-api.test.js src/runtime-client-state.test.js`，3 个测试文件、129 个用例通过。
- PASS：`npm run build`，生成 `dist/assets/index-Bm-l0QOm.js` 与 `dist/assets/index-4G0jiaCH.css`。
- PASS：源码和测试路由默认间距均为 `8px / 8px`。
