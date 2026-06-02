# Frontend Feature Evidence: 桌面端根路径恢复上次展柜

## Feature Goal

让 Website 根路径 kiosk 在同一浏览器或桌面端 WebView 重新打开后恢复上次打开的展柜页，而不是默认回到首页。

## Non-Goals

- 不修改后端 API、release 数据契约、数据库或 EXE 外壳。
- 不新增测试专用 UI 控件，不隐藏加载或接口错误。
- 不影响 `/showroom` 消费端入口既有行为。

## Requirements And Acceptance

- AC-1：用户从根路径 `/` 切换到某个展柜后，应用保存该展柜的稳定 key。
- AC-2：用户刷新或重新打开根路径 `/` 后，应用恢复到保存的展柜页。
- AC-3：如果用户在产品详情页关闭或刷新，下次只恢复所属展柜页，不恢复产品详情页。
- AC-4：如果保存的展柜 key 不存在于当前 release，页面显示明确错误 `KIOSK_LAST_OPENED_HALL_NOT_FOUND`，不静默回首页。
- AC-5：展柜顺序变化时按展柜稳定 key 恢复，不按旧槽位误恢复。

## Entry Points And Owned Files

- Route：`/`
- Component flow：`createMedicalKioskApp`
- Files：
  - `src/medical-kiosk.js`
  - `src/medical-kiosk.test.js`
  - `tests/kiosk-last-opened-hall.spec.js`

## API Contracts And Data States

- API contract unchanged：Website 继续读取 scoped release current、manifest、document 和 asset。
- Client state：新增 `localStorage` key `medical-kiosk-last-opened-hall`，值为 `home` 或 `getActiveCategoryId(hall)`。
- Error state：保存的展柜 key 不在当前 release 中时进入现有 kiosk error view。

## BDD

BDD: 桌面端根路径恢复上次展柜 -> Given 用户在 Website 根路径 kiosk 进入某个展柜 / When 桌面端 WebView 或浏览器重新打开根路径 / Then kiosk 必须恢复到上次展柜页，而不是默认回到首页。

## RED

RED: `npm test -- --run src/medical-kiosk.test.js -t "restores the last opened hall across remounts by stable hall key"` -> FAIL，remount 后 `data-active-category-id` 为 `home`，预期 `neurology`。

## GREEN

GREEN: `npm test -- --run src/medical-kiosk.test.js -t "restores the last opened hall across remounts by stable hall key"` -> PASS。
GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS，41 个用例通过。
GREEN: `npx playwright test tests/kiosk-last-opened-hall.spec.js` -> PASS。

## Verification

Verification: 新增单元测试、全量 medical kiosk 单测和 Playwright 根路径真实页面回归均已通过。

## UX And State Checks

- Responsive：Playwright 使用移动竖屏 `390x844` 验证根路径操作与刷新。
- Accessibility：复用既有按钮、标题和产品卡片语义，没有新增隐藏交互控件。
- Loading：初始化仍显示既有加载态。
- Empty：无保存 key 时默认 `home`，属于正常初始状态。
- Error：保存 key 不存在时显示明确错误。
- Permission：公开 Website 无权限变更。

## Blockers

None.
