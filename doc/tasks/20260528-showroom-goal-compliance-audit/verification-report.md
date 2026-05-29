# Showroom Goal Compliance Verification Report

Target: `D:\ProjectPackage\Int\IntRuoyi\实现目标\展厅目标最新.txt`

Verdict: FAIL / BLOCKED

The current implementation is partially aligned with the target, but it cannot be accepted as compliant. Product, company, and hall admin workflows are mostly present in code and covered by focused frontend/backend tests. The release path still violates the strict fail-fast requirement because release assembly can skip invalid halls/products, backend targeted verification fails, and the TEST public showroom release pointer is currently unavailable.

## Evidence Summary

### PASS - Product Administration Coverage

- Product draft save, publish, revision increment, AI translation, audio generation, cover generation, and validation endpoints are wired in `ruoyi-vue-pro/yudao-module-showroom/src/main/java/cn/iocoder/yudao/module/showroom/controller/ShowroomApiRuntime.java` at `saveProductDraft`, `translateProductFieldsToEn`, `publishProduct`, `generateProductNarrationAudio`, and `generateProductCoverImage`.
- Admin UI exposes product list, product detail, bilingual fields, version center, AI translation, narration audio, and AI cover controls in `yudao-ui-admin-vue3/src/views/showroom-admin/index.vue` and `ProductDetailDialog.vue`.
- Product cover and audio material diagnostics are represented in version bundle service and admin material blocker handling.

### PASS - Company Administration Coverage

- Company draft save publishes immediately through `publishCompany`, company AI translation is exposed through `translateCompanyFieldsToEn`, AI intro/audio endpoints are wired, and bilingual/detail fields are present in `CompanyWorkbench.vue`.
- Company release material checks require cover and both narration languages before release assembly.

### PASS - Hall Management Coverage

- Hall create/update/delete and product mapping endpoints are wired in `ShowroomApiRuntime.java`.
- Admin hall list and mapping dialog show hall name, English name, description, product count, selected products, and prevent saving an empty mapping through frontend contracts.
- Backend content service also rejects empty hall mappings.

### FAIL - Release Assembly Silently Skips Halls / Products

Requirement conflict: the target requires missing publish materials and AI/audio/file service failures to block and expose exact reasons. The release assembler still logs and skips invalid content:

- `ShowroomReleaseAssembler.java:89` skips halls without published mappings.
- `ShowroomReleaseAssembler.java:101` skips halls when preview/file resolution fails.
- `ShowroomReleaseAssembler.java:124` skips products for most runtime exceptions.
- `ShowroomReleaseAssembler.java:129` skips the hall if all mapped products were skipped.
- `ShowroomReleaseAssembler.java:138` throws only after no halls remain.

Impact: a company publish/release can succeed while a changed hall or mapped product is absent from the front showroom. This violates the target statement that, after hall edit and company publish, the front showroom must see the latest hall and `product_001`, and it also violates the repository no-fallback policy.

### BLOCKED - TEST Public Release Is Unavailable

Read-only verification:

- `curl.exe -i --max-time 10 "http://172.30.30.58:48081/showroom/sites/yingtai-showroom/stages/TEST/release/current"`
- Result: HTTP 503 with `SHOWROOM_RELEASE_UNAVAILABLE: Current release is unavailable.`

Health checks:

- `http://172.30.30.58:48081/actuator/health` returned 200.
- `http://172.30.30.58:8083/` returned 200.
- `http://172.30.30.58:8081/` returned 200.
- `show-int-ruoyi-test-status.bat` reported backend, frontend, website, MySQL, and Redis containers running.

Impact: the current public showroom release for `yingtai-showroom / TEST` cannot be verified, so the target requirement "front showroom sees latest hall and product_001" is blocked in the current environment.

### BLOCKED - Backend Targeted Verification Fails

Command:

```powershell
mvn -pl yudao-module-showroom "-Dtest=ShowroomProductContentTest,ShowroomCompanyContentTest,ShowroomHallContentTest,ShowroomVersionBundleServiceTest,ShowroomReleasePublisherServiceTest,ShowroomProductCoverImageServiceTest,ShowroomPersistentNarrationServiceTest" "-Dsurefire.failIfNoSpecifiedTests=false" test
```

Result: FAIL. 18 tests ran, 8 errored.

Observed blockers:

- `ShowroomPersistentNarrationServiceTest` has no tenant setup and fails with `TenantContextHolder 不存在租户编号！` when narration mapper methods require tenant context.
- `ShowroomReleasePublisherServiceTest` extends `AbstractShowroomReleaseDbTest`; fixture setup declares `DEFAULT_TENANT_ID = 1L`, but the test path still fails before publication with the same missing tenant context.

Impact: backend product/company audio persistence and release publisher behavior cannot be considered verified.

## Commands Run

- Website: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js` -> PASS, 38 tests.
- Website: `npm run build` -> PASS.
- Admin frontend scripts -> PASS, 29 focused tests:
  - `node scripts/showroom-admin-product-bilingual-tabs.test.mjs`
  - `node scripts/showroom-admin-product-cover-field.test.mjs`
  - `node scripts/showroom-admin-company-editable-fields.test.mjs`
  - `node scripts/showroom-admin-company-cover-upload.test.mjs`
  - `node scripts/showroom-admin-company-live-narration.test.mjs`
  - `node scripts/showroom-admin-hall-list.test.mjs`
  - `node scripts/showroom-admin-product-hall-operability.test.mjs`
  - `node scripts/showroom-admin-version-center.test.mjs`
- Backend targeted Maven verification -> FAIL, missing tenant context.
- TEST release pointer read-only check -> BLOCKED, `503 SHOWROOM_RELEASE_UNAVAILABLE`.

## Requirement Checklist

- Product basic/detail/advanced/English edit and draft save: PASS by implementation and admin tests.
- Product publish status/version/version-center traceability: PASS by implementation and admin tests, backend release verification BLOCKED.
- Product cover sync/list refresh persistence: PARTIAL PASS by implementation/tests, current release/front verification BLOCKED.
- Product AI translation keeps Chinese and saves editable English: PASS by implementation/tests.
- Product voice generates Chinese + English audio, playable and persistent: PARTIAL PASS by implementation/tests, backend narration persistence verification BLOCKED.
- Product AI cover generates real cover and syncs detail/list: PASS by implementation/tests, live service execution not mutated in this audit.
- Missing product required fields/service failure must fail explicitly: FAIL at release assembly skip behavior.
- Company Chinese/English/cover/detail field editing: PASS by implementation/tests.
- Company save publishes immediately and increments live version: PASS by implementation/tests, current release verification BLOCKED.
- Company cover syncs backend/front showroom: PARTIAL PASS by implementation/tests, current release verification BLOCKED.
- Company AI translation and AI intro: PASS by implementation/tests.
- Company Chinese/English audio saved independently: PARTIAL PASS by implementation/tests, backend narration persistence verification BLOCKED.
- Missing company publish material/service failure blocks: PASS for company release material checks, but overall release path FAIL because hall/product skips remain.
- Hall create/edit/product mapping/delete: PASS by implementation/tests.
- Hall mapping keeps at least one product: PASS by implementation/tests.
- Front showroom sees latest hall and product_001 after hall edit/company publish: BLOCKED by unavailable TEST public release and FAIL risk from release skip behavior.

## Conclusion

The current showroom is not fully compliant with the latest target. The next fix should remove release-time skip behavior for halls/products and convert those cases into fail-fast structured blockers, then repair the missing tenant context in targeted backend tests and republish/verify the TEST public release.
