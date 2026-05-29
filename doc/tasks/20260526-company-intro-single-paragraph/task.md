# 任务: 公司介绍单段文本展示

## 任务目标

将公司详情中的多个公司介绍字段卡片合并为公司介绍卡片内的一段完整文本内容；页面只显示一整段公司介绍，不再显示多个字段卡片，并将标题文案从“公司介绍卡片”改为“公司介绍”。

## 前置任务检查

- 最近任务目录：`doc/tasks/20260526-company-detail-portrait-header-row/`
- 最近任务状态：blocked。
- 阻塞原因：缺少完整 GREEN/REGRESSION 验证证据且存在旧任务未提交改动。
- 本任务处理方式：不继续旧任务实现，不提交旧任务生产代码；本次只修改公司介绍单段展示相关代码、测试和任务文档。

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
- `doc/tasks/20260526-company-intro-single-paragraph/`

## 约束

- 保留 `company.bilingualPublicFields` 固定字段的失败快查；缺少字段仍必须报错，不允许 fallback。
- 不修改后端/API 契约、发布运行时、音频播放逻辑、路由逻辑或真实数据来源。
- 不新增 mock 成功值、测试专用前端控件或隐藏错误的兼容分支。
- 不回退当前工作区已有的按钮图标、播放按钮样式等旧任务改动。

## 里程碑

1. 已完成: 创建任务文档、记录 BDD 场景与验证计划。
2. 已完成: 编写失败测试，证明当前仍显示多个字段卡片且标题不是“公司介绍”。
3. 已完成: 最小实现公司介绍单段文本展示并调整样式。
4. 已完成: 更新受影响单元测试、E2E 断言和前端证据。
5. 已完成: 运行 focused test、受影响回归、构建、证据校验和收尾预览。
6. 阻塞: 验证通过后只提交本任务改动。

## 阻塞记录

- 2026-05-26: 公司介绍当前范围验证通过，但宽泛 Playwright 验证 `tests/showroom-app.spec.js tests/kiosk-gallery.spec.js` 仍有 2 个非本任务失败。
- 失败 1：`tests/kiosk-gallery.spec.js:311` 竖屏非首页产品卡图片高度断言失败，期望 `>= 99`，实际 `87.49688720703125`。
- 失败 2：`tests/kiosk-gallery.spec.js:555` 产品卡标签颜色断言失败，期望 `rgb(255, 51, 68)`，实际 `rgb(255, 255, 255)`。
- 影响：按仓库提交策略，宽泛验证未完全通过时暂不提交本任务改动；需要用户确认接受当前范围验证，或另开任务修复上述产品卡问题后再提交。

## BDD 场景

BDD: 公司介绍只显示一段完整文本 -> Given 用户打开公司详情 / When 公司介绍内容渲染 / Then 公司介绍卡片标题显示为“公司介绍”，字段内容合并为一段文本，页面不再显示多个字段卡片。

BDD: 公司介绍字段契约仍失败快查 -> Given 后端缺少固定公司介绍字段 / When 用户打开公司详情 / Then 页面显示明确错误，不用空段落、默认成功或 fallback 掩盖缺失字段。

## 预期验证

- RED: `npm test -- --run src/medical-kiosk.test.js -t "renders company introduction as one paragraph"`
- RED: `npm test -- --run src/showroom-app.test.js -t "renders company introduction as one paragraph"`
- GREEN: 上述 focused 测试通过。
- REGRESSION: `npm test -- --run src/medical-kiosk.test.js src/showroom-app.test.js`
- E2E: `npx playwright test tests/showroom-app.spec.js tests/kiosk-gallery.spec.js`
- BUILD: `npm run build`
- EVIDENCE: `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260526-company-intro-single-paragraph/frontend-feature-evidence.md`
- CLOSEOUT: task-closeout-cleanup preview。

## 当前状态

blocked
