# Execution Log: 将加载界面优化为无文案图标转圈

BDD: 初始加载态只显示 spinner -> Given 用户首次进入 `/showroom` 或 `/` 且页面正在请求公开展示配置数据 When 应用处于 `loading` 状态 Then 页面只显示图形化 spinner 与无障碍标签，不显示“正在加载”标题或说明文案

BDD: 加载态在两个真实入口保持一致 -> Given `/showroom` 使用 `showroom-app` 且 `/` 使用 `medical-kiosk` When 两个入口都处于初始加载阶段 Then 两边都使用同一种无文案 spinner 视觉语义，并保留后续 ready/error 流程不变

RED: `npx vitest run src/showroom-app.test.js src/medical-kiosk.test.js` -> FAIL, 两个新增断言都未找到 `[data-loading-indicator]`，说明加载态仍在渲染文字块而不是 icon spinner

GREEN: `npx vitest run src/showroom-app.test.js src/medical-kiosk.test.js` -> PASS

GREEN: `npm run build` -> PASS
