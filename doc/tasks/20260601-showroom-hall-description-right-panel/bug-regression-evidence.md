# Bug Regression Evidence: 展柜右侧描述改用展柜描述

## Bug Summary

用户进入 Website 根路径的任一展柜后，右侧讲解/描述栏错误显示该展柜第一个产品的 `subtitleZh/subtitleEn`。期望行为是展柜页显示展柜自身的 `description/descriptionEn`；只有点击产品进入产品详情后，才显示产品讲解。

## Expected Behavior

- 展柜 gallery 页右侧讲解栏显示当前展柜当前语言的 `description/descriptionEn`。
- 如果当前 release 的展柜描述为空，显示现有明确空状态文案 `当前展厅未发布公开描述。` / `No public hall description has been published.`。
- 产品详情页继续显示当前产品的 `subtitleZh/subtitleEn`，产品详细信息面板继续来自 `bilingualPublicFields`。

## Reproduction

- `npm test -- --run src/medical-kiosk.test.js -t "defaults the narration panel to the hall description when switching halls"`
- 修复前失败：展柜页右侧 copy 仍包含 `Chinese product narration`，没有包含 `Chinese hall description`。

## Root Cause

`src/medical-kiosk.js` 的 `resolveReadyViewData` 在 `state.screen === "gallery"` 时将 `narrationProduct` 自动设为当前展柜第一个产品，因此展柜页右侧讲解栏优先渲染首个产品的 `subtitleZh/subtitleEn`，绕过了展柜自身的 `description/descriptionEn`。

## Regression Test

更新 `src/medical-kiosk.test.js`：

- `defaults the narration panel to the hall description when switching halls` 覆盖进入两个展柜后右侧栏显示展柜描述，并断言不显示首个产品讲解。
- `loads product detail from the backend, renders mapped fields, and plays English product audio` 增加断言：产品详情页仍显示产品讲解，并不显示展柜英文描述。

## RED

RED: `npm test -- --run src/medical-kiosk.test.js -t "defaults the narration panel to the hall description when switching halls"` -> FAIL, expected `Chinese hall description` but received `Chinese product narration`.

## GREEN

GREEN: `npm test -- --run src/medical-kiosk.test.js -t "defaults the narration panel to the hall description when switching halls"` -> PASS, 1 test passed.

## Regression Verification

- `npm test -- --run src/medical-kiosk.test.js` -> PASS, 36 tests passed.
- `npm run build` -> PASS.
- Real browser with real TEST backend at `http://127.0.0.1:5199/` -> PASS. Playwright opened the root page, entered `hall_01`, and verified right-side copy was `当前展厅未发布公开描述。` with no first-product narration.

## Risk And Scope

Scope is limited to choosing right-side narration text in `medical-kiosk` ready views. Product detail rendering, product audio, company detail, release loading, and API mapping are unchanged.

## Blockers And Follow-up

No blockers. Current real TEST release has empty `description/descriptionEn` for all 8展柜, so the fixed UI correctly shows the published empty-state message until backend data is populated.
