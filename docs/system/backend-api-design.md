# Backend API Design

## Purpose and Scope

定义 `IntRuoyi` 作为唯一发布源时，如何把内部已发布的公司、展厅、展厅产品映射、产品、预览资源和讲解资源收敛成前台可安装的不可变 release contract，并明确它与迁移期 `GET /showroom/display/website-config` 的接口边界、缓存语义和失败规则。

## Evidence Reviewed

- `D:\ProjectPackage\Website\doc\tasks\20260520-showroom-backend-integration-plan\technical-plan.md`
- `D:\ProjectPackage\Website\src\showroom-api.js`
- `D:\ProjectPackage\Int\IntRuoyi\doc\tasks\20260522-showroom-display-bilingual-detail-contract\task.md`
- `D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\yudao-module-showroom\src\main\java\**`

## Modules

- `ReleasePublisher`
  - 执行一次完整 release build，编排 source snapshot 解析、资产物化、文档生成、manifest 落盘、自检和当前指针切换。
- `ReleaseAssembler`
  - 从已发布 source snapshot 生成 `website-index`、`product-detail-*` 和资源引用关系。
- `ReleaseRegistry`
  - 管理 `currentReleaseId`、历史 release 元数据、purge tombstone 和 legacy projection 元数据。
- `ManifestPublisher`
  - 输出 release manifest、文档索引和资源引用关系。
- `LegacyWebsiteConfigProjector`
  - 在迁移期把 active release 文档重新投影为旧 `website-config` 聚合 contract。
- `ImmutableAssetPublisher`
  - 通过不可变路径暴露图片和音频资源，并统一资产失败响应 JSON。

## IntRuoyi Release Write Path

- `IntRuoyi` 侧 release 写路径固定为以下七步：
  1. `ResolveSourceSnapshot`
     - 只解析已发布 source，并冻结本次 release 使用的公司、展厅、展厅产品映射、产品、预览资源和讲解资源版本点。
  2. `MaterializeAssets`
     - 把 source snapshot 中实际会被公开前台引用的图片与音频转成不可变资产记录。
  3. `MaterializeDocuments`
     - 生成 `website-index` 与 `product-detail-*` 文档，并把所有资源引用改写成 `assetId + contentHash`。
  4. `WriteManifestAndDocuments`
     - 先写 manifest、文档元数据和引用表，再写公开读路径所需的不可变对象。
  5. `SelfVerifyRelease`
     - 发布器用读路径回读 current candidate 的 manifest、documents、assets，校验 hash、bytes、引用完整性和 legacy projection 可重建性。
  6. `AtomicSwitchCurrentPointer`
     - 仅当 1-5 步全部成功时，才允许原子切换 `ReleaseRegistry.currentReleaseId`。
  7. `ProjectLegacyAndPurge`
     - 以新 current release 重新计算 legacy `website-config` 投影元数据，再按保留规则写 purge tombstone 并清理过期 release。
- 任一步失败都必须显式停止：
  - 不允许跳过缺失资产继续发布。
  - 不允许切到“部分可读”的 current release。
  - 不允许 legacy `website-config` 在 release build 失败时回退到 live 聚合。

## Assembler Source Selection Rules

- release assembler 只允许选择已发布 source：
  - 公司 revision
  - 展厅公开数据行
  - 展厅与产品映射行
  - 产品 revision
  - 预览资源 version
  - 讲解文本和音频 version
- `hall` 与 `hall-product mapping` 明确属于 source snapshot 与 release build 边界的一部分：
  - `website-index.showrooms[]` 的展厅顺序、字段值和产品列表必须完全来自本次 source snapshot。
  - `showrooms[].products[]` 是否出现某个产品，必须由本次 snapshot 中冻结的展厅产品映射决定，而不是由运行时再次查 live 关联。
- 选择规则固定如下：
  - 单次 release build 必须基于一个完整、可追溯的 source snapshot。
  - 任何被映射到公开前台的展厅，如果缺少必需字段、缺少公开产品映射，或映射到未发布产品 revision，必须直接失败。
  - 任何出现在公开映射里的产品，如果缺少 preview asset、双语讲解文本、双语音频或公开字段集，必须直接失败。
  - source snapshot 生成后，release build 期间不得重新拉 live source 纠偏，也不得“自动忽略不完整产品”。
- 稳定性规则：
  - 同一 source snapshot 重复 build，必须生成相同 `documentCount`、`assetCount`、`installBytes` 和 hash。
  - 展厅及产品排序必须在 assembler 内固定，不允许依赖数据库默认顺序。

## Asset Materialization

- 物化范围固定包含：
  - 公司首页图片
  - 展厅预览图片
  - 产品预览图片
  - 公司中文/英文音频
  - 产品中文/英文音频
- 物化结果必须生成：
  - `assetId`
  - `contentHash`
  - `mimeType`
  - `bytes`
  - `storageKey`
  - `materializedAt`
- 物化规则：
  - `assetId` 表示稳定业务资源身份，例如 `company-home-image`、`hall-{hallId}-preview`、`product-{productId}-audio-zh`。
  - `contentHash` 只按最终公开字节流计算，固定使用 `sha256`。
  - 同一个 `assetId` 内容变化时，必须生成新的 `contentHash`；旧路径继续保持不可变，只能由 purge 移除，不能被覆盖。
  - 文档只能引用已物化完成且 hash 已校验通过的资产。
- 失败规则：
  - source 有记录但底层对象缺失，停止发布。
  - 物化后字节长度为 0，停止发布。
  - 计算 hash 与落盘对象二次回读不一致，停止发布。
  - 不允许在文档里继续暴露 live file id、预览 URL 或内部表主键。

## Source Publish vs Release Publish

- `Source publish` 与 `release publish` 是两个不同层级的动作：
  - `Source publish`
    - 指公司、展厅、展厅产品映射、产品、预览资源、讲解内容被内部业务流程标记为可对外候选。
    - 结果是“可以被 release assembler 选中”，不是“已经被前台读到”。
  - `Release publish`
    - 指显式选择一个 source snapshot，生成不可变 release，完成自检，并原子切换 `currentReleaseId`。
    - 只有 release publish 完成后，公共前台和迁移期 `website-config` 才能读到新内容。
- 明确禁止：
  - source 一旦 publish，就自动透传到公共前台。
  - `website-config` 绕过 release contract 直接改读最新已发布 source。
  - 在 current pointer 未切换前，公共接口读到 staging release。

## v1 Hall and Mapping Source Rule

- v1 不新增 hall revision 或 hall-product mapping revision 模型。
- v1 的展厅与展厅产品映射 published source 规则固定为：
  - `showroom_hall.status=ACTIVE` 的当前行，视为可进入 `ReleaseSourceSnapshot` 的公开展厅 source。
  - `showroom_hall_product` 当前有效映射行，视为可进入 `ReleaseSourceSnapshot` 的公开展厅产品映射 source。
- v1 的 source snapshot 必须冻结以下内容：
  - 展厅顺序
  - 展厅公开字段值
  - `hallId -> productId` 映射集合
  - 每个映射产品在本次 build 中对应的已发布 product revision / preview / narration
- 这意味着：
  - v1 release build 不要求先引入新的 hall publish 工作流。
  - 但 release build 后不得再次查询 live hall 或 live hall-product mapping 来补齐前台数据。

## Release Asset Ownership Boundary

- v1 release asset 固定采用“release 自有对象”策略：
  - 所有公开前台可读图片与音频都必须物化到 `SHOWROOM_RELEASE_STORAGE_ROOT` 下的 release-owned object。
  - `assetId + contentHash` 路径只指向 release 自有对象，不直接指向现有 preview/narration/company image 的源 file id 或源下载路径。
- purge 删除边界固定为：
  - 只删除 release 自有 manifest / document / asset 对象。
  - 只删除 release 自有 tombstone 已覆盖且 refcount 为 0 的 asset 对象。
  - 绝不反删现有 `showroom_preview_asset_version`、`showroom_narration_version` 或 company/product source 字段所依赖的源文件对象。
- copy-or-reference 规则固定为：
  - 对公共前台读路径，一律暴露 release 自有对象。
  - 后端可在内部实现层决定物理 copy 或底层对象去重，但对外 contract 必须等价于“release 自有 immutable object”。

## IntRuoyi Repo-Aligned Write-Side Mapping

- v1 预期的仓内写侧边界至少包括以下元数据对象：
  - `showroom_release`
    - release 主表，存 `releaseId/schemaVersion/publishedAt/manifestHash/rootDocumentId/documentCount/assetCount/installBytes/status`
  - `showroom_release_source_snapshot`
    - source snapshot 元数据表，存 `companyRevisionId/hallSnapshotHash/hallProductMappingHash/...`
  - `showroom_release_document`
    - 文档元数据表，存 `releaseId/documentId/kind/contentHash/bytes/materializedAt`
  - `showroom_release_asset`
    - 资产元数据表，存 `assetId/contentHash/mimeType/bytes/storageKey/materializedAt/status`
  - `showroom_release_asset_ref`
    - 文档与资产引用关系表
  - `showroom_release_pointer`
    - current pointer 单行或等价唯一键表
  - `showroom_release_tombstone`
    - `410` 语义 tombstone 表
- v1 预期的仓内服务边界至少包括：
  - `ShowroomReleasePublisherService`
  - `ShowroomReleaseAssembler`
  - `ShowroomReleaseRegistryService`
  - `ShowroomReleaseManifestQueryService`
  - `ShowroomLegacyWebsiteConfigProjector`
  - `ShowroomReleasePurgeService`
- v1 预期的对外控制器边界至少包括：
  - release 读接口 controller
  - 迁移期 legacy `website-config` 兼容接口 controller
- 上述命名是 repo-aligned 占位，不要求实现时逐字一致，但职责分层必须等价，不能把 release write path 重新打回单个 runtime 类。

## Canonical Contract and Migration Boundary

- v1 的公开读合同固定为：
  - `GET /showroom/release/current`
  - `GET /showroom/release/{releaseId}/manifest`
  - `GET /showroom/release/{releaseId}/documents/{documentId}.json`
  - `GET /showroom/assets/{assetId}/{contentHash}`
- 当前 `GET /showroom/display/website-config` 仅作为迁移期兼容接口保留，但它已是独立接口合同，不再是“读 live 再临时拼装”的模糊别名。
- 迁移期边界固定如下：
  - `website-config` 必须读取 `ReleaseRegistry` 当前 active release，再由 `LegacyWebsiteConfigProjector` 从 release 文档投影出旧聚合 payload。
  - 一旦 release contract 上线，`website-config` 不得再直接读取 live revision、live hall、live hall-product mapping 或 live asset URL 做即时聚合。
  - 如果 active release 缺失、文档不完整、资产引用失配，`website-config` 必须显式失败，不允许静默回退到 live 聚合。
- 下线边界：
  - 只有当 `Website` 全部消费端切到 release contract 后，才允许删除 `website-config` 兼容接口。

## Common JSON and Error Conventions

- 所有 JSON 成功响应均为裸对象，不再复用旧 `code/msg/data` 包装层。
- 所有 JSON 失败响应统一返回：

```json
{
  "error": {
    "code": "SHOWROOM_RELEASE_NOT_FOUND",
    "message": "Release 20260523T101500Z-a1b2c3d4e5f6 does not exist.",
    "retryable": false,
    "details": {
      "releaseId": "20260523T101500Z-a1b2c3d4e5f6"
    }
  }
}
```

- 字段约定：
  - `releaseId`
    - 不可变、全局唯一、对客户端透明的字符串标识。
  - `manifestHash`、`contentHash`
    - 小写十六进制 `sha256`。
  - `documentId`
    - 稳定字符串；v1 固定存在 `website-index` 和 `product-detail-{productId}`。
  - `assetId`
    - 稳定业务资源标识；同一逻辑资源内容变更时 `assetId` 不变、`contentHash` 变化。
  - `documentCount`
    - 精确定义为 manifest `documents[]` 数组中的条目数，等于 1 个 `website-index` 加上实际发布的 `product-detail-*` 数量。
  - `assetCount`
    - 精确定义为 manifest `assets[]` 数组中的唯一条目数，唯一键为 `assetId + contentHash`；只统计图片和音频资产，不统计 manifest 和 JSON 文档。
  - `installBytes`
    - 精确定义为客户端首次完整安装该 release 必须获取的总字节数，计算公式为：
      - `manifest` 成功响应 UTF-8 字节数
      - 加全部 release document 的 `bytes`
      - 加全部唯一 asset 的 `bytes`
    - 不包含 HTTP header、传输压缩差异和客户端本地索引元数据。

## API Contracts

### `GET /showroom/release/current`

- 作用：
  - 返回当前对外生效 release 的轻量探针信息；客户端用它判断是否需要下载新 release。
- Request headers：
  - `If-None-Match`
    - 可选；与当前 active release 的 `ETag` 全量匹配时返回 `304`。
  - `If-Modified-Since`
    - 可选；仅在 `If-None-Match` 未命中时参与判断；时间大于等于 `publishedAt` 时返回 `304`。
- Success `200 application/json`：

```json
{
  "releaseId": "20260523T101500Z-a1b2c3d4e5f6",
  "schemaVersion": 1,
  "manifestHash": "4b6d6a3f2f1b9d2e8a2f4f7305c6153d6f607efc3b52f9e6c564f5c81bcf1a20",
  "publishedAt": "2026-05-23T10:15:00Z",
  "rootDocumentId": "website-index",
  "documentCount": 13,
  "assetCount": 286,
  "installBytes": 438421219
}
```

- Success headers：
  - `Cache-Control: public, max-age=15, must-revalidate`
  - `ETag: "<releaseId>:<manifestHash>"`
  - `Last-Modified: Sat, 23 May 2026 10:15:00 GMT`
- Conditional `304`：
  - 仅当当前 active release 仍是同一 `releaseId + manifestHash` 时返回。
  - 如果当前没有 active release，或 active release 元数据损坏，必须返回错误，不允许因为请求头命中旧值而返回 `304`。
- Failures：
  - `503 SHOWROOM_RELEASE_UNAVAILABLE`
    - 当前没有任何已发布 release。
  - `500 SHOWROOM_RELEASE_BROKEN`
    - current pointer 指向的 release 元数据、manifest 或根文档不可读。
- Retention：
  - 只暴露当前 active release，不提供“自动改读最近可用 release”。

### `GET /showroom/release/{releaseId}/manifest`

- 作用：
  - 返回某个 release 的完整安装清单。
- Request headers：
  - `If-None-Match`
    - 可选；与该 release 的 `manifestHash` 匹配时返回 `304`。
  - `If-Modified-Since`
    - 可选；仅在 `If-None-Match` 未命中时参与判断；时间大于等于该 release `publishedAt` 时返回 `304`。
- Success `200 application/json`：

```json
{
  "releaseId": "20260523T101500Z-a1b2c3d4e5f6",
  "schemaVersion": 1,
  "manifestHash": "4b6d6a3f2f1b9d2e8a2f4f7305c6153d6f607efc3b52f9e6c564f5c81bcf1a20",
  "publishedAt": "2026-05-23T10:15:00Z",
  "rootDocumentId": "website-index",
  "documents": [
    {
      "documentId": "website-index",
      "kind": "website-index",
      "contentHash": "59f7c7c2aa8a6a31b62a11ad5ee96b4db6f3e45e1506bfe12ed8673f65f3bce3",
      "bytes": 28314
    },
    {
      "documentId": "product-detail-101",
      "kind": "product-detail",
      "productId": "101",
      "contentHash": "5d9c00b1776fc0e20a823509c8573d0db1a96d88c73b19c91bd9065f9ef3a149",
      "bytes": 4216
    }
  ],
  "assets": [
    {
      "assetId": "company-home-image",
      "contentHash": "d0a3c2331883be1f5dc4c768d2f75f718197291de4f6c6fb98f1e4d72cc7a6e1",
      "assetType": "image",
      "mimeType": "image/jpeg",
      "bytes": 381127,
      "referencedBy": [
        "website-index"
      ]
    },
    {
      "assetId": "product-101-audio-zh",
      "contentHash": "93fda972f85289c3d0c70b0f2825162dcbcb0bd8098a2dc4d037c7db49f2f687",
      "assetType": "audio",
      "mimeType": "audio/mpeg",
      "bytes": 5239011,
      "referencedBy": [
        "product-detail-101"
      ]
    }
  ]
}
```

- Success headers：
  - `Cache-Control: public, max-age=31536000, immutable`
  - `ETag: "<manifestHash>"`
  - `Last-Modified: Sat, 23 May 2026 10:15:00 GMT`
- Conditional `304`：
  - 仅对仍然保留的同一 release 生效。
  - release 一旦被 purge 并写入 tombstone，同一路径必须返回 `410`，不能继续返回 `304`。
- Failures：
  - `404 SHOWROOM_RELEASE_NOT_FOUND`
  - `410 SHOWROOM_RELEASE_PURGED`
  - `500 SHOWROOM_RELEASE_BROKEN`
    - release 元数据存在但 manifest 对象不可读。
- Retention：
  - 后端必须至少保留 `current` 和前两个已发布 release 的 manifest。
  - release 被清理后，旧路径必须返回 `410`，不得重定向到当前 release。

### `GET /showroom/release/{releaseId}/documents/{documentId}.json`

- 作用：
  - 返回 manifest 中声明的单个文档。
- v1 文档类型固定为：
  - `website-index`
  - `product-detail-{productId}`
- Request headers：
  - `If-None-Match`
    - 可选；与文档 `contentHash` 匹配时返回 `304`。
  - `If-Modified-Since`
    - 可选；仅在 `If-None-Match` 未命中时参与判断；时间大于等于文档 `materializedAt` 时返回 `304`。
- `website-index` Success `200 application/json`：

```json
{
  "documentId": "website-index",
  "kind": "website-index",
  "releaseId": "20260523T101500Z-a1b2c3d4e5f6",
  "contentHash": "59f7c7c2aa8a6a31b62a11ad5ee96b4db6f3e45e1506bfe12ed8673f65f3bce3",
  "company": {
    "companyId": "1",
    "name": "盈泰医疗",
    "nameEn": "Yingtai Medical",
    "homeImage": {
      "assetId": "company-home-image",
      "contentHash": "d0a3c2331883be1f5dc4c768d2f75f718197291de4f6c6fb98f1e4d72cc7a6e1",
      "mimeType": "image/jpeg",
      "bytes": 381127
    },
    "subtitleZh": "中文讲解稿",
    "subtitleEn": "English narration text",
    "audioZh": {
      "assetId": "company-audio-zh",
      "contentHash": "3ca9a79ef0a92438f24b2fd1de4f8bce97e442c489cb90fd8f41e2b61d2da40d",
      "mimeType": "audio/mpeg",
      "bytes": 4281903
    },
    "audioEn": {
      "assetId": "company-audio-en",
      "contentHash": "d4918960d4c4283c993db12d08991ac872fca87a71a8c9ce51668192d43e7a65",
      "mimeType": "audio/mpeg",
      "bytes": 4018295
    },
    "bilingualPublicFields": [
      {
        "fieldCode": "company_intro",
        "labelZh": "公司简介",
        "labelEn": "Company Overview",
        "valueZh": "中文内容",
        "valueEn": "English content"
      }
    ]
  },
  "showrooms": [
    {
      "hallId": "10",
      "hallCode": "CARDIOLOGY",
      "name": "心内介入展厅",
      "nameEn": "Cardiology Hall",
      "description": "展厅简介",
      "descriptionEn": "Hall summary",
      "previewImage": {
        "assetId": "hall-10-preview",
        "contentHash": "d2f4d720c6aa3e88ab0abf7f2b1aaf7fe3f2cdb9e7264ec1e11a6fe13eb0d538",
        "mimeType": "image/jpeg",
        "bytes": 261334
      },
      "products": [
        {
          "productId": "101",
          "productCode": "P-001",
          "nameCn": "导丝系统",
          "nameEn": "Guidewire System",
          "incompleteFlag": false,
          "previewImage": {
            "assetId": "product-101-preview",
            "contentHash": "27e6f604266be67f22971692702ca68c8eb8cf7cf7ed689da4ffc8fce82f8d6e",
            "mimeType": "image/jpeg",
            "bytes": 198721
          },
          "detailDocumentId": "product-detail-101"
        }
      ]
    }
  ]
}
```

- `product-detail-{productId}` Success `200 application/json`：

```json
{
  "documentId": "product-detail-101",
  "kind": "product-detail",
  "releaseId": "20260523T101500Z-a1b2c3d4e5f6",
  "contentHash": "5d9c00b1776fc0e20a823509c8573d0db1a96d88c73b19c91bd9065f9ef3a149",
  "productId": "101",
  "subtitleZh": "中文讲解稿",
  "subtitleEn": "English narration text",
  "audioZh": {
    "assetId": "product-101-audio-zh",
    "contentHash": "93fda972f85289c3d0c70b0f2825162dcbcb0bd8098a2dc4d037c7db49f2f687",
    "mimeType": "audio/mpeg",
    "bytes": 5239011
  },
  "audioEn": {
    "assetId": "product-101-audio-en",
    "contentHash": "87b8f6ef91d517f8dbe9413a0b76061c998d19d3269fd0d2b1b1778c919fb577",
    "mimeType": "audio/mpeg",
    "bytes": 5087380
  },
  "bilingualPublicFields": [
    {
      "fieldCode": "product_spec",
      "labelZh": "规格",
      "labelEn": "Specification",
      "valueZh": "中文参数",
      "valueEn": "English specification"
    }
  ]
}
```

- Success headers：
  - `Cache-Control: public, max-age=31536000, immutable`
  - `ETag: "<contentHash>"`
  - `Last-Modified: Sat, 23 May 2026 10:14:40 GMT`
- Conditional `304`：
  - 仅对仍然保留的同一 release 文档生效。
  - release tombstone 一旦存在，必须优先返回 `410`，不能因为客户端持有旧 `ETag` 返回 `304`。
- Failures：
  - `404 SHOWROOM_RELEASE_NOT_FOUND`
  - `404 SHOWROOM_DOCUMENT_NOT_FOUND`
  - `410 SHOWROOM_RELEASE_PURGED`
  - `500 SHOWROOM_RELEASE_BROKEN`
    - release 元数据存在但文档对象缺失，或文档未在 manifest 中声明。
- Retention：
  - 文档随 release 生命周期保留；release 被 purge 后文档同步 purge。

### `GET /showroom/assets/{assetId}/{contentHash}`

- 作用：
  - 返回不可变图片或音频资源，媒体 URL 不再直接暴露内部文件表主键。
- Request headers：
  - `If-None-Match`
    - 可选；与资源 `contentHash` 匹配时返回 `304`。
  - `If-Modified-Since`
    - 可选；仅在 `If-None-Match` 未命中时参与判断；时间大于等于资源 `materializedAt` 时返回 `304`。
- Success `200`：
  - Response body：
    - 二进制文件流
  - Required headers：
    - `Content-Type: <mimeType>`
    - `Content-Length: <bytes>`
    - `ETag: "<contentHash>"`
    - `Last-Modified: <materializedAt as HTTP date>`
    - `Cache-Control: public, max-age=31536000, immutable`
    - `Accept-Ranges: bytes`
- Conditional `304`：
  - 仅对仍保留的同一 `assetId + contentHash` 生效。
  - 资产已 purge 时必须返回 `410`，不能继续返回 `304`。
- Failures：
  - 所有非 `200/304` 资产响应都必须返回 `application/json`，body 使用统一错误对象，不允许返回空 body、HTML 错页或二进制残片。
  - `404 SHOWROOM_ASSET_NOT_FOUND`
    - 路径中的 `assetId + contentHash` 没有匹配任何已发布且仍保留的资产，也没有对应 purge tombstone。
  - `410 SHOWROOM_ASSET_PURGED`
    - 该精确 `assetId + contentHash` 组合曾经存在，但已经不再被任何保留 release 引用并已清理。
  - `500 SHOWROOM_ASSET_BROKEN`
    - 资源元数据存在但底层对象缺失、字节长度错误或 hash 复验失败；视为发布错误。
- Retention：
  - 资源至少保留到最后一个引用它的保留 release 被清理之后。
  - 后端清理必须先计算引用计数再删资源，禁止仅按时间盲删。

### `GET /showroom/display/website-config`

- 作用：
  - 迁移期独立兼容接口；返回当前前台仍在消费的 legacy 聚合 payload，但其唯一数据源是 active release 文档，不是 live source。
- 数据来源：
  - 先读取 `ReleaseRegistry.currentReleaseId`
  - 再读取该 release 的 `website-index`
  - 按 `detailDocumentId` 读取全部 `product-detail-*`
  - 由 `LegacyWebsiteConfigProjector` 投影回 legacy contract
- Request headers：
  - `If-None-Match`
    - 可选；与当前 active release 的 legacy projection `ETag` 匹配时返回 `304`。
  - `If-Modified-Since`
    - 可选；仅在 `If-None-Match` 未命中时参与判断；时间大于等于 active release `publishedAt` 时返回 `304`。
- Success `200 application/json`：
  - payload 继续保持现有 `website-config` 公开字段结构与既有外层兼容包装，即继续返回当前消费端可识别的 `code/msg/data` 兼容形态。
  - 资源 URL 必须全部来自 release 资产路径 `/showroom/assets/{assetId}/{contentHash}`，不得继续输出 live 文件 URL。
- Success headers：
  - `Cache-Control: public, max-age=15, must-revalidate`
  - `ETag: "<releaseId>:<manifestHash>:legacy-website-config>"`
  - `Last-Modified: Sat, 23 May 2026 10:15:00 GMT`
- Conditional `304`：
  - 仅当当前 active release 未变化且投影结果未变化时返回。
  - 若 current pointer 不存在、active release 缺文档、或 projector 校验失败，必须返回错误，不允许返回 `304`。
- Failures：
  - `503 SHOWROOM_RELEASE_UNAVAILABLE`
    - 当前没有 active release。
  - `500 SHOWROOM_RELEASE_BROKEN`
    - active release 缺少 `website-index`、缺少某个被引用的 `product-detail-*`，或 release 文档与资产引用关系无法重建 legacy payload。
- Migration stop rules：
  - 不允许在 legacy projector 发现某个产品详情缺失时“跳过该产品继续返回部分 payload”。
  - 不允许在 projector 发现资产缺失时退回 live preview URL。

## v1 Document Model Decision

- v1 不再保留“单文档还是多文档”的开放问题，固定采用“两层多文档”方案：
  - `website-index`
    - 唯一根文档，承载公司信息、展厅信息、展厅产品映射摘要、产品详情文档引用。
  - `product-detail-{productId}`
    - 每个产品一个详情文档，承载双语讲解、双语音频和 `bilingualPublicFields`。
- 选择该方案的原因：
  - 与当前 `website-config` 双语聚合 contract 可直接一一映射。
  - 首页和展厅列表与产品详情解耦，后续单产品改动只会改变对应详情文档和根文档中的摘要。
  - manifest 可稳定表达“一个根文档 + 多个详情文档 + 多个不可变资源”的安装边界。

## Mapping from `website-config` to Release Documents

- `website-config.company.*`
  - 直接映射到 `website-index.company.*`
- `website-config.showrooms[].*`
  - 直接映射到 `website-index.showrooms[].*`
- `website-config.showrooms[].products[].productId/productCode/nameCn/nameEn/incompleteFlag/previewImageUrl`
  - 映射到 `website-index.showrooms[].products[]`
- `website-config.showrooms[].products[].subtitleZh/subtitleEn/audioZhUrl/audioEnUrl/bilingualPublicFields`
  - 映射到 `product-detail-{productId}`
- 迁移期旧 contract 的生成方式：
  - 先读取 `website-index`
  - 再按 `detailDocumentId` 关联对应 `product-detail-*`
  - 最后投影回当前嵌套 `showrooms[].products[]` 结构

## Error Model and Fail-Fast Rules

- `release/current` 首次安装不可达：
  - 客户端必须 fail fast，禁止渲染部分页面。
- 请求未知 `releaseId`、`documentId` 或 `assetId + contentHash`：
  - 返回显式 `404` 或 `410`，禁止静默改读最新 release。
- manifest 缺字段、文档缺失或资源缺失：
  - 视为发布错误；客户端不得激活该 release。
- 资源哈希不匹配：
  - 视为传输或存储异常；客户端必须删除临时下载并终止本次安装。
- legacy `website-config` 无法从 active release 完整重建：
  - 直接返回错误，禁止跳过问题条目继续返回部分成功。

## Conditional Request and Status Resolution Priority

- `release/current` 与 `website-config`：
  1. 先解析 current pointer 与 active release 完整性。
  2. 若无 active release，返回 `503`。
  3. 若 active release 损坏，返回 `500`。
  4. 仅在 active release 正常存在时才评估 `If-None-Match` / `If-Modified-Since`，可能返回 `304`。
- `manifest` 与 `documents`：
  1. 先按 `releaseId` 查 purge tombstone。
  2. 命中 tombstone 时返回 `410`。
  3. 未命中 tombstone 且 release 不存在时返回 `404 SHOWROOM_RELEASE_NOT_FOUND`。
  4. release 存在但对象缺失时返回 `500 SHOWROOM_RELEASE_BROKEN`。
  5. 文档接口在 release 存在后再判定 `documentId`，不存在时返回 `404 SHOWROOM_DOCUMENT_NOT_FOUND`。
  6. 仅对仍保留且对象完整的资源评估条件请求，可能返回 `304`。
- `assets`：
  1. 先按精确 `assetId + contentHash` 查 purge tombstone。
  2. 命中 tombstone 时返回 `410 SHOWROOM_ASSET_PURGED`。
  3. 未命中 tombstone 且资产记录不存在时返回 `404 SHOWROOM_ASSET_NOT_FOUND`。
  4. 资产记录存在但对象缺失或 hash 复验失败时返回 `500 SHOWROOM_ASSET_BROKEN`。
  5. 仅对仍保留且对象完整的资产评估条件请求，可能返回 `304`。

## Transactions and Idempotency

- release 一经发布即不可变。
- “写入 release 内容”和“切换当前 release 指针”是两个阶段：
  - 阶段一：
    - 生成完整 release 内容并通过发布侧自检。
  - 阶段二：
    - 原子切换 `ReleaseRegistry.currentReleaseId`。
- 原子切换要求：
  - current pointer 更新与其可见元数据更新必须在一个事务边界内完成。
  - 不允许先更新 pointer，再异步补写 manifest、document、asset 或 legacy projection 元数据。
- 幂等要求：
  - 同一 source snapshot 重复发布时，要么复用完全相同的不可变对象并生成同样 hash，要么显式拒绝重复发布，但不得产生同 `releaseId` 不同内容。
  - 重复安装同一 release 必须幂等，不得生成重复资源副本。

## Open Questions

- 是否为超大 release 增加压缩后的 manifest 传输格式，可以在 v1 合同稳定后再评估。
- 是否增加“后台预生成未激活 release”的内部管理界面，不影响 v1 公共读合同。

## Design Blockers

- 如果后端无法把公共前台数据固化为包含 hall 和 hall-product mapping 的 release snapshot，而只能继续依赖 live 即时聚合，则本方案不得进入实现。
- 如果部署层不能为 `manifest`、`documents`、`assets` 和迁移期 `website-config` 提供上述条件请求与缓存语义，则必须先修正分发层，再开始客户端安装器开发。
- 如果 `IntRuoyi` 无法为 purge 后的 release、document、asset 保留可判定 `410` 的 tombstone，则不得宣称 404/410 语义已经定稿。
