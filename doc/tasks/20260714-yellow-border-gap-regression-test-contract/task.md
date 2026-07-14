# 20260714 黄色边框间距回归测试契约修正

## Task Goal

修正 Website 间距回归用例中仍断言旧 `clip-path` 裁剪实现的问题，确保正式发布前的 Playwright 回归与已修复的“位置/尺寸内缩 + 黄色边框可见”实现一致。

## Milestones

- [x] 创建任务记录并确认本轮只改测试契约。
- [x] 记录 RED 证据：旧用例仍期望 `clip-path`。
- [x] 更新 Playwright 断言，验证间距通过 `left/top` 内缩生效且 `clip-path=none`。
- [x] 重跑相关 Playwright 与构建前回归。
- [x] 记录验证结果。

## Expected Verification

- `company detail product gaps stay local when runtime settings backend is unavailable` 不再要求卡片 `clip-path`。
- 用例仍验证后端不可用时横向 / 纵向间距本地生效且不报错。
- 附件产品黄色边框用例继续验证 `clip-path=none` 和黄色边框可见。

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否；只修正测试对已变更实现的断言。
- `是否从根因和长期维护角度解决`：是；避免旧裁剪实现重新成为回归门槛。
- `是否存在临时补丁或绕过`：否。

## 经验门禁

- PowerShell / Windows shell：中文写入使用 UTF-8，命令不使用 `&&`。
- Website 发布门禁：正式发布前不得保留与当前实现矛盾的失败回归测试。

## Current Status

completed

## Verification Result

- GREEN：`npx playwright test tests/kiosk-product-card-attachments.spec.js tests/kiosk-gallery.spec.js -g "product cards with attachments render a gold border|company detail product gaps stay local|company detail settings sliders update font sizes|company detail settings controls product card image scale"` -> 4 passed。
- GREEN：`npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js` -> 129 passed。
