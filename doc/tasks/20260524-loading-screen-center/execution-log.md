# Execution Log: 将加载图标固定到整屏中心

BDD: loading 图标位于整屏中心 -> Given 用户进入 `/showroom` 或 `/` 且应用仍在加载公开展示配置 When 页面处于 `loading` 状态 Then loading 容器必须覆盖整个视口并将 spinner 放在屏幕正中，而不是内容卡片或局部布局中心

BDD: 横屏与竖屏都不偏移 -> Given loading 容器不再依赖页面内容布局的 padding 和分栏 When 设备在横屏或竖屏中渲染 Then spinner 都保持在整屏中心

RED: `npx vitest run src/showroom-app.test.js src/medical-kiosk.test.js` -> FAIL, 两个 loading 测试都断言 `position: fixed` 失败，说明当前 spinner 仍在内容流中而不是整屏覆盖层

GREEN: `npx vitest run src/showroom-app.test.js src/medical-kiosk.test.js` -> PASS

GREEN: `npm run build` -> PASS

BDD: loading 图标必须处于垂直中线 -> Given loading 容器已经整屏覆盖 When 用户在真实页面观察 spinner Then 图标不仅左右居中，还必须位于整屏上下中点

RED: `npx vitest run src/showroom-app.test.js src/medical-kiosk.test.js` -> FAIL, 两个 loading 容器仍为 `grid`；用户实测表现为垂直方向未真正落在屏幕中心

GREEN: `npx vitest run src/showroom-app.test.js src/medical-kiosk.test.js` -> PASS, 两个 loading 容器都通过 `display:flex + align-items:center + justify-content:center` 回归断言

GREEN: `npm run build` -> PASS
