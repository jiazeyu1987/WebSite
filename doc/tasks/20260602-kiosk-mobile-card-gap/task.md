# 手机端产品卡片行距一致性修复

## 任务目标

修复手机竖屏打开展柜时产品卡片行间距不一致的问题，确保同一展厅产品网格内可见垂直间距与 CSS `gap` 一致，不再出现额外空白带。

## 里程碑

1. 创建任务记录并确认问题入口与现有移动端测试。
2. 用 Playwright 手机视口补充失败回归测试，量测相邻产品卡片行距。
3. 最小化修复移动端产品网格行高样式，不引入 fallback、降级或无关重设计。
4. 运行目标测试、相关单元测试和构建验证。
5. 运行 task-closeout-cleanup 预览，完成任务文档并提交本任务改动。

## 预期验证

- `tests/kiosk-gallery.spec.js` 中手机竖屏展厅网格可验证真实卡片间距等于 CSS row gap。
- 手机视口下产品卡片仍保持横向 16:9 比例，并可进入详情页。
- `npm test -- --run src/medical-kiosk.test.js`、目标 Playwright 测试和 `npm run build` 通过。

## 当前状态

已完成。

## 完成记录

- 已补充手机竖屏产品网格行高回归断言，覆盖 `grid-auto-rows` 与可见行距。
- 已修复手机竖屏展厅网格选择器特异性，确保 `grid-auto-rows: auto` 覆盖桌面隐式行高。
- 已确认产品卡片仍保持 16:9 横向比例，并可点击进入详情页。

## 最终验证

- `npx playwright test kiosk-gallery.spec.js --grep "portrait non-home gallery keeps landscape card ratio"` -> PASS。
- `npm test -- --run src/medical-kiosk.test.js` -> PASS。
- `npm run build` -> PASS。

## Cleanup Keep

- `doc/tasks/20260602-kiosk-mobile-card-gap/bug-regression-evidence.md`
- `doc/tasks/20260602-kiosk-mobile-card-gap/frontend-feature-evidence.md`
