# Bug Regression Evidence: 展厅 release 更新失败

## Bug Summary

`Website` 页面提示“更新失败，当前仍运行 release 20260524T163700Z-e03a7b68bf1a”。后端当前 release 已切到 `20260524T163916Z-e03a7b68bf1a`，但前端未激活新 release。

## Expected Behavior

当设备已有旧 active release 且新 release 复用相同资产 hash 时，runtime 应只为新增 manifest、文档和未缓存资产计算新增占用；若实际新增占用在 `MAX_LOCAL_CACHE_BYTES` 内，应下载、校验并激活新 release。

## Reproduction

- 直接请求 `http://127.0.0.1:48081/showroom/release/current` 返回 `20260524T163916Z-e03a7b68bf1a`，`installBytes=669642357`。
- 对比旧 release `20260524T163700Z-e03a7b68bf1a` 与新 release `20260524T163916Z-e03a7b68bf1a`：
  - 旧/新资产数量均为 `506`
  - 旧/新 `assetBytes` 均为 `668886649`
  - 共享资产数量为 `506`
  - 新增资产字节为 `0`
- 旧 active release 加新 release 的整包 `installBytes` 为 `1339284714`，超过默认 `1073741824`，但实际新增资产为 `0`。

## Root Cause

`src/showroom-release-runtime.js` 在下载 manifest 前使用 `probe.installBytes` 做配额预检，并且 `getManagedBytes()` 按 release 的 `installBytes` 求和。由于 asset cache 以 `assetId + contentHash` 存储，两个 release 共享的 669MB 资产实际只占一份，但旧逻辑把共享资产按两个整包重复计费，导致空间充足时仍触发 `SHOWROOM_RELEASE_QUOTA_EXCEEDED`，新 release 无法激活。

## Regression Test

新增 `src/showroom-api.test.js` 用例：`installs a new release with shared cached assets when only documents add disk usage`。

## RED

`RED: npm test -- --run -t "installs a new release with shared cached assets" -> FAIL, expected runtime to activate 20260524T163916Z-e03a7b68bf1a but active release remained 20260524T163700Z-e03a7b68bf1a.`

## GREEN

`GREEN: npm test -- --run -t "installs a new release with shared cached assets" -> PASS`

`GREEN: npm test -- --run -t "createShowroomReleaseRuntime" -> PASS`

`GREEN: npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/medical-kiosk.test.js -> PASS`

`GREEN: node --input-type=module live runtime integration -> PASS, cached old release 20260524T163700Z-e03a7b68bf1a activated current release 20260524T163916Z-e03a7b68bf1a with syncFailure=null.`

`GREEN: npm run build -> PASS`

`GREEN: npm test -- --run -> PASS`

## Verification

- Targeted regression, runtime suite, affected showroom/kiosk suites, live runtime integration, production build, and full Vitest suite all passed.
- Playwright cold-browser reconstruction exposed an external backend asset retention issue and is recorded below instead of hidden by a fallback.

## Risk And Regression Scope

- Scope is limited to release runtime quota accounting and manifest fetch timing.
- First install still fails fast when the full release cannot fit.
- Missing backend assets still fail with `SHOWROOM_RELEASE_ASSET_UNAVAILABLE`; no fallback or silent downgrade was added.
- Shared asset retention remains keyed by `assetId::contentHash`.

## Blockers And Follow-up

- Playwright cold-browser old release install is blocked because backend asset `/showroom/assets/product-10-audio-en/b94eb01b482987ef960ec881ec49fd90d9cc7f211410d8a89f6c6b27e35c3412` returns `410 Gone` for both old and new release.
- Impact: a fresh browser/device may still fail to install the current release until the backend asset endpoint or release asset retention is fixed. A device that already has the old active release assets cached can update through the fixed Website runtime.
