# Execution Log: Mobile Operation Regression Fixes

BDD: showroom-detail-mobile-clearance -> Given 手机竖屏用户进入 showroom 详情页且页面存在长正文 When 用户滚动到底部 Then 最后一段正文必须完整显示在固定操作栏上方，不得被遮挡

BDD: showroom-mobile-touch-targets -> Given 手机竖屏用户停留在 showroom 首页 When 用户操作语言切换 Then 每个语言按钮都应提供至少 44px 的触控高度

BDD: kiosk-mobile-voice-toggle-touch-target -> Given 手机竖屏用户浏览 kiosk 画廊页 When 用户需要展开或收起讲解 Then 讲解面板切换按钮应提供至少 44px 的触控高度

- 2026-05-23 任务创建：建立移动端回归修复任务包。
- 2026-05-23 前序检查：`20260523-frontend-mobile-operation-audit` 状态为 `Completed`。
- 2026-05-23 执行策略：先补失败 Playwright 断言，再做最小 CSS 修复，最后回归与证据校验。
RED: npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js --grep "mobile showroom landing uses wide controls|mobile showroom detail keeps transcript copy readable above the fixed action bar|mobile portrait voice panel starts compact and can expand on demand" -> FAIL, showroom 语言按钮高度仅 41px，kiosk 讲解切换按钮高度仅 36px，showroom 正文末尾仍落在固定操作栏之后
- 2026-05-23 最小实现：
  - `src/showroom-app.css`：为 `.showroom-language-toggle__button` 增加 `min-height: 44px` 与居中对齐；为手机端 `.showroom-screen--detail` 增加固定操作栏避让底部留白。
  - `src/medical-kiosk.css`：将 `.kiosk-voice__panel-toggle` 基础与手机端 `min-height` 统一提升到 `44px`。
GREEN: npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js --grep "mobile showroom landing uses wide controls|mobile showroom detail keeps transcript copy readable above the fixed action bar|mobile portrait voice panel starts compact and can expand on demand" -> PASS
GREEN: npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js -> PASS
GREEN: npm run build -> PASS
