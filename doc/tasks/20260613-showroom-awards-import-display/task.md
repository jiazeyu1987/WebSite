# 20260613 展厅前台奖项展示

## 任务目标

更新 Website 展厅前台，使发布配置中的混合 `items` 可以同时渲染产品和奖项，点击奖项卡片后展示奖项详情、中英文讲解、封面、日期/期限、颁发单位和语音。

## 前置任务检查

- 最近 Website 任务：`20260606-website-remove-layout-fallback`。
- 状态：`completed`。
- 结论：允许开始本任务。

## 里程碑

1. M1 审计：确认 Website 聚合配置、release 配置、卡片渲染和详情弹窗协议。
2. M2 RED：新增混合 `items` 映射和奖项详情渲染测试。
3. M3 GREEN：实现混合展项解析、卡片显示、详情展示和 mock 数据更新。
4. M4 REGRESSION：运行 Website 目标 Vitest、Playwright 用例和构建。
5. M5 收尾：记录证据、运行 task-closeout-cleanup 预览并提交本任务改动。

## 预期验证

- `items` 中 `PRODUCT` 与 `AWARD` 均可渲染为展柜卡片。
- 奖项缺少必需布局、名称或详情文档时失败，不生成默认内容。
- 点击奖项卡片显示中英文详情和音频入口。

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否；缺少必需数据时进入明确错误态。
- `是否从根因和长期维护角度解决`：是；前台运行态协议升级为混合展项，而不是把奖项伪装成产品。
- `是否存在临时补丁或绕过`：否。

## 当前状态

- 状态：COMPLETED。
- 已完成：Website release 解析升级为 `items`，支持 `award-detail`，奖项卡片和奖项详情展示完成，mock 数据已更新；发布文档校验继续 fail fast，不忽略 hash mismatch。
- 验证证据：`npm test` 通过，11 files / 142 tests passed。
- 真实前台验收：后台真实发布 release `20260614T055216Z-cdf9733a057e-21bd7d57e98a` 后，公开 manifest 中 `award-detail-1` 使用 `awardId=1` 且不含 `productId`；奖项详情文档 `contentHash=bd6bcfadc9eda0a87e19c072ad7c7ed385b8a321fef929b2babc62d0895324b8` 与 Website 完整性算法一致。
- Playwright 验证：打开 `http://localhost:5173`，切换展柜后可见 `社会贡献奖` 奖项卡片，点击进入奖项详情，展示 `社会贡献奖`、`嘉定区江桥镇人民政府` 和语音面板；控制台无 `SHOWROOM_RELEASE_DOCUMENT_HASH_MISMATCH`。截图：`D:\ProjectPackage\Website\output\showroom-award-card-visible.png`、`D:\ProjectPackage\Website\output\showroom-award-detail-visible.png`。
