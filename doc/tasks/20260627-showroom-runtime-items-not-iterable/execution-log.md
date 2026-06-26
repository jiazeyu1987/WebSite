# 执行日志：修复 Showroom Runtime 展厅数据加载失败

BDD: Showroom Runtime 可加载最新发布包 -> Given 最新 yingtai-showroom TEST 发布包已安装 / When 用户打开 /showroom / Then 展厅运行时正常渲染，不出现 showroom.items is not iterable
BDD: 展厅条目结构稳定 -> Given 发布包的展厅文档包含当前后端结构 / When 前端映射为 Showroom Runtime 配置 / Then 每个 showroom 都提供可迭代 items 数组

RED: npm test -- --run src/showroom-api.test.js -t "repairs an active release when the cached website index omits mixed items" -> FAIL, expected reason: cached website-index without showrooms[0].items throws TypeError `showroom.items is not iterable` from the boot cache mapping path.

GREEN: npm test -- --run src/showroom-api.test.js -t "repairs an active release when the cached website index omits mixed items" -> PASS

GREEN: npm test -- --run src/showroom-api.test.js -> PASS, 51 tests passed.

GREEN: npm run build -> PASS

GREEN: node doc\tasks\20260627-showroom-runtime-items-not-iterable\reproduce-showroom-runtime-error.mjs -> PARTIAL, browser opened http://localhost:8083/ and started the current TEST release download with no page errors or failed requests; first install did not finish within 30 seconds because the current release is about 717MB, so the deterministic cache-corruption verification is covered by Vitest.
