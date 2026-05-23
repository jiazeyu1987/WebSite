# Development Plan: Showroom Release Delivery v1

## Objective

按已定稿的 release-based delivery 架构实现 `IntRuoyi -> Website/kiosk` 的发布、安装、校验、激活与回收能力，禁止继续扩展基于 live `website-config` 的运行时增量同步主路径。

## Architecture Decisions Frozen by This Plan

- v1 公开读合同固定为：
  - `GET /showroom/release/current`
  - `GET /showroom/release/{releaseId}/manifest`
  - `GET /showroom/release/{releaseId}/documents/{documentId}.json`
  - `GET /showroom/assets/{assetId}/{contentHash}`
- 迁移期 `GET /showroom/display/website-config` 只允许作为 active release 的兼容投影。
- v1 文档模型固定为：
  - `website-index`
  - `product-detail-{productId}`
- `installBytes`、`documentCount`、`assetCount` 已冻结为精确定义。
- source snapshot 明确包含：
  - 公司 revision
  - 展厅公开字段
  - 展厅产品映射
  - 产品 revision
  - 预览资源 version
  - 讲解文本与音频 version
- 客户端默认：
  - `IndexedDB + Cache Storage`
  - `MAX_LOCAL_CACHE_BYTES = 1 GiB`
  - `MAX_LOCAL_RELEASES = 2`

## Dependency Prerequisites

- `IntRuoyi` 具备可测试的 showroom 发布数据。
- `IntRuoyi` 可在本地新增并运行 `yudao-module-showroom` 级别测试。
- 目标 kiosk/浏览器环境支持 `IndexedDB + Cache Storage`。
- `Website` 和 `IntRuoyi` 均可在本地测试运行。
- 若任一前提缺失：
  - 立即阻塞，不得用 mock 成功、跳过关键链路或 fallback 投影代替。

## Subagent Worksplit

- `Subagent-A BackendPublisher`
  - 负责 `IntRuoyi` release publisher、assembler、registry、manifest、document、asset 只读接口、legacy projector、purge。
- `Subagent-B FrontendInstaller`
  - 负责 `Website` release probe、manifest/document store、asset installer、verifier、activator、GC。
- `Subagent-C VerificationAndObservability`
  - 负责 Vitest、Playwright、后端测试、日志与告警点、证据汇总。

## Milestones

### M1: Freeze contract and fixture baseline

- Owner：
  - `Subagent-A`
  - `Subagent-C`
- Deliverables：
  - 固化 release JSON schema、错误码、缓存头与 `304/404/410` 语义
  - 固化 `website-config` 投影映射
  - 建立最小真实 fixture 数据集
- BDD：
  - `BDD: Release current exposes immutable metadata -> Given published release / When request current / Then return one active immutable release probe`
  - `BDD: Legacy website-config is projected from release docs -> Given migration period / When request website-config / Then payload is reconstructed from active release docs`
- RED：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseCurrentApiTest,ShowroomLegacyWebsiteConfigProjectionApiTest test`
  - 预期失败原因：release current、legacy projector 和条件请求测试尚不存在。
- GREEN：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseCurrentApiTest,ShowroomLegacyWebsiteConfigProjectionApiTest test`
- REGRESSION：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomRelease*Test,ShowroomLegacyWebsiteConfigProjectionApiTest test`
- Gate：
  - 所有 schema、错误模型、缓存头、保留规则在测试中有断言。
  - `execution-log.md` 记录 `BDD/RED/GREEN/REGRESSION` 证据。

### M2: Build IntRuoyi backend release delivery

- Owner：
  - `Subagent-A`
- Deliverables：
  - release publisher
  - current pointer atomic switch
  - manifest
  - document
  - asset
  - legacy projector
  - purge
- Gate：
  - 以下七个 backend work package 全部满足 `Given/When/Then`、目标测试类、RED/GREEN/REGRESSION 命令和 fail-fast 规则。

#### W1: Release publisher

- Scope：
  - 解析 source snapshot，冻结 hall / hall-product mapping / product / preview / narration 边界，编排一次完整 release build。
- Given / When / Then：
  - `BDD: Release publisher freezes a full source snapshot -> Given published company, hall, hall-product mapping, product, preview asset and narration source / When release publisher starts a build / Then one immutable source snapshot is written and no live source is re-read during materialization`
  - `BDD: Release publisher fails on incomplete source -> Given one mapped product is missing a required published preview or narration / When release publisher builds / Then build stops before manifest write and current pointer stays unchanged`
- RED：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleasePublisherServiceTest test`
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseSourceSnapshotSelectionTest test`
- GREEN：
  - 同上两个命令通过。
- REGRESSION：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleasePublisherServiceTest,ShowroomReleaseSourceSnapshotSelectionTest,ShowroomReleaseCurrentApiTest test`

#### W2: Current pointer atomic switch

- Scope：
  - 在 release 自检完成后原子切换 `CurrentReleasePointer`，并保证 public read path 与 legacy projector 同步可见。
- Given / When / Then：
  - `BDD: Current pointer switches atomically -> Given one verified staged release and one existing active release / When publisher commits the switch / Then release/current and website-config both expose only the new release without any partial state`
  - `BDD: Failed switch leaves old release active -> Given staged release verification fails after staging write / When switch phase is attempted / Then current pointer remains on the old release and no public endpoint exposes staged data`
- RED：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseCurrentPointerServiceTest test`
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseCurrentApiTest,ShowroomLegacyWebsiteConfigProjectionApiTest test`
- GREEN：
  - 同上两个命令通过。
- REGRESSION：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseCurrentPointerServiceTest,ShowroomReleaseCurrentApiTest,ShowroomLegacyWebsiteConfigProjectionApiTest test`

#### W3: Manifest

- Scope：
  - 生成、存储并公开读取不可变 manifest，冻结 `documentCount`、`assetCount`、`installBytes` 和条件请求语义。
- Given / When / Then：
  - `BDD: Manifest enumerates the full install boundary -> Given one published release / When request manifest / Then documents, assets, counts and install bytes exactly match the frozen v1 definitions`
  - `BDD: Manifest 410 wins over 304 after purge -> Given one previously retained release is purged / When client revalidates the old manifest with a matching ETag / Then server returns 410 instead of 304`
- RED：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseManifestApiTest test`
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseManifestConditionalRequestTest test`
- GREEN：
  - 同上两个命令通过。
- REGRESSION：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseManifestApiTest,ShowroomReleaseManifestConditionalRequestTest,ShowroomReleasePurgeServiceTest test`

#### W4: Document

- Scope：
  - 生成 `website-index` 和 `product-detail-*`，固定 hall / hall-product mapping 到 release 文档边界，并实现文档读取接口。
- Given / When / Then：
  - `BDD: Website-index captures hall and hall-product mapping -> Given one published release snapshot / When request website-index / Then hall order, hall fields and hall-product membership match the frozen snapshot and do not query live mappings`
  - `BDD: Product detail documents stay immutable -> Given one published release / When request product-detail document with matching ETag / Then server returns 304 while the release is retained and never rewrites the payload in place`
- RED：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseDocumentApiTest test`
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseWebsiteIndexAssemblyTest,ShowroomReleaseProductDetailAssemblyTest test`
- GREEN：
  - 同上两个命令通过。
- REGRESSION：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseDocumentApiTest,ShowroomReleaseWebsiteIndexAssemblyTest,ShowroomReleaseProductDetailAssemblyTest test`

#### W5: Asset

- Scope：
  - 物化图片和音频，公开 `assetId + contentHash` 不可变路径，并统一资产失败 JSON。
- Given / When / Then：
  - `BDD: Asset responses are immutable and revalidatable -> Given one retained published asset / When request asset with or without validators / Then success returns binary with content hash headers and revalidation may return 304`
  - `BDD: Asset failures return JSON and stop on corruption -> Given asset metadata exists but blob bytes are missing or corrupted / When request asset / Then server returns JSON error with 500 and release publish is treated as broken`
- RED：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseAssetApiTest test`
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseAssetConditionalRequestTest,ShowroomReleaseAssetFailureJsonTest test`
- GREEN：
  - 同上两个命令通过。
- REGRESSION：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseAssetApiTest,ShowroomReleaseAssetConditionalRequestTest,ShowroomReleaseAssetFailureJsonTest test`

#### W6: Legacy projector

- Scope：
  - 从 active release 文档生成迁移期 `website-config`，并实现独立接口级条件请求合同。
- Given / When / Then：
  - `BDD: Legacy website-config is projected only from release docs -> Given one active release with website-index and product-detail documents / When request website-config / Then response fields and asset URLs are derived only from release docs and release assets`
  - `BDD: Legacy projector fails instead of skipping broken products -> Given one active release references a missing product-detail document / When request website-config / Then server returns an error and does not omit the broken product or fallback to live aggregation`
- RED：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomLegacyWebsiteConfigProjectionApiTest test`
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomLegacyWebsiteConfigConditionalRequestTest test`
- GREEN：
  - 同上两个命令通过。
- REGRESSION：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomLegacyWebsiteConfigProjectionApiTest,ShowroomLegacyWebsiteConfigConditionalRequestTest,ShowroomReleaseCurrentApiTest test`

#### W7: Purge

- Scope：
  - 按 retention 清理 release、documents、assets，并用 tombstone 支撑 `410` 优先级。
- Given / When / Then：
  - `BDD: Purge removes only resources outside retention -> Given one current release and two retained history releases / When a fourth release is published and purge runs / Then only the oldest out-of-window release is tombstoned and deleted`
  - `BDD: 410 beats 404 for previously published resources -> Given a release, document or asset has been purged and tombstoned / When a client requests the old path / Then the response is 410 instead of 404`
- RED：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleasePurgeServiceTest test`
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleaseGoneSemanticsTest test`
- GREEN：
  - 同上两个命令通过。
- REGRESSION：
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am -Dtest=ShowroomReleasePurgeServiceTest,ShowroomReleaseGoneSemanticsTest,ShowroomReleaseAssetApiTest,ShowroomReleaseManifestApiTest test`

### M3: Build frontend installer, verifier, activator, and GC

- Owner：
  - `Subagent-B`
- Deliverables：
  - `release/current` probe client
  - manifest/document storage
  - asset installer and verifier
  - active release switch
  - offline boot and GC logic
- BDD：
  - `BDD: First install blocks until a full verified release exists -> Given no active release / When initial sync fails / Then app does not enter showroom route`
  - `BDD: Existing active release survives update failure -> Given active release exists / When new release verify fails / Then current active remains visible and failure is surfaced`
  - `BDD: Offline boot uses only verified active release -> Given network is offline and active release exists / When app boots / Then app renders from local release without changing active pointer`
  - `BDD: GC only removes unreferenced assets -> Given active and retained releases exist / When new release activates / Then GC keeps assets still referenced by active or retained releases`
- RED：
  - `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/main-entry.test.js`
  - 预期失败原因：release store、installer、verifier、activator、GC 测试尚不存在或现有逻辑仍依赖 `website-config`。
- GREEN：
  - `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/main-entry.test.js`
  - `npm run build`
- REGRESSION：
  - `npm test -- --run`
  - `npm run build`
- Gate：
  - 不允许继续从 live `website-config` 作为主运行数据源。
  - 首次安装、更新失败、离线启动、空间不足、GC 均有单测覆盖。

### M4: Real browser and cross-repo verification

- Owner：
  - `Subagent-C`
- Deliverables：
  - Playwright 真实前端路径验证
  - 后端与前端联调证据
  - 最终回归报告
- BDD：
  - `BDD: Device installs a release and renders real showroom pages -> Given backend exposes a published release / When frontend boots on a clean profile / Then it installs the release before entering real user routes`
  - `BDD: Update installs new release atomically -> Given device already runs one release / When backend publishes a new release / Then the UI stays on old release until all new resources verify and only then switches`
- RED：
  - `npx playwright test`
  - 预期失败原因：真实浏览器路径尚未具备 release 安装流、错误提示或 GC 证据。
- GREEN：
  - `npx playwright test`
  - `npm test -- --run`
  - `npm run build`
  - `mvn -f D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\pom.xml -pl yudao-module-showroom -am test`
- REGRESSION：
  - 重跑上述全部命令，确保跨仓回归通过。
- Gate：
  - Playwright 必须走真实用户路径。
  - 接口只能用于最终校验，不替代浏览器主路径。

## Blocker Handling

- 如果缺少发布 fixture、测试租户、浏览器持久化能力、磁盘空间策略、后端 hash 支持：
  - 立即记录到 `execution-log.md`
  - 中止当前 milestone
  - 不允许用 mock、默认值、跳过测试或 fallback 投影继续推进
- 如果某个 milestone RED 无法稳定复现：
  - 先补失败测试或最小可复现，再进入实现

## Evidence Landing Zones

- BDD/TDD 证据：
  - `D:\ProjectPackage\Website\doc\tasks\20260523-showroom-release-architecture-doc-review\execution-log.md`
- 任务状态：
  - `D:\ProjectPackage\Website\doc\tasks\20260523-showroom-release-architecture-doc-review\task.md`
- 覆盖矩阵与验证命令：
  - `D:\ProjectPackage\Website\doc\tasks\20260523-showroom-release-architecture-doc-review\test-plan.md`
- 系统设计基线：
  - `D:\ProjectPackage\Website\docs\system\*.md`

## Exit Criteria

- 四个 release 读接口、迁移期 `website-config` 和 purge 语义完成并有自动化验证。
- `website-config` 兼容投影完成且不再直接 live 聚合。
- hall / hall-product mapping 已被纳入 source snapshot 和 release document 边界。
- 前端安装器、激活器、GC、离线启动逻辑通过 Vitest 和 Playwright。
- `execution-log.md` 具备每个关键场景的 `BDD/RED/GREEN/REGRESSION` 证据。
