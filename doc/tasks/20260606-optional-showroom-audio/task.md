# 展厅讲解音频字段可选

## 任务目标

修复 Website 运行时报错 `Cannot read properties of undefined (reading 'assetId')`。当前已发布 release 的 `website-index` 中展厅级 `audioZh/audioEn` 可能缺失；Website 应将缺失的展厅讲解音频解释为无音频，并继续加载展厅数据。

## BDD 场景

- BDD: release 展厅缺讲解音频可加载 -> Given 已发布 release 的 website-index 展厅缺少 `audioZh/audioEn` 资产引用 / When Website 安装并映射该 release / Then 展厅配置应加载成功且对应音频 URL 为 `""`。
- BDD: 已安装缓存展厅缺讲解音频可启动 -> Given 本地已安装 release 的 website-index 展厅缺少 `audioZh/audioEn` / When Website 从缓存启动并检查当前 release / Then 不应抛出 `assetId` TypeError，展厅音频应为 `""`。
- BDD: 聚合配置展厅缺讲解音频可加载 -> Given website-config 聚合展厅缺少 `audioZhUrl/audioEnUrl` / When Website 映射聚合配置 / Then 展厅应加载成功且对应音频为 `""`。

## 里程碑

- [x] M1：确认上一任务已完成并创建本任务文档。
- [x] M2：新增 RED 回归测试复现展厅音频缺失。
- [x] M3：实现展厅级可选音频资产映射。
- [x] M4：运行验证、更新证据并提交本任务改动。

## 预期验证

- `npm test -- --run src/showroom-api.test.js`
- `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js`
- Node 直接请求本机 TEST release 并映射真实数据
- `npm run build`

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否。展厅级讲解音频按实际发布数据调整为可选字段；缺失时显式映射为空字符串，UI 已按无音频状态处理。公司音频、产品音频、图片、manifest 和资产完整性仍 fail fast。
- `是否从根因和长期维护角度解决`：是。将展厅级音频建模为可选资产，避免可缺省内容阻断整个展厅数据加载。
- `是否存在临时补丁或绕过`：否。本次为正式契约调整，不绕过资产 hash 校验或坏资产引用。

## 当前状态

completed

## 完成记录

- 展厅级 `audioZh/audioEn` 资产引用改为可选；缺失或为 `null` 时映射为空字符串。
- 聚合配置展厅级 `audioZhUrl/audioEnUrl` 缺失或为 `null` 时映射为空字符串。
- 必填资产 URL 解析前增加结构校验，避免缺字段时漏出 `Cannot read properties of undefined (reading 'assetId')`。
- 公司音频、产品音频、图片、manifest 和资产完整性仍保持 fail fast。
- 验证通过：`npm test -- --run src/showroom-api.test.js`，39 tests passed。
- 验证通过：`npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js`，94 tests passed。
- 验证通过：Node 直接请求 `http://127.0.0.1:48081` 当前 TEST release，8 个展厅、164 个产品映射成功，8 个展厅音频为空字符串。
- 验证通过：`npm run build`。
