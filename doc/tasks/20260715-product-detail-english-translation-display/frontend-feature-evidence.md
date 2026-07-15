# Frontend Feature Evidence

## Feature Goal And Non-Goals

- Goal: 产品详情英文页使用中文详情页的字段集合和顺序，并显示对应英文标题与英文值。
- Non-goals: 不改接口契约、不改后台翻译服务、不做视觉重构、不为缺失英文翻译显示中文兜底。

## Requirements And Acceptance

- REQ-1: 中文详情有值的字段决定产品详情展示集合。
- REQ-2: 英文详情仅使用对应字段的 `labelEn` 和 `valueEn` 显示。
- REQ-3: 中文详情无值的英文独有字段不得只在英文页出现。
- REQ-4: 中文有值但英文翻译缺失时显式报错，不静默隐藏成另一套字段。

## Entry Points And Owned Files

- UI entry: Website 展厅产品卡片 -> 产品详情页 -> 语言切换。
- Owned files: `src/medical-kiosk.js`, `src/medical-kiosk.test.js`, `tests/kiosk-detail.spec.js`。

## API Contracts And Data States

- API contract: 继续消费 `bilingualPublicFields[]` 的 `fieldCode / labelZh / labelEn / valueZh / valueEn`。
- Data state: `valueZh` 决定字段是否属于产品中文详情；英文状态显示 `valueEn`，缺失时 fail-fast。

## BDD

- `BDD: 英文产品详情沿用中文字段集合 -> Given 已发布产品中文详情包含在售国家、BU、适应症、卖点文案、型号规格等字段；When 用户切换到英文详情；Then 页面显示与中文详情一致的业务字段集合和顺序，字段标题和值为英文翻译内容或对应英文格式内容。`

## RED / GREEN

- RED: `npm test -- --run src/medical-kiosk.test.js -t "renders English product details from the same field set as Chinese details"` -> FAIL，英文详情显示中文无值的 `English-only Note`。
- GREEN: `npm test -- --run src/medical-kiosk.test.js -t "renders English product details from the same field set as Chinese details"` -> PASS。
- GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS，75 tests passed。
- GREEN: `npx playwright test tests/kiosk-detail.spec.js -g "opens a kiosk product detail page in English"` -> PASS。
- GREEN: `npx playwright test tests/kiosk-detail.spec.js` -> PASS，3 tests passed。

## UI State Checks

- Responsive/browser path: `tests/kiosk-detail.spec.js` 覆盖 459x720 英文产品详情与 1366x768 桌面详情。
- Loading/error: 维持现有加载与错误页；缺失英文翻译走现有 render error 路径。
- Accessibility/controls: 英文浏览器用例继续验证语言按钮、静音按钮、讲解播放按钮和返回按钮。

## Verification

- PASS: `npm test -- --run src/medical-kiosk.test.js`，75 tests passed。
- PASS: `npx playwright test tests/kiosk-detail.spec.js`，3 tests passed。

## Blockers And Follow-Up

- 当前代码不会自动生成缺失英文翻译；若正式数据缺少 `valueEn`，需要先通过产品管理一键翻译并发布补齐数据。
