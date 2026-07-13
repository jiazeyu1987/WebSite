# 展厅附件产品黄色外框间距兼容修复

## Task Goal

修复展厅产品卡片在配置横向 / 纵向 item 间距后，包含资源（视频、图片、文本）的产品黄色外框被 `clip-path` 裁掉的问题。要求不同间距下黄色外框仍可见，并保持现有间距调节能力。

## Milestones

- [x] 创建任务记录并读取经验门禁。
- [x] 补充 RED 回归测试，证明间距裁剪不能遮掉黄色外框。
- [x] 调整前端样式实现，让间距和附件黄色外框兼容。
- [x] 运行定向单测与 Playwright 回归验证。
- [x] 记录证据并完成收尾。

## Expected Verification

- 附件产品卡片在默认 8px、较大横向/纵向间距下仍显示黄色外框。
- 普通产品仍不显示黄色外框。
- 产品间距配置仍通过 `productItemHorizontalGap` / `productItemVerticalGap` 生效。
- 不修改后端接口、不改发布数据、不操作服务器。

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否；修复 CSS 裁剪根因。
- `是否从根因和长期维护角度解决`：是；避免用卡片本体裁剪遮挡边框，保持间距由布局层表达。
- `是否存在临时补丁或绕过`：否。

## 经验门禁

- PowerShell / Windows shell：已读取 IntRuoyi 与 Website 编码门禁，中文文档写入使用 UTF-8。
- Bug 回归闭环：已读取 `bug-regression-fix-loop` 和 `bug-contract.md`，需 RED/GREEN 证据。
- 前端交付：已读取 `frontend-feature-delivery` 和 `frontend-contract.md`，需记录 UI 入口、组件、测试路径。
- 统一前端样式：已读取 `D:/ProjectPackage/Int/IntPP/FRONTEND_STYLE.md`；本次仅修复现有展厅卡片样式，不新增管理页 UI。

## Current Status

completed

## Implementation Summary

- 将产品卡片间距从卡片本体 `clip-path` 裁剪改为 canvas rect 的 `left/top/width/height` 内缩，避免裁掉 `.kiosk-card--has-attachments` 的黄色边框。
- BU 分组卡片与普通 canvas 卡片共用新的间距定位逻辑，保持横向 / 纵向间距配置一致。
- 更新单测和 Playwright 回归断言：自定义间距下附件产品黄色边框可见，普通产品不显示黄色边框，卡片 `clip-path` 为 `none`。

## Verification

- GREEN: `npm test -- --run src/medical-kiosk.test.js -t "keeps attachment product gold border visible when product item gaps change"` -> PASS。
- GREEN: `npm test -- --run src/medical-kiosk.test.js src/showroom-api.test.js` -> PASS，129 tests passed。
- GREEN: `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings"` -> PASS，2 tests passed。
- GREEN: `npx playwright test tests/kiosk-product-card-attachments.spec.js --grep "product cards with attachments render a gold border"` -> PASS，1 test passed。
- GREEN: `npm run build` -> PASS。
- GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260713-showroom-yellow-border-gap-fix/bug-regression-evidence.md` -> PASS。
- GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260713-showroom-yellow-border-gap-fix/frontend-feature-evidence.md` -> PASS。
- GREEN: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260713-showroom-yellow-border-gap-fix --mode apply` -> PASS，临时证据文件已清理，保留任务核心记录。
