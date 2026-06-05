# 产品详情右侧讲解栏前端证据

## Feature Goal And Non-Goals

- Goal: 产品详情页改为左侧产品详情、右侧讲解栏，讲解文本和播放按钮只出现在右侧讲解栏。
- Non-goals: 不改后端接口、release contract、音频播放实现、展柜主页和公司详情页布局。

## Requirements And Acceptance IDs

- REQ-1: 产品详情页进入后，左侧只展示产品图片、标题、展厅/编码标签和产品详细字段。
- REQ-2: 右侧讲解栏展示产品讲解文本、语言切换、静音和播放/暂停按钮。
- REQ-3: 产品详情页不再把讲解栏放在 hero 或详情字段上方。
- REQ-4: 桌面端保持左右排布；窄屏和竖屏保持可用堆叠布局。

## UI Entry Points And Owned Files

- Entry point: `/` 医疗展柜 kiosk，进入展厅后点击产品卡片。
- Components/files: `src/medical-kiosk.js`, `src/medical-kiosk.css`, `src/medical-kiosk.test.js`, `tests/kiosk-detail.spec.js`。

## API Contracts And Data States

- API contract unchanged: 继续读取现有 `showrooms[].products[]` 产品字段、`subtitleZh/subtitleEn` 讲解文本、`audioZh/audioEn` 音频。
- Data state: 未新增 mock 成功、fallback、静默降级或默认成功值。

## BDD Scenarios

BDD: 产品详情左侧只展示产品信息右侧展示讲解 -> Given 用户进入展柜产品详情页；When 页面渲染完成；Then 产品图片、标题、标签和产品详细信息位于左侧详情区，讲解文本和讲解播放按钮位于右侧讲解栏，左侧详情区不包含讲解按钮或讲解文案。

## RED

RED: `npm test -- --run src/medical-kiosk.test.js -t "places product details on the left and narration in the right-side panel"` -> FAIL, 当前产品详情页没有左右布局容器，`productDetail.contains(layout)` 断言失败。

## GREEN

GREEN: `npm test -- --run src/medical-kiosk.test.js -t "places product details on the left and narration in the right-side panel"` -> PASS。

## Verification

- `npm test -- --run src/medical-kiosk.test.js` -> PASS, 43 tests passed。
- `npx playwright test tests/kiosk-detail.spec.js --reporter=line` -> PASS, 3 tests passed。
- `npm run build` -> PASS。

## Responsive Accessibility Loading Empty Error Permission

- Responsive: Playwright 覆盖 390x844 中文详情路径、459x720 英文详情路径和 1366x768 桌面左右排布路径。
- Accessibility: 语言、静音、播放按钮继续使用既有 `aria-label`/`title` 合同；播放按钮仍在右侧讲解栏内可访问。
- Loading/empty/error/permission: 本次不改加载、空状态、错误状态和权限合同；相关 `medical-kiosk` 回归测试通过。

## E2E Path

- `tests/kiosk-detail.spec.js` 验证真实用户路径：进入展厅、点击产品卡片、检查左侧产品详情与右侧讲解栏 DOM 分离和桌面几何位置，再点击播放/静音按钮。

## Blockers And Follow-Up

- 无阻塞。
- in-app Browser 工具本轮未暴露可调用接口；已用 Playwright 本地真实浏览器路径完成验证。
