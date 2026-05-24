# 执行日志：排查展厅 release 更新失败

BDD: 新 release 可安装时自动切换 -> Given 页面当前运行旧 release / When 后端 current release 指向新的完整 release / Then Website 必须安装、校验并激活新 release

BDD: 新 release 合同缺失时失败可诊断 -> Given 页面当前运行旧 release / When 新 release 的 manifest、文档或资产合同缺失或校验失败 / Then Website 必须保持旧 active release，并暴露具体失败原因

BDD: 周期更新失败后仍继续探测 -> Given 一次周期同步失败且旧 release 仍可用 / When 下一次周期探测开始 / Then runtime 必须继续请求 current release，不能永久停在旧 release

INVESTIGATION: 2026-05-25 -> 用户报告 Website 提示更新失败，当前仍运行 release `20260524T163700Z-e03a7b68bf1a`。
INVESTIGATION: 2026-05-25 -> 直接请求 `http://127.0.0.1:48081/showroom/release/current` 返回新 release `20260524T163916Z-e03a7b68bf1a`，`installBytes=669642357`。
INVESTIGATION: 2026-05-25 -> 对比旧 release `20260524T163700Z-e03a7b68bf1a` 与新 release `20260524T163916Z-e03a7b68bf1a` 的 manifest，506 个资产全部同 hash 复用，旧/新 assetBytes 均为 `668886649`，新增资产字节为 `0`。
RED: `npm test -- --run -t "installs a new release with shared cached assets"` -> FAIL，当前 runtime 因整包 `installBytes` 双计费把 active release 保持在 `20260524T163700Z-e03a7b68bf1a`，未激活 `20260524T163916Z-e03a7b68bf1a`。
GREEN: `npm test -- --run -t "installs a new release with shared cached assets"` -> PASS，runtime 已按 manifest 计算新增文档、manifest 与未缓存资产字节，缓存共享资产不再被整包双计费。
GREEN: `npm test -- --run -t "createShowroomReleaseRuntime"` -> PASS，release runtime 相关 11 条用例通过。
GREEN: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/medical-kiosk.test.js` -> PASS，showroom release、展厅页与 kiosk 相关 50 条回归通过。
BLOCKED-E2E: `Playwright -> http://127.0.0.1:4174/showroom` 冷浏览器安装旧 release `20260524T163700Z-e03a7b68bf1a` -> FAIL，后端 `/showroom/assets/product-10-audio-en/b94eb01b482987ef960ec881ec49fd90d9cc7f211410d8a89f6c6b27e35c3412` 返回 `410 Gone`，无法在新浏览器重建用户“旧 active 已缓存”的现场。
INVESTIGATION: 2026-05-25 -> 新旧 release 的 `product-10-audio-en@b94eb01b482987ef960ec881ec49fd90d9cc7f211410d8a89f6c6b27e35c3412` 均返回 `410 Gone`；这属于后端资产可用性问题，Website 不应静默降级。
GREEN: `node --input-type=module` live runtime integration -> PASS，使用真实后端旧 release manifest/documents 预置“旧 active 已缓存”状态后，runtime 同步真实 current release `20260524T163916Z-e03a7b68bf1a`，`syncFailure=null`，旧 release 变为 `retained`。
GREEN: `npm run build` -> PASS，Vite 构建成功；保留既有 `node:crypto` browser externalized 警告。
GREEN: `npm test -- --run` -> PASS，仓库 6 个 test files、53 条测试全部通过。
