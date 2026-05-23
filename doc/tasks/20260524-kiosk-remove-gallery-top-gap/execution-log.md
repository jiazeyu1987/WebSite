# Execution Log: 20260524-kiosk-remove-gallery-top-gap

BDD: 展厅 gallery 激活时标题栏下方不保留空白区 -> Given 用户在根路径 kiosk 切换到任一展厅 / When gallery 视图完成渲染 / Then 标题栏下方不应再出现大块空白带，首行产品卡片与右侧讲解面板应直接进入可视区域

BDD: 展厅 gallery 去掉空白区后不影响右侧讲解面板 -> Given 用户位于任一展厅 gallery / When 页面按修复后布局渲染 / Then 右侧讲解面板仍正常显示当前讲解内容，不因空白区移除而缺失或错位

INFO: 本地真实页面量测显示问题只出现在部分展厅；例如 `神经介植入展厅` 中，标题栏底部到首行卡片顶部间距为 `342px`。根因是 `kiosk-shell` 现有子元素为 `header -> runtime-status-region -> main` 三个，但 CSS 仍只定义两行 grid template，导致空的 `runtime-status-region` 在特定布局下抢占主内容高度。

RED: `npx playwright test tests/kiosk-gallery.spec.js --config doc/tasks/20260524-kiosk-remove-gallery-top-gap/playwright-4177.config.js --grep "does not leave an empty band beneath the header when a hall gallery is active"` -> FAIL, `gapHeaderToCard` 返回 `612px`

GREEN: `npx playwright test tests/kiosk-gallery.spec.js --config doc/tasks/20260524-kiosk-remove-gallery-top-gap/playwright-4177.config.js --grep "does not leave an empty band beneath the header when a hall gallery is active"` -> PASS

GREEN: `npm run build` -> PASS

GREEN: Playwright real path `http://127.0.0.1:4176/` -> PASS, `神经介植入展厅` 的 `gapHeaderToCard=10`、`gapHeaderToVoice=10`
