# 首页公司详情播放按钮移至右侧语音面板

## 任务目标

按截图要求将首页公司详情页播放按钮从公司介绍面板左上角移动到右侧语音面板左上角红框位置，并确保大小、位置和产品详情页右侧播放按钮完全一致。

## 里程碑

1. 已完成：确认上一任务已完成，并创建本次任务记录。
2. 已完成：记录 BDD 场景并补充严格 TDD 的 RED 回归用例。
3. 已完成：最小化调整公司详情播放按钮归属到右侧语音面板槽位。
4. 已完成：运行目标单测、相关真实路径、完整回归和构建验证。
5. 已完成：执行任务收尾清理预览并完成提交。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js -t "places the company detail play button in the right voice panel matching the product detail button"` 先失败后通过。
- `npm test -- --run src/medical-kiosk.test.js` 通过。
- `npx playwright test tests/kiosk-gallery.spec.js -g "company detail keeps the voice-panel playback button|reference polish keeps company detail" --reporter=line` 通过。
- `npm run build` 通过。
- `npm test -- --run` 通过。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-company-detail-play-button-voice-panel-match/frontend-feature-evidence.md` 通过。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-company-detail-play-button-voice-panel-match --mode preview` 通过。

## 当前状态

已完成。

## Current Status

completed

## 完成记录

- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-company-detail-play-button-voice-panel-match/frontend-feature-evidence.md` -> PASS。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-company-detail-play-button-voice-panel-match --mode preview` -> PASS，无需删除文件。
- 公司详情页播放按钮已从右侧公司介绍面板移入右侧语音面板 `[data-voice-panel-toggle-slot]`。
- 公司详情播放按钮复用产品详情语音面板按钮的 `kiosk-detail__speak` 样式、尺寸和深绿色状态。
- 公司介绍面板内不再渲染 `[data-company-detail-playback-button]`。
- 播放、暂停、`aria-label`、`title` 和图标状态保持原语义。

## 最终验证

- `npm test -- --run src/medical-kiosk.test.js -t "places the company detail play button in the right voice panel matching the product detail button"` -> PASS。
- `npm test -- --run src/medical-kiosk.test.js` -> PASS，46 个测试通过。
- `npx playwright test tests/kiosk-gallery.spec.js -g "company detail keeps the voice-panel playback button|reference polish keeps company detail" --reporter=line` -> PASS，2 个真实路径测试通过。
- `npm test -- --run` -> PASS，110 个测试通过。
- `npm run build` -> PASS，生成 `dist/assets/index-DNHNYVVU.js` 与 `dist/assets/index-BXM4ZPGR.css`。

## Cleanup Keep

- `doc/tasks/20260605-company-detail-play-button-voice-panel-match/frontend-feature-evidence.md`

## 约束

- 不改后端接口、release contract、音频播放状态机或数据来源。
- 不增加 fallback、mock 成功或静默降级。
- 公司详情页播放按钮必须复用产品详情右侧语音面板按钮的槽位和样式。
