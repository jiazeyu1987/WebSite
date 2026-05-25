# Feature

## Feature Goal

- 在公司详情设置面板中新增产品卡片底部文字颜色配置，作用于截图红框对应的 `.kiosk-card__label`。
- 新增讲解栏文字大小 slider，作用于 `[data-voice-copy]` 与讲解预览文字。
- 保持所有文字大小 slider 的下限为 `1`，设置继续保存到浏览器本机并在刷新后恢复。

## Non-goals

- 不修改后端 API、release contract、IntRuoyi 数据或 `/showroom` 独立页面。
- 不新增 mock 数据、兼容降级或静默默认成功路径。
- 不改变产品卡片字段来源、公司详情字段来源、路由或语音播放按钮语义。

## Acceptance

- AC1：设置面板显示 6 个文字/音量 slider：标题、卡片标题、详情正文、图片文字、讲解栏文字、语音音量。
- AC2：设置面板显示 1 个颜色配置，`data-company-setting="cardLabelTextColor"`，用于调整产品卡片底部文字颜色。
- AC3：所有文字大小 slider 的 `min` 都为 `1`。
- AC4：调整讲解栏文字大小后，`[data-voice-copy]` 和讲解预览文字的 computed font-size 实时更新，并保存到 `localStorage`。
- AC5：调整产品卡片文字颜色后，`.kiosk-card__label` 的 computed color 更新，并保存到 `localStorage`。
- AC6：读取非法颜色配置时抛出 `KIOSK_COMPANY_DETAIL_SETTINGS_INVALID`，不静默替换为默认值。

## UI Entry Points And Owned Files

- Entry point：根路径 kiosk 页面，按首页进入公司详情，点击 `data-company-detail-settings-toggle` 打开设置面板。
- DOM contract：
  - `data-company-detail-settings-panel`
  - `data-company-setting-slider`
  - `data-company-setting-color`
  - `data-company-setting="voiceTextFontSize"`
  - `data-company-setting="cardLabelTextColor"`
- Owned files：
  - `src/medical-kiosk.js`
  - `src/medical-kiosk.css`
  - `src/medical-kiosk.test.js`
  - `tests/kiosk-gallery.spec.js`

## API Contracts And Data States

- 后端 API：无变更。
- 持久化：浏览器本机 `localStorage` key 仍为 `medical-kiosk-company-detail-settings`。
- 校验：颜色值必须是 `#rrggbb` 形式；未知字段、缺失字段、越界 slider 值继续 fail fast。
- 音频：本任务不改变现有音量与静音按钮关系。

## BDD Scenarios

BDD: 设置产品卡片文字颜色 -> Given 用户进入公司详情并打开设置面板 / When 修改产品卡片文字颜色配置 / Then 非首页产品卡片 `.kiosk-card__label` 的 computed color 使用该颜色。

BDD: 设置讲解栏文字大小 -> Given 用户进入公司详情并打开设置面板 / When 调整讲解栏文字大小 slider / Then `[data-voice-copy]` 的 computed font-size 实时更新并保存。

BDD: 非法颜色失败 -> Given 浏览器保存非法颜色值 / When 应用启动读取设置 / Then 抛出 `KIOSK_COMPANY_DETAIL_SETTINGS_INVALID`，不静默替换为默认颜色。

## RED Evidence

RED: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"` -> FAIL，expected reason: 设置面板仍只有 5 个 slider，缺少 `voiceTextFontSize`，且不存在 `cardLabelTextColor` 颜色输入。

RED: `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line` -> FAIL，expected reason: `[data-company-setting-slider]` 数量为 5 而不是 6。

## GREEN Evidence

GREEN: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"` -> PASS，6 个定向测试通过。

GREEN: `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line` -> PASS，真实页面路径设置面板断言通过。

GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS，27 个 kiosk 单测通过。

GREEN: `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-company-detail-image-fill.spec.js --reporter=line` -> PASS，16 个 Playwright 测试通过。

GREEN: `npm run build` -> PASS，生产构建通过。

GREEN: `npm test -- --run` -> PASS，6 个测试文件共 62 个测试通过。

## Verification

- Responsive：设置面板沿用现有公司详情面板布局，新增颜色行和 slider 行使用同一行模型，未新增固定宽度溢出文本。
- Accessibility：设置按钮、slider、颜色输入均保留 label/aria 语义；新增颜色输入使用可聚焦的原生控件。
- Loading：无新增加载态；设置读取发生在客户端初始化，非法配置直接抛错。
- Empty：无新增空态；没有公司详情数据时不会打开设置面板路径。
- Error：非法颜色、未知字段、缺失字段、越界 slider 值均保持 fail fast。
- Permission：无权限模型变更。
- E2E path：Playwright 从真实根路径进入公司详情，打开设置面板，调整 slider 和颜色输入，验证 computed style，并刷新验证持久化。

## Blockers

- 无阻塞。

## Follow-up Skills

- 收尾使用 `task-closeout-cleanup` 预览确认无临时产物需要清理。
