# 通用语音面板播放按钮移至顶部槽位

## 任务目标

按截图要求将非详情页右侧语音面板播放按钮从底部红框位置移动到顶部左侧黄色位置，并让位置、大小和深绿色样式与详情页语音面板播放按钮保持一致。

## 里程碑

1. 已完成：确认前序相关任务已完成，并创建本次任务记录。
2. 已完成：记录 BDD 场景并补充严格 TDD 的 RED 回归用例。
3. 已完成：最小化调整通用语音面板播放按钮归属到顶部槽位。
4. 已完成：运行目标单测、真实路径、构建、全量回归和证据校验。
5. 已完成：执行任务收尾清理预览并提交。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js -t "places the public voice panel play button in the header slot matching detail playback"` 先失败后通过。
- `npm test -- --run src/medical-kiosk.test.js` 通过。
- `npx playwright test tests/kiosk-gallery.spec.js -g "mobile portrait voice panel starts compact and can expand on demand|public voice panel keeps playback in the header slot" --reporter=line` 通过。
- `npm run build` 通过。
- `npm test -- --run` 通过。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-voice-panel-play-button-header/frontend-feature-evidence.md` 通过。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-voice-panel-play-button-header --mode preview` 通过。

## 当前状态

已完成。

## Current Status

completed

## 完成记录

- 通用语音面板播放按钮已从 `[data-voice-copy]` 后移入 `[data-voice-panel-toggle-slot]`。
- 播放按钮复用详情页的 `kiosk-detail__speak` 与 `kiosk-voice__toggle-slot--product-playback` 深绿色顶部槽位样式。
- 移动端真实路径验证中补充 `flex: 0 0 auto`，避免按钮被控制区挤压到详情页尺寸下限以下。
- `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260605-voice-panel-play-button-header/frontend-feature-evidence.md` -> PASS。
- `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260605-voice-panel-play-button-header --mode preview` -> PASS。

## 约束

- 不修改后端接口、音频数据来源、播放状态机或详情页既有行为。
- 不新增 fallback、mock 成功或静默降级。
- 播放按钮必须复用详情页语音面板顶部槽位与深绿色面板按钮样式。

## Cleanup Keep

- doc/tasks/20260605-voice-panel-play-button-header/frontend-feature-evidence.md
