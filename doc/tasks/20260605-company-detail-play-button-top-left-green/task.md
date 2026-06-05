# 首页公司详情播放按钮位置和颜色调整

## 任务目标

按用户要求将首页公司详情页的播放按钮从底部大按钮区域移动到详情面板顶部左侧，并将按钮主色从深蓝色改为深绿色，保持与产品详情讲解按钮一致。

## 里程碑

1. 已完成：确认上一任务已完成，并创建本次任务记录。
2. 已完成：记录 BDD 场景并补充严格 TDD 的 RED 回归用例。
3. 已完成：最小化调整首页公司详情按钮 DOM 位置与绿色样式。
4. 已完成：运行目标单测、相关回归、构建和证据校验。
5. 已完成：执行任务收尾清理预览。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js -t "places the company detail play button at the top-left of the introduction panel with green styling"` 先失败后通过。
- `npm test -- --run src/medical-kiosk.test.js` 通过。
- `npx playwright test tests/kiosk-gallery.spec.js -g "company detail keeps the top-left playback button|reference polish keeps company detail" --reporter=line` 通过。
- `npm run build` 通过。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-company-detail-play-button-top-left-green/frontend-feature-evidence.md` 通过。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-company-detail-play-button-top-left-green --mode preview` 通过。

## 当前状态

已完成。

## 完成记录

- 首页公司详情播放按钮已移动到右侧公司介绍面板 header 左侧。
- 底部 `data-company-detail-play-dock` 不再渲染。
- 公司详情播放按钮新增深绿色主色 `#1f6f4a`，播放/暂停标签和图标状态保持原合同。

## 最终验证

- `npm test -- --run src/medical-kiosk.test.js -t "places the company detail play button at the top-left of the introduction panel with green styling"` -> PASS。
- `npm test -- --run src/medical-kiosk.test.js` -> PASS，46 tests passed。
- `npx playwright test tests/kiosk-gallery.spec.js -g "company detail keeps the top-left playback button|reference polish keeps company detail" --reporter=line` -> PASS，2 tests passed。
- `npm run build` -> PASS。
- `npm test -- --run` -> PASS，110 tests passed。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-company-detail-play-button-top-left-green/frontend-feature-evidence.md` -> PASS。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-company-detail-play-button-top-left-green --mode preview` -> PASS，无删除项、无阻塞。

## 验证说明

- 已尝试运行整份 `npx playwright test tests/kiosk-gallery.spec.js --reporter=line`，失败项为展厅默认讲解、产品卡数量定位、reload 后首页入口等待超时等既有无关用例，不属于本次公司详情播放按钮路径。

## 约束

- 不改后端接口、release contract、音频播放状态机或数据来源。
- 不增加 fallback、mock 成功或静默降级。
- 用户明确要求该按钮改为深绿色；该处允许偏离统一样式文件的默认蓝色主按钮规则。

## Cleanup Keep

- `doc/tasks/20260605-company-detail-play-button-top-left-green/frontend-feature-evidence.md`
