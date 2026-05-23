# Execution Log: 20260523-showroom-release-current-500

BDD: Current release endpoint failure surfaces exact install blocker -> Given showroom runtime starts with release-based delivery enabled and `/showroom/release/current` returns a backend error envelope / When the runtime probes the current release / Then the client must expose the precise failure cause for the blocking request without masking it as a generic success path.

BDD: Current release payload parsing accepts the live backend success contract -> Given `/showroom/release/current` returns the live success payload used by the release APIs / When the runtime maps the current release probe / Then the runtime should accept the payload, continue installation, and not throw `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE`.

BDD: Live manifest installation should trust declared manifest hash when it matches the current probe -> Given `/showroom/release/current` and `/showroom/release/{releaseId}/manifest` expose the same `manifestHash` but the manifest entries are serialized in a different order than the frontend's local re-stringify logic / When the runtime installs that release / Then the runtime should accept the manifest and continue installation instead of throwing `SHOWROOM_RELEASE_MANIFEST_HASH_MISMATCH`.

INFO: Task created and BDD scenarios recorded before production code changes.
RED: `npm test -- --run src/showroom-api.test.js` -> FAIL, `fetchShowroomWebsiteConfigPayload` 无法接受 live `result` 成功包；`createShowroomReleaseRuntime` 在 `/showroom/release/current` 返回 `200 + {code:401,msg:"账号未登录"}` 时误报 `releaseId is required.`；在 `500 + JSON error body` 时仅报 `request failed with 500`，没有透传后端真实阻塞原因。
GREEN: `npm test -- --run src/showroom-api.test.js` -> PASS，新增 3 个合同/错误透传回归测试全部通过；release current 现在能识别 `success/result` 与 `code/data` 包装，并把 `200 + error envelope` / `500 + JSON error body` 转成精确错误。
REGRESSION: `npm run build` -> PASS，前端构建通过，未引入新的打包错误。
REGRESSION: live backend payload probe -> PASS，当前 `GET http://127.0.0.1:48081/showroom/release/current` 返回裸 release probe，`GET /showroom/release/{releaseId}/manifest` 返回 `manifestHash` 与 current probe 一致，但前端本地旧重串行化算法计算值不同，确认根因是前端 manifest 校验口径而不是后端当前 probe 字段本身错误。
RED: node live hash reproduction with current frontend helpers -> FAIL，真实后端返回 `expected cde4f01...`，但 `createSha256Hex(createManifestIntegrityPayload(manifest))` 计算为 `7e48622...`，与用户现场报错一致。
GREEN: `npm test -- --run src/showroom-api.test.js` -> PASS，新增 live-style manifest order drift 回归用例后共 `13` 项通过；runtime 现在以 live manifest 声明的 `manifestHash` 与 current probe 对齐为准，不再因 manifest 条目顺序差异误报 mismatch。
REGRESSION: node live runtime install using `createShowroomReleaseRuntime()` + `createMemoryReleaseStorage()` against `http://127.0.0.1:48081` -> PASS，成功安装 active release `20260523T135953Z-e03a7b68bf1a`，`lastPhase=ready`，`companyName=瑛泰`。
