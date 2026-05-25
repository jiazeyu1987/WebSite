# 任务：产品卡片文字颜色与讲解栏文字大小设置

## 任务目标

- 在现有公司详情设置面板中新增一个配置，用于调整截图红框中的产品卡片底部文字颜色，即 `.kiosk-card__label`。
- 新增一个 slider，用于调整讲解栏文字大小，即 `[data-voice-copy]` 和讲解预览文字。
- 设置继续保存到浏览器本机，刷新或重新进入页面后生效。

## 前置任务检查

- 最近同仓任务：`20260525-company-settings-legacy-migration`。
- 前置任务状态：Completed，已提交为 `8cb2631`。
- 结论：前置任务完成，本任务在现有设置面板和本机设置 schema 基础上扩展。

## 范围

- `src/medical-kiosk.js`
- `src/medical-kiosk.css`
- `src/medical-kiosk.test.js`
- `tests/kiosk-gallery.spec.js`
- `doc/tasks/20260525-card-label-color-voice-text-slider/**`

## 非目标

- 不修改后端 API、release contract、IntRuoyi 数据或 `/showroom` 独立页面。
- 不新增泛化 fallback，不吞未知字段、非法颜色或非法 slider 值。
- 不改变产品卡片字段来源、公司详情字段来源、路由或播放按钮语义。

## BDD 场景

- BDD: 设置产品卡片文字颜色 -> Given 用户进入公司详情并打开设置面板 / When 修改产品卡片文字颜色配置 / Then 非首页产品卡片 `.kiosk-card__label` 的 computed color 使用该颜色。
- BDD: 设置讲解栏文字大小 -> Given 用户进入公司详情并打开设置面板 / When 调整讲解栏文字大小 slider / Then `[data-voice-copy]` 的 computed font-size 实时更新并保存。
- BDD: 非法颜色失败 -> Given 浏览器保存非法颜色值 / When 应用启动读取设置 / Then 抛出 `KIOSK_COMPANY_DETAIL_SETTINGS_INVALID`，不静默替换为默认颜色。

## 里程碑

- [x] M1：建立任务记录，确认前置任务完成并记录 BDD 场景。
- [x] M2：先补 RED 测试，证明颜色配置和讲解栏文字大小 slider 尚不存在。
- [x] M3：最小实现颜色配置、讲解栏文字大小 slider、CSS 变量和持久化校验。
- [x] M4：运行定向单测、E2E、构建和证据校验。
- [x] M5：执行 closeout 预览，验证通过后单独提交本任务改动。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"`
- `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line`
- `npm test -- --run src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-company-detail-image-fill.spec.js --reporter=line`
- `npm run build`
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-card-label-color-voice-text-slider/frontend-feature-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-card-label-color-voice-text-slider --mode preview`

## 当前状态

- 状态：completed
- 已完成：
  - 已建立任务记录。
  - 已确认前置任务完成。
  - 已记录 BDD 场景。
  - 已补充 RED 测试，证明设置面板缺少 `voiceTextFontSize` slider 与 `cardLabelTextColor` 颜色配置。
  - 已实现 `voiceTextFontSize` slider、`cardLabelTextColor` 颜色配置、CSS 变量、持久化校验和 legacy schema 明确迁移。
  - 已完成定向单测、Playwright E2E、生产构建、完整 Vitest 回归和前端功能证据校验。
  - 已执行 task closeout 预览，结果为 ready，无删除项、阻塞或警告。
- 阻塞与影响：
  - 暂无阻塞。

## 最终验证结果

- `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"`：PASS。
- `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line`：PASS。
- `npm test -- --run src/medical-kiosk.test.js`：PASS。
- `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-company-detail-image-fill.spec.js --reporter=line`：PASS。
- `npm run build`：PASS。
- `npm test -- --run`：PASS。
- `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-card-label-color-voice-text-slider/frontend-feature-evidence.md`：PASS。
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-card-label-color-voice-text-slider --mode preview`：PASS，status ready。

## Cleanup Keep

- `doc/tasks/20260525-card-label-color-voice-text-slider/frontend-feature-evidence.md`
