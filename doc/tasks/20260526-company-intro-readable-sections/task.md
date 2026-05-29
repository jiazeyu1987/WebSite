# 任务: 公司介绍内容分段阅读

## 任务目标

在保持“公司介绍”仍为一个卡片/面板的前提下，将内部内容按“发展历程、园区介绍、孵化平台”等字段分段展示，提升阅读便利性；不得恢复为多个字段卡片。

## 前置任务检查

- 最近相关任务目录：`doc/tasks/20260526-voice-toggle-inside-panel/`
- 最近相关任务状态：blocked: 代码完成，提交隔离阻塞。
- 阻塞原因：当前工作区同一文件中混有多个旧任务未提交改动，无法安全自动提交。
- 本任务处理方式：不继续旧任务提交；本次只修改公司介绍分段展示相关代码、测试和任务文档。

## 影响范围

- `src/company-detail-fields.js`
- `src/medical-kiosk.js`
- `src/medical-kiosk.css`
- `src/medical-kiosk.test.js`
- `src/showroom-app.js`
- `src/showroom-app.css`
- `src/showroom-app.test.js`
- `tests/showroom-app.spec.js`
- `tests/kiosk-gallery.spec.js`
- `doc/tasks/20260526-company-intro-readable-sections/`

## 约束

- 外层仍只显示一个“公司介绍”卡片/面板，不恢复多个字段卡片。
- 保留 `company.bilingualPublicFields` 固定字段的失败快查；缺少字段仍必须报错。
- 空字段值不渲染为分段。
- 不修改后端/API 契约、发布运行时、音频播放、路由逻辑或真实数据来源。
- 不新增 mock 成功值、fallback、兼容分支或测试专用前端控件。

## 里程碑

1. 已完成: 创建任务文档、记录 BDD 场景与验证计划。
2. 已完成: 编写失败测试，证明当前公司介绍还是单个段落，缺少分段标记。
3. 已完成: 最小实现公司介绍分段渲染和样式。
4. 已完成: 运行 focused test、受影响回归、构建、证据校验和收尾预览。
5. 阻塞: 若验证通过且提交隔离安全，只提交本任务改动；否则记录阻塞。

## 阻塞记录

- 2026-05-26: 本任务代码与验证已完成，但当前工作区同一文件中混有多个旧任务未提交改动，无法安全执行“只提交本任务改动”的自动提交。
- 影响：本任务暂不提交；需要先完成/提交/清理旧任务改动，或人工确认允许在当前混合工作区中继续提交。

## BDD 场景

BDD: 公司介绍按字段分段阅读 -> Given 用户打开公司详情 / When 公司介绍内容渲染 / Then 外层仍只有一个公司介绍面板，内部按非空字段显示多个分段，每段包含字段标题和对应内容。

BDD: 空字段不生成空分段 -> Given 某个公司介绍字段值为空 / When 公司介绍分段渲染 / Then 该字段标题和值不显示为空分段。

BDD: 字段契约仍失败快查 -> Given 后端缺少固定公司介绍字段 / When 用户打开公司详情 / Then 页面显示明确错误，不使用默认成功或 fallback 掩盖缺失字段。

## 预期验证

- RED: `npm test -- --run src/medical-kiosk.test.js -t "renders company introduction as readable sections"`
- RED: `npm test -- --run src/showroom-app.test.js -t "renders company introduction as readable sections"`
- GREEN: 上述 focused 测试通过。
- REGRESSION: `npm test -- --run src/medical-kiosk.test.js src/showroom-app.test.js`
- E2E: `npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js -g "company introduction|clicking the home hero|right-side introduction"`
- BUILD: `npm run build`
- EVIDENCE: `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260526-company-intro-readable-sections/frontend-feature-evidence.md`
- CLOSEOUT: task-closeout-cleanup preview。

## 当前状态

blocked: 代码完成，提交隔离阻塞
