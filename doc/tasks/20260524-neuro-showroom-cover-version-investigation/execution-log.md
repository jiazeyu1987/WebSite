# Execution Log

BDD: 封面版本差异排查 -> Given Website 展厅页展示的是公开发布内容且 IntRuoyi 后台存在当前发布版本 When 对同一产品“磷酰胆碱涂层密网支架”的封面图来源与发布时间做比对 Then 必须能明确指出 Website 当前展示封面来自哪一个 release 或接口快照、IntRuoyi 当前发布封面来自哪一次发布或生成记录，以及两者不一致的具体原因

INVESTIGATION: 2026-05-24 -> 已确认前序任务 `20260524-loading-screen-center` 为 Completed，不阻塞本次排查。
INVESTIGATION: 2026-05-24 -> 已定位 Website 前端读取 `src/showroom-api.js` 与 `src/showroom-release-runtime.js`，说明展厅封面并非直接绑定后台编辑页，而是依赖 release 快照安装与激活结果。
INVESTIGATION: 2026-05-24 -> 已在 IntRuoyi 中检索到 `磷酰胆碱涂层密网支架` 相关 SQL、运行日志与 2026-05-24 的缩略图生成任务，待继续交叉核对当前 release 指针与实际资产。
INVESTIGATION: 2026-05-24 -> `GET http://127.0.0.1:48081/showroom/release/current` 返回 `releaseId=20260523T135953Z-e03a7b68bf1a`、`publishedAt=2026-05-23T13:59:54Z`，证明网站当前公开数据挂在 5 月 23 日的全局 release 上。
INVESTIGATION: 2026-05-24 -> `ShowroomApiRuntime.displayWebsiteConfig()` 直接调用 `ShowroomLegacyWebsiteConfigProjector.projectCurrentPayload()`；后者读取 `showroom_release_pointer.pointer_key='current'` 对应的 legacy projection，而不是直接聚合当前产品 live revision。
INVESTIGATION: 2026-05-24 -> MySQL 查询确认 `showroom_product.id=98` 的 `current_revision_id=2571`、`current_revision_no=10`，对应 `showroom_product_revision.id=2571` 状态 `PUBLISHED`，`cover_image=/admin-api/infra/file/28/get/showroom/product/cover/20260524/product-product_097-cover.png`，`update_time=2026-05-24 03:03:37`。
INVESTIGATION: 2026-05-24 -> MySQL 查询确认当前 release source snapshot `20260523T135953Z-e03a7b68bf1a` 中 `JSON_CONTAINS(product_revision_ids_json,'2439')=1` 且 `JSON_CONTAINS(product_revision_ids_json,'2571')=0`，说明该 release 打包的是旧 revision `2439`，不是当前 revision `2571`。
INVESTIGATION: 2026-05-24 -> 同一 snapshot 中 `JSON_CONTAINS(preview_asset_version_ids_json,'317')=1` 且 `JSON_CONTAINS(preview_asset_version_ids_json,'404')=0`，`JSON_CONTAINS(narration_version_ids_json,'1291')=1` / `('1292')=1` 且 `('1576')=0` / `('1577')=0`，说明 current release 未吸收 5 月 24 日的新 preview / narration 版本。
INVESTIGATION: 2026-05-24 -> `GET http://127.0.0.1:48081/showroom/display/website-config` 当前仍返回 `hall_04 / 神经介植入展厅 / product_097` 的 `previewImageUrl=/showroom/assets/product-98-preview/0eda283950ef15bddecc5030c6150b961cf89d33ace8e8adff4a05df66ec5ae1`；对应 `showroom_release_asset.asset_id='product-98-preview'` 的 materialized 记录时间为 `2026-05-23 13:59:34`。
CONCLUSION: 2026-05-24 -> 差异根因是 product `98` 已在 `2026-05-24 03:03:37` 发布新 revision `2571` 与新 admin `cover_image`，但全局 showroom release 仍停留在 `20260523T135953Z-e03a7b68bf1a`，网站公开展厅继续展示旧 release `2439` 的快照封面。
