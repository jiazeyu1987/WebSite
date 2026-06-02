# 20260602-kiosk-main-area-swipe

## 任务目标

让展厅首页/展柜主区域也可以左右滑动切换展厅，并且切换结果与 Title 区域左右滑动保持一致。

## 里程碑

1. 创建任务记录并确认既有 Title 滑动实现、主区域入口和测试入口。
2. 先补充主区域横滑切换展厅的失败测试，记录 RED 证据。
3. 最小化复用既有 Title 滑动状态与切换逻辑，让 `[data-gallery-scroll-region]` 横滑触发同样的展厅切换。
4. 运行目标单元测试、相关 Playwright E2E 和构建验证，记录 GREEN/REGRESSION 证据。
5. 运行 task-closeout-cleanup 预览，完成任务文档并按规范提交本任务改动。

## 预期验证

- 在主区域 `[data-gallery-scroll-region]` 左滑时，从首页切换到第一个展柜，标题 `data-active-category-id` 同步变化。
- 在主区域右滑时，切换结果与 Title 右滑一致。
- 主区域纵向拖动不触发展柜切换，保留列表纵向滚动语义。
- 现有 Title 区域滑动、箭头切换、产品卡点击不回归。

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否。
- `是否改变后端/API/数据契约`：否。
- `是否新增测试控件或绕过真实路径`：否。

## 当前状态

已完成。

## Current Status

completed

## 完成记录

- 复用既有 Title 条滑动状态，让 `[data-gallery-scroll-region]` 也可以作为手势输入面。
- 主区域横滑时，Title 条同步显示拖动反馈并触发展厅切换。
- 主区域纵向拖动保持原有滚动语义，不切换展厅。
- 补充了主区域横滑的单元测试和独立 Playwright 真实路径验证。

## 最终验证

- `npm test -- --run src/medical-kiosk.test.js` -> PASS
- `npx playwright test tests/kiosk-main-area-swipe.spec.js` -> PASS
- `npm run build` -> PASS
