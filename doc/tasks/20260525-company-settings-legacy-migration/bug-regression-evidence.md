# Bug Regression Evidence: 旧公司详情设置导致启动崩溃

## Bug Summary And Expected Behavior

- Symptom: 旧浏览器本机设置缺少新增字段 `imageTextFontSize` 时，应用启动抛出 `KIOSK_COMPANY_DETAIL_SETTINGS_INVALID`。
- Expected: 只对旧版四项有效设置执行一次迁移，补入默认 `imageTextFontSize` 并写回 localStorage；其他非法设置继续 fail-fast。

## Reproduction Command Or Path

- Path: 在浏览器 localStorage 写入旧版 `medical-kiosk-company-detail-settings` 后打开 `/`。
- Command: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"`

## Root Cause

- `normalizeCompanyDetailSettings` 对所有定义的 setting key 都直接解析，旧 localStorage 对象缺少 `imageTextFontSize` 时会把 `undefined` 解析成非法值。

## Regression Test Added Or Updated

- Updated: `src/medical-kiosk.test.js`
- New regression covers valid legacy four-field settings migration and preserves invalid settings fail-fast behavior.

## RED Command And Expected Failure

- RED: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"` -> expected FAIL before fix because valid legacy settings still throw `KIOSK_COMPANY_DETAIL_SETTINGS_INVALID`.

## GREEN Command And Passing Result

- GREEN: `npm test -- --run src/medical-kiosk.test.js --testNamePattern "company detail settings"` -> PASS
- GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS
- GREEN: `npx playwright test tests/kiosk-gallery.spec.js --grep "company detail settings sliders" --reporter=line` -> PASS
- GREEN: `npx playwright test tests/kiosk-gallery.spec.js tests/kiosk-detail.spec.js --reporter=line` -> PASS
- GREEN: `npm run build` -> PASS

## Verification

- Valid legacy settings `{ titleFontSize, cardTitleFontSize, detailTextFontSize, audioVolume }` are upgraded with `imageTextFontSize: 44` and persisted back to localStorage.
- Invalid settings with unknown fields or out-of-range values still throw `KIOSK_COMPANY_DETAIL_SETTINGS_INVALID`.
- Unit tests, affected browser regression, and production build passed.

## Risk And Regression Scope

- Compatibility path is deliberately limited to a valid legacy settings object missing only `imageTextFontSize`.
- Unknown fields, out-of-range values, malformed JSON, and unavailable localStorage remain hard failures.

## Blockers And Follow-Up Actions

- None.
