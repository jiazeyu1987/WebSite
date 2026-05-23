# Bug Regression Evidence

Bug

- `showroom` 手机详情页底部固定操作栏遮挡正文末尾内容。
- `showroom` 手机语言切换按钮高度不足。
- `kiosk` 手机讲解面板折叠/展开按钮高度不足。

Expected

- 手机详情页滚动到底部时，正文尾部必须完整显示在固定操作栏上方。
- 手机关键触控按钮应提供至少 44px 的触控高度。

Reproduction

- 路径 1：打开 `/showroom`，进入公司详情页，滚动到底部，观察正文末尾与底部固定栏关系。
- 路径 2：打开 `/showroom` 首页，检查语言切换按钮高度。
- 路径 3：打开 `/`，进入手机竖屏画廊页，检查“展开讲解/收起讲解”按钮高度。

Root Cause

- `showroom` 详情页在手机端使用固定定位操作栏，但页面流中未预留足够底部可滚动空间。
- `showroom` 语言切换按钮与 `kiosk` 讲解面板切换按钮的移动端最小高度低于触控舒适区。

Regression Test

- 已在 `tests/showroom-app.spec.js` 中新增或收紧：
  - 底部正文不被固定栏遮挡
  - 语言切换按钮高度至少 44px
- 已在 `tests/kiosk-gallery.spec.js` 中收紧：
  - 讲解面板切换按钮高度至少 44px

RED:

- `npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js --grep "mobile showroom landing uses wide controls|mobile showroom detail keeps transcript copy readable above the fixed action bar|mobile portrait voice panel starts compact and can expand on demand"` -> FAIL
- 失败证据：
  - showroom 语言切换按钮高度仅 `41px`
  - kiosk 讲解面板切换按钮高度仅 `36px`
  - showroom 正文末尾 `689.625px` 仍低于固定操作栏上边界要求

GREEN:

- `npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js --grep "mobile showroom landing uses wide controls|mobile showroom detail keeps transcript copy readable above the fixed action bar|mobile portrait voice panel starts compact and can expand on demand"` -> PASS

Verification

- `npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js` -> PASS
- `npm run build` -> PASS
- `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence D:\ProjectPackage\Website\doc\tasks\20260523-mobile-operation-regression-fixes\bug-regression-evidence.md` -> PASS

Blockers

- None.
