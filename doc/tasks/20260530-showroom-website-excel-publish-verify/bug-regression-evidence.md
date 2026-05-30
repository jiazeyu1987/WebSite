# Bug Regression Evidence: Website accepts explicit empty product names

## Bug Summary

The test tenant Website release generated from `D:\ProjectPackage\Int\IntRuoyi\resource\产品资料修改版-补充产品资料.xlsx` contained 160 products matching the Excel workbook, but Website runtime rejected the release because 81 products had an explicitly empty `nameCn`.

## Expected Behavior

If a release document contains the `nameCn` or `nameEn` field as a string, Website should preserve that string, including an empty string, so the runtime can display the release exactly as published from Excel. Missing fields still fail fast.

## Reproduction

`node doc\tasks\20260530-showroom-website-excel-publish-verify\scripts\verify-website-publish-flow.e2e.js`

Initial failure:

`showrooms[0].products[8].nameCn is required`

## Root Cause

`src/showroom-api.js` used `requireString` for product `nameCn` and `nameEn` in aggregate and release-document mapping. `requireString` treats blank strings as missing. Other release text values already use present-string semantics when the backend legitimately publishes empty strings.

## Regression Test

Added tests in `src/showroom-api.test.js`:

- `preserves an explicitly empty product Chinese name from the aggregate payload`
- `installs a release when a product Chinese name is explicitly empty`

## RED

RED: `npm run test -- src/showroom-api.test.js` -> FAIL, both new tests failed with `showrooms[0].products[0].nameCn is required`.

## GREEN

GREEN: `npm run test -- src/showroom-api.test.js` -> PASS.

GREEN: `node doc\tasks\20260530-showroom-website-excel-publish-verify\scripts\verify-website-publish-flow.e2e.js` -> PASS.

GREEN: `SHOWROOM_WEBSITE_PUBLISH_MODIFY_REFERENCE_IN_PLACE=1 node doc\tasks\20260530-showroom-website-excel-publish-verify\scripts\verify-website-publish-flow.e2e.js` -> PASS.

GREEN: `npm test` -> PASS, 10 test files and 93 tests passed.

GREEN: `npm run build` -> PASS.

## Verification

The final pre-merge E2E result is `D:\ProjectPackage\Int\IntRuoyi\worktrees\20260530-showroom-website-excel-publish-verify\output\playwright\showroom-website-excel-publish\website-publish-flow-result.json`. It records first release `20260530T124019Z-cdf9733a057e-609cb4c53071`, second release `20260530T124243Z-cdf9733a057e-609cb4c53071`, 160/160 products matched, and zero name mismatches after `product_001` was renamed in the source workbook.

After fast-forward merging backend, admin frontend, and Website, the merged-result E2E result is `D:\ProjectPackage\Int\IntRuoyi\worktrees\20260530-showroom-website-excel-publish-verify\output\playwright\showroom-website-excel-publish-after-merge\website-publish-flow-result.json`. It records test tenant first release `20260530T125656Z-cdf9733a057e-609cb4c53071`, second release `20260530T125940Z-cdf9733a057e-609cb4c53071`, 160/160 products matched, and zero name mismatches against the merged main Website at `http://127.0.0.1:4176`.

## Risk and Scope

The change only relaxes product display name validation from non-blank string to present string. It does not substitute English names, product codes, mock values, or defaults. Missing `nameCn` or `nameEn` fields still fail fast.

## Blockers

None remaining for this regression. The source workbook still intentionally contains blank Chinese names for other products; Website now preserves those explicit blank values instead of failing the whole release.
