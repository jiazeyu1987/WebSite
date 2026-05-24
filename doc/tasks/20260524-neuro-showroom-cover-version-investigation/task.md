# 任务：排查神经介入展厅磷酰胆碱涂层密网支架封面版本不一致原因

## 任务目标

确认 `Website` 仓库中“神经介入展厅 -> 磷酰胆碱涂层密网支架”封面图与 `IntRuoyi` 当前发布版本不一致的根因，明确实际数据来源、发布链路、差异点与影响范围，并形成可复核的排查结论。

## 前序任务检查

- 最近任务目录：`doc/tasks/20260524-loading-screen-center/`
- 前序任务状态：`Completed`
- 结论：前序任务已完成，不阻塞本次排查

## 里程碑

1. 确认 `Website` 端该产品封面图的读取入口、运行路径与是否依赖 release 快照。
2. 确认 `IntRuoyi` 中该产品当前发布版本、最近一次封面/缩略图生成或发布记录。
3. 对比两侧版本来源，定位不一致原因并记录影响。
4. 更新任务状态与核查结论。

## 预期验证

- 能指出 `Website` 实际读取的接口或 release 文档位置。
- 能指出 `IntRuoyi` 当前发布版本或最近相关任务记录。
- 能明确解释为何两边展示的封面不同，而不是停留在猜测。

## Current Status

- 状态：`Completed`
- 当前进展：
  - 已确认 `Website` 最近任务已完成。
  - 已定位 `Website` 前端读取 `src/showroom-api.js`，而后端匿名 `GET /showroom/display/website-config` 实际由 `ShowroomApiRuntime.displayWebsiteConfig()` 转给 `ShowroomLegacyWebsiteConfigProjector.projectCurrentPayload()`，因此网站读取的是 `showroom_release_pointer.current` 指向的 release 投影，而不是后台产品页的当前 live revision。
  - 已确认当前公开 release 指针为 `20260523T135953Z-e03a7b68bf1a`，发布时间 `2026-05-23T13:59:54Z`。
  - 已确认 product `98 / product_097 / 磷酰胆碱涂层密网支架` 当前 live revision 为 `2571`（`revision_no=10`），并在 `2026-05-24 03:03:37` 发布，`cover_image=/admin-api/infra/file/28/get/showroom/product/cover/20260524/product-product_097-cover.png`。
  - 已确认当前 release source snapshot 只包含该产品旧 revision `2439`，不包含当前 revision `2571`；同时只包含旧 preview version `317` / narration `1291,1292`，不包含当前 preview version `404` / narration `1576,1577`。
  - 已确认网站当前公开接口仍返回 `/showroom/assets/product-98-preview/0eda283950ef15bddecc5030c6150b961cf89d33ace8e8adff4a05df66ec5ae1`，对应的是 `2026-05-23 13:59:34` materialize 的 release 资产，而不是 `2026-05-24` 新发布的 admin `cover_image`。

## 核查结论

- 根因不是前端渲染错误，也不是浏览器误缓存。
- 根因是 `IntRuoyi` 后台里该产品在 `2026-05-24 03:03:37` 已经发布了新 revision `2571` 和新封面，但网站公开展厅仍然挂在前一天 `2026-05-23 13:59:54Z` 生成并切换的全局 release `20260523T135953Z-e03a7b68bf1a` 上。
- 该 release 在生成时使用的是旧 revision `2439`，当时 `cover_image` 为空，所以 release 物料打包进了旧的 `product-98-preview` 资产，而不是新封面。
- 因此：
  - `IntRuoyi` 管理端“当前发布版本”看到的是 product `98` 的当前 live revision `2571`
  - `Website` / 展厅里看到的是 current release `20260523T135953Z-e03a7b68bf1a` 的历史快照内容
  - 两边不一致的直接原因是“产品已重新发布，但全局 showroom release 未重建并切换 current pointer”

## 阻塞

- 暂无

## 最终验证

- `GET http://127.0.0.1:48081/showroom/release/current` -> 当前 release `20260523T135953Z-e03a7b68bf1a`
- `GET http://127.0.0.1:48081/showroom/display/website-config` -> product `98` 仍返回旧 release preview URL
- `showroom_product_revision` 查询 -> product `98` 当前 revision `2571`，`cover_image` 已更新到 `20260524`
- `showroom_release_source_snapshot` 查询 -> 当前 release 包含 `2439` 不包含 `2571`
