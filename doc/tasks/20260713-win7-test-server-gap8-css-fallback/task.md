# Win7 测试服指向与 8px 默认间距复核

## Task Goal

将 Website 展厅产品 item CSS fallback 默认间距补齐为 `8px / 8px`，并与 Win7 客户端测试服默认入口联动验证。

## Milestones

- [x] 创建任务记录并读取经验门禁
- [x] 补充 RED 测试锁定 CSS fallback
- [x] 修改 CSS fallback 默认值
- [x] 运行定向测试和构建验证

## Expected Verification

- `src/medical-kiosk.js` 运行时默认值为 `8px / 8px`
- `src/medical-kiosk.css` CSS fallback 为 `8px / 8px`
- 定向 Vitest 与 `npm run build` 通过

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否；只统一默认值。
- `是否从根因和长期维护角度解决`：是；测试覆盖运行时默认和 CSS fallback。
- `是否存在临时补丁或绕过`：否。

## 经验门禁

- 已读取 Website `AGENTS.md` 与统一前端样式文件；本次不新增 UI。
- 已读取 PowerShell 编码门禁；中文文档写入使用 UTF-8。

## Current Status

completed

## Verification Result

- PASS：`npm test -- --run src/medical-kiosk.test.js`，73 个用例通过。
- PASS：`npm test -- --run src/showroom-api.test.js src/runtime-client-state.test.js`，57 个用例通过。
- PASS：`npm run build` 通过，生成 `index-B-Avca17.css` 与 `index-CD8Xd55W.js`。

## Closeout Result

- PASS：task-closeout-cleanup preview/apply 通过，无删除、无阻塞。
