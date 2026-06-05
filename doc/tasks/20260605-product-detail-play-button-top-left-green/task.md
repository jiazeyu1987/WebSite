# 产品详情讲解按钮位置和颜色调整

## 任务目标

按截图要求将产品详情右侧讲解栏的播放按钮从底部大按钮位置移动到讲解栏顶部左侧主按钮位置，并将按钮主色从深蓝色改为深绿色。

## 里程碑

1. 已完成：确认上一任务文档已完成，创建本次任务记录。
2. 已完成：记录 BDD 场景并补充严格 TDD 的 RED 回归用例。
3. 已完成：最小化调整产品详情讲解栏按钮 DOM 位置与面板按钮颜色。
4. 已完成：运行目标单测、相关回归、构建和证据校验。
5. 已完成：执行任务收尾清理预览。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js -t "places the product narration play button at the top-left of the narration panel with green panel styling"` 先失败后通过。
- `npm test -- --run src/runtime-playback-button.test.js src/medical-kiosk.test.js` 通过。
- `npx playwright test tests/kiosk-detail.spec.js --reporter=line` 通过。
- `npm run build` 通过。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-product-detail-play-button-top-left-green/frontend-feature-evidence.md` 通过。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-product-detail-play-button-top-left-green --mode preview` 通过。

## 当前状态

已完成。

## 完成记录

- 产品详情页讲解栏的播放按钮已移动到 `[data-voice-panel-toggle-slot]` 顶部左侧槽位。
- 产品详情讲解栏底部不再重复渲染播放按钮；公司详情、展柜主页和展厅讲解按钮位置不变。
- 产品详情讲解栏播放按钮新增深绿色主色 `#1f6f4a`，播放/暂停标签和图标状态保持原合同。

## 最终验证

- `npm test -- --run src/medical-kiosk.test.js -t "places the product narration play button at the top-left of the narration panel with green panel styling"` -> PASS。
- `npm test -- --run src/runtime-playback-button.test.js src/medical-kiosk.test.js` -> PASS，47 tests passed。
- `npx playwright test tests/kiosk-detail.spec.js --reporter=line` -> PASS，3 tests passed。
- `npm run build` -> PASS。
- `npm test -- --run` -> PASS，109 tests passed。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-product-detail-play-button-top-left-green/frontend-feature-evidence.md` -> PASS。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-product-detail-play-button-top-left-green --mode preview` -> PASS，无删除项、无阻塞。

## Cleanup Keep

- `doc/tasks/20260605-product-detail-play-button-top-left-green/frontend-feature-evidence.md`

## 约束

- 不改后端接口、release contract、音频播放状态机或数据来源。
- 不增加 fallback、mock 成功或静默降级。
- 用户明确要求该按钮改为深绿色；该处允许偏离统一样式文件的默认蓝色主按钮规则。
