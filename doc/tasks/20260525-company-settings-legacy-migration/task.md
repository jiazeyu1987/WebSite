# 任务：公司详情旧本机设置迁移

## 任务目标

- 修复旧浏览器本机设置缺少 `imageTextFontSize` 时启动崩溃的问题。
- 仅允许从已存在的四项旧设置迁移到五项新设置，新增 `imageTextFontSize` 默认值。
- 保持未知字段、非法数值、损坏 JSON 和不可用 localStorage 的 fail-fast 行为不变。

## 前置任务检查

- 最近同仓任务：`20260525-kiosk-product-card-horizontal-fill`。
- 状态：Completed，已提交为 `55355de`。
- 影响：前置任务完成，本任务可独立修复公司详情设置读取逻辑。

## 范围

- `src/medical-kiosk.js`
- `src/medical-kiosk.test.js`
- `doc/tasks/20260525-company-settings-legacy-migration/**`

## 非目标

- 不修改 `/showroom`、产品卡片图片、公司详情布局、后端 API、release contract 或 IntRuoyi 数据。
- 不新增泛化 fallback，不吞未知字段或非法设置。

## BDD 场景

- BDD: 旧四项本机设置自动迁移 -> Given 浏览器保存旧版四项公司详情设置 / When 应用启动读取设置 / Then 应用不崩溃，自动补入默认 `imageTextFontSize`，并把升级后的五项设置写回 localStorage。
- BDD: 非法设置继续失败 -> Given 浏览器保存未知字段或非法数值 / When 应用启动读取设置 / Then 仍抛出 `KIOSK_COMPANY_DETAIL_SETTINGS_INVALID`。

## 里程碑

- [x] M1：建立任务记录并确认前置任务完成。
- [x] M2：补 RED 单测，复现旧四项设置启动崩溃。
- [x] M3：最小实现旧设置迁移并保持非法设置 fail-fast。
- [x] M4：运行定向单测、回归、构建和证据校验。
- [x] M5：closeout 预览并单独提交本任务改动。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"`
- `npm test -- --run src/medical-kiosk.test.js`
- `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line`
- `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js --reporter=line`
- `npm run build`
- `python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260525-company-settings-legacy-migration/bug-regression-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-company-settings-legacy-migration --mode preview`

## Cleanup Keep

- `doc/tasks/20260525-company-settings-legacy-migration/bug-regression-evidence.md`

## 当前状态

- 状态：completed
- 已完成：
  - 已建立任务记录。
  - 已确认前置任务完成。
  - 已记录 BDD 场景。
  - 已补 RED 单测，复现旧四项设置启动时缺少 `imageTextFontSize` 的崩溃。
  - 已实现最小迁移：仅当缺失字段正好是 `imageTextFontSize` 且旧四项全部存在时补默认值 `44` 并写回 localStorage。
  - 已确认未知字段、非法数值和其他缺失字段继续 fail-fast。
  - 已完成定向单测、完整单测、受影响 Playwright 回归和生产构建。
  - 已完成 bug regression evidence 校验。
  - 已完成 closeout 预览，结果为 delete `<none>`、blocked `<none>`、warnings `<none>`。
- 阻塞与影响：
  - 暂无阻塞。
