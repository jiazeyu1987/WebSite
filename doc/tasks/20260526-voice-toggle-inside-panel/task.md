# 任务: 语音面板展开按钮移入面板内

## 任务目标

按用户截图要求，将黄框中的语音面板展开/收起按钮放入红框位置，即按钮应位于语音面板卡片内部左侧区域，而不是悬在面板外部上方。

## 前置任务检查

- 最近任务目录：`doc/tasks/20260526-voice-playing-status-hidden/`
- 最近任务状态：blocked。
- 阻塞原因：用户切换到本次新任务，且当前工作区存在多项未提交混合改动。
- 本任务处理方式：不继续旧任务提交；本次只修改语音面板按钮位置相关 DOM/CSS/测试和任务文档。

## 影响范围

- `src/medical-kiosk.js`
- `src/medical-kiosk.css`
- `src/medical-kiosk.test.js`
- `tests/kiosk-gallery.spec.js`
- `doc/tasks/20260526-voice-toggle-inside-panel/`

## 约束

- 不修改音频播放、静音、语言切换、展开收起状态机、发布运行时或 API 契约。
- 不新增 mock 成功、fallback、兼容分支或测试专用前端控件。
- 不回退当前工作区已有按钮图标、公司介绍、播放状态文案等未提交任务改动。

## 里程碑

1. 已完成: 创建任务文档并记录 BDD 场景。
2. 已完成: 编写失败测试，证明展开/收起按钮目前不在语音面板左侧控制槽内。
3. 已完成: 最小修改语音面板结构和样式，让按钮进入面板内部红框位置。
4. 已完成: 运行 focused test、受影响回归、构建、证据校验和收尾预览。
5. 阻塞: 验证通过且无阻塞后只提交本任务改动。

## 阻塞记录

- 2026-05-26: 本任务代码与验证已完成，但当前工作区同一文件中混有多个旧任务未提交改动，无法安全执行“只提交本任务改动”的自动提交。
- 影响：本任务暂不提交；需要先完成/提交/清理旧任务改动，或人工确认允许在当前混合工作区中继续提交。

## BDD 场景

BDD: 展开按钮位于语音面板左侧内部 -> Given 用户在手机竖屏打开首页或展厅页 / When 语音面板处于收起状态 / Then 展开按钮应渲染在语音面板内部左侧控制槽，语言、静音与声波控件仍在右侧。

BDD: 展开收起行为保持不变 -> Given 展开按钮已移入面板内部 / When 用户点击该按钮 / Then `data-voice-panel-expanded` 正常切换，预览和正文显示规则保持不变。

## 预期验证

- RED: `npm test -- --run src/medical-kiosk.test.js -t "places the voice panel toggle inside the left side of the voice card"`
- GREEN: focused 测试通过。
- REGRESSION: `npm test -- --run src/medical-kiosk.test.js`
- E2E: `npx playwright test tests/kiosk-gallery.spec.js -g "mobile portrait voice panel starts compact"`
- BUILD: `npm run build`
- EVIDENCE: `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260526-voice-toggle-inside-panel/frontend-feature-evidence.md`
- CLOSEOUT: task-closeout-cleanup preview。

## 当前状态

blocked: 代码完成，提交隔离阻塞
