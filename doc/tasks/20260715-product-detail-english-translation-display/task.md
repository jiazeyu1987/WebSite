# 产品详情英文按中文字段翻译显示

## Task Goal

修复展厅产品详情英文展示：切换英文后应沿用中文详情页的字段范围与顺序，仅把字段标题和值显示为对应英文翻译内容。

## Milestones

- [x] 建立本次实现任务记录
- [x] 定位产品详情中英文字段过滤和翻译数据来源
- [x] 编写回归测试证明英文页按中文字段集合渲染
- [x] 最小实现英文按中文字段集合显示翻译内容
- [x] 运行目标测试并记录验证证据

## Expected Verification

- 目标测试先覆盖英文详情应显示中文页同一组业务字段的行为。
- 修复后运行目标测试通过。
- 通过代码检查确认未引入 fallback、静默吞错或无关视觉重构。

## 经验门禁

- PowerShell / Windows shell / 中文编码陷阱：本轮中文读写使用 UTF-8 aware 命令或 `apply_patch`。
- 前端页面 / 表格 / 样式：已读取 `D:\ProjectPackage\Int\IntPP\FRONTEND_STYLE.md`；本任务只改展示逻辑，不做视觉重构。
- Bug 回归闭环：按 `bug-regression-fix-loop` 记录根因、RED/GREEN 和回归范围。
- 前端功能交付：按 `frontend-feature-delivery` 记录入口、组件、API 数据状态和 BDD。

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否。
- `是否从根因和长期维护角度解决`：是，统一详情字段过滤规则，以中文发布字段作为展示集合，英文仅决定显示文本。
- `是否存在临时补丁或绕过`：否。

## Current Status

completed

## Verification Evidence

- `src/medical-kiosk.js` 的 `getVisibleBilingualFields` 现在以 `valueZh` 非空决定字段集合；英文状态显示 `valueEn`，缺失时显式抛出 `KIOSK_PRODUCT_TRANSLATION_MISSING`。
- `src/medical-kiosk.test.js` 新增回归用例覆盖英文详情排除中文无值字段并显示中文字段对应英文翻译。
- `tests/kiosk-detail.spec.js` 夹具补齐当前必需的产品布局字段，英文/中文/桌面产品详情浏览器回归均通过。
- 验证：`npm test -- --run src/medical-kiosk.test.js` -> PASS，75 tests passed。
- 验证：`npx playwright test tests/kiosk-detail.spec.js` -> PASS，3 tests passed。
- 证据校验：frontend feature evidence 与 bug regression evidence 均通过技能脚本校验。
- 收尾清理：task-closeout preview/apply 均 PASS，未删除任何文件。

## Cleanup Keep

- `doc/tasks/20260715-product-detail-english-translation-display/frontend-feature-evidence.md`
- `doc/tasks/20260715-product-detail-english-translation-display/bug-regression-evidence.md`
