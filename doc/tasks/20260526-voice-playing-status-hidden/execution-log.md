# 执行记录: 播放语音时隐藏正在播放文案

## BDD 场景

BDD: 播放语音后不显示正在播放文案 -> Given 用户在中文语音面板中看到播放语音讲解按钮, When 用户点击播放语音讲解且音频进入播放状态, Then 页面正文不显示“正在播放语音讲解”。

BDD: 详情页不显示点击播放提示 -> Given 用户进入公司详情页, When 音频处于空闲状态, Then 页面正文不显示“点击播放语音讲解”。

BDD: 详情页播放后不显示正在播放文案 -> Given 用户进入公司详情页, When 用户点击播放语音讲解且音频进入播放状态, Then 页面正文不显示“正在播放语音讲解”。

BDD: 播放状态由图标与辅助属性表达 -> Given 播放按钮是图标按钮, When 播放状态变化为 playing, Then 按钮 `aria-label` 变为“暂停讲解”，声波激活，按钮内部不显示可见文字。

BDD: 隐藏文案不改变业务边界 -> Given 现有语音播放、静音、语言和展开收起逻辑可用, When 移除可见播放状态文案, Then 不改变音频源、接口、语言切换、静音和页面切换逻辑。

## 复现

REPRO: in-app browser `http://127.0.0.1:4173/` -> 点击 `[data-speech-toggle]` 后，页面正文显示“正在播放语音讲解”。用户明确要求该文案不要显示。

REPRO: in-app browser `http://127.0.0.1:4173/` -> 进入公司详情页后，右上角状态区域显示“点击播放语音讲解”。用户明确指出详情页仍包含该文案。

## RED

RED: `npm test -- --run src/medical-kiosk.test.js -t "keeps the public narration playing status hidden"` -> FAIL, expected reason: current UI renders `<p data-voice-playback-state>正在播放语音讲解</p>` after playback starts, while the new requirement says this text must not display.

RED: `npm test -- --run src/medical-kiosk.test.js -t "keeps company detail idle and playing narration status text hidden"` -> FAIL, expected reason: company detail currently renders `<p data-speaking-state>点击播放语音讲解</p>` in idle state.

## GREEN

GREEN: `npm test -- --run src/medical-kiosk.test.js -t "keeps the public narration playing status hidden"` -> PASS.

GREEN: `npm test -- --run src/medical-kiosk.test.js -t "keeps company detail idle and playing narration status text hidden"` -> PASS.

## REGRESSION

GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS, 35 tests.

GREEN: `npm test -- --run` -> PASS, 8 files / 80 tests. 说明: 当前工作区包含未提交的按钮图标等任务改动，因此全量测试数量包含这些任务新增测试。

GREEN: `npm run build` -> PASS.

## 浏览器验证

GREEN: in-app browser `http://127.0.0.1:4173/` -> PASS. 点击 `[data-speech-toggle]` 后，页面正文不包含“正在播放语音讲解”，`[data-voice-playback-state]` 不存在，播放按钮 `aria-label` 为“暂停讲解”，按钮内部文本为空，声波 `data-wave-active="true"`。

GREEN: in-app browser `http://127.0.0.1:4173/` -> PASS. 进入公司详情页后，idle 状态页面正文不包含“点击播放语音讲解”或“正在播放语音讲解”，`[data-speaking-state]` 不存在；点击播放后仍不包含这两段文案，`[data-speaking-state]` 仍不存在，播放按钮 `aria-label` 为“暂停讲解”，声波 `data-wave-active="true"`。

说明: 页面仍提示“更新失败，当前仍运行 release 20260525T064053Z-3ab8a47ba5e0”，但播放状态验证来自当前真实运行页面，未使用 mock 或 fallback。

## 收尾

- BLOCKED_HISTORY: 2026-05-26 -> 用户曾切换到新的语音面板按钮位置任务，且当前工作区存在多项未提交混合改动；本任务当时先标记为 blocked，避免混入新任务提交。

GREEN: `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc\tasks\20260526-voice-playing-status-hidden\frontend-feature-evidence.md` -> PASS, Frontend feature evidence is valid.

GREEN: `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc\tasks\20260526-voice-playing-status-hidden\bug-regression-evidence.md` -> PASS, Bug regression evidence is valid.

GREEN: `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260526-voice-playing-status-hidden --mode preview` -> PASS, status `ready`; preview suggested removing only the temporary `bug-regression-evidence.md` and `frontend-feature-evidence.md`, with no blocked items or warnings.

GREEN: `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260526-voice-playing-status-hidden --mode preview` -> PASS after removing temporary evidence files, status `ready`, delete `<none>`, blocked `<none>`, warnings `<none>`.
