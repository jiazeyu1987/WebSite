# 任务：Website 移除缺失布局默认网格

## 任务目标

Website 读取发布数据或内部运行态配置时，展柜产品必须携带完整画布矩形布局。缺失 `layoutX/layoutY/layoutWidth/layoutHeight` 或内部 `product.layout` 时必须明确失败，不得生成默认矩形、均分布局或二维网格。

## Previous Task Check

- 上一 Website 任务：`doc/tasks/20260606-website-layout-default-grid/task.md`。
- 检查结果：状态为 `completed`。

## BDD 场景

- BDD: 发布文档缺失布局必须失败 -> Given active release 的 `website-index` 产品缺少任一布局字段 / When Website 映射发布文档 / Then 映射失败并返回 `SHOWROOM_PRODUCT_LAYOUT_MISSING`，不得生成默认网格。
- BDD: 聚合配置缺失布局必须失败 -> Given legacy `website-config` 产品缺少任一布局字段 / When Website 映射聚合配置 / Then 映射失败并返回 `SHOWROOM_PRODUCT_LAYOUT_MISSING`，不得生成默认矩形。
- BDD: 运行态配置缺失布局必须失败 -> Given 内部 runtime config 的产品没有 `product.layout` / When 展柜产品墙渲染 / Then 页面进入错误态并显示 `KIOSK_PRODUCT_LAYOUT_MISSING`。
- BDD: 合法发布布局继续渲染 -> Given 产品携带合法矩形布局 / When 用户打开展柜产品墙 / Then 产品卡片按发布矩形定位和缩放。

## 里程碑

- [x] M1：确认上一任务已完成并创建本任务文档。
- [x] M2：补 RED 测试复现缺失布局仍被默认网格掩盖。
- [x] M3：移除 Website 布局缺失 fallback，并补齐开发 mock 布局。
- [x] M4：运行目标测试、构建、证据校验和只读 release 探测。
- [x] M5：更新证据并按验证结果提交或记录阻塞。

## 预期验证

- `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js`
- `npm run build`
- `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc\tasks\20260606-website-remove-layout-fallback\bug-regression-evidence.md`
- 只读检查本机 current release 的 `website-index` 是否为所有产品提供 `layoutX/layoutY/layoutWidth/layoutHeight`。

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否。本任务移除缺失布局默认矩形、默认均分和默认网格。
- `是否从根因和长期维护角度解决`：是。Website 直接执行发布布局契约；旧发布包缺布局时暴露数据源错误。
- `是否存在临时补丁或绕过`：否。开发 mock 会补齐真实布局字段，不作为缺失数据 fallback。

## 当前状态

completed

Status: completed

## Current Status

completed

## Goal Continuation

- 2026-06-07：继续总目标：在 IntRuoyi 后台手动发布展厅，重启 Website，访问 Website 并查看 `外周介植入展柜`，验证 Website 产品矩形布局与后台展柜管理画布布局一致。
- 本轮先解除运行态阻塞：48081 后端必须运行包含 `459a890b47 任务: 发布展柜矩形布局` 或更新代码的 jar；发布前所有参与 release 的展柜产品必须具备合法布局。
- 2026-06-07：已使用测试租户真实后台完成手动发布，当前 TEST release 为 `20260606T175241Z-cdf9733a057e-539cd94accf8`；已重启 Website 到 `http://127.0.0.1:4173`，并通过 Playwright 按真实翻页路径进入 `外周介植入展柜`。

## 历史风险与解除结果

- 只读探测已确认本机 active release `20260606T064824Z-be276b74dfa8-a1aa63e4eddd` 的 `website-index` 缺少布局字段。修复后该旧 release 会进入错误态；必须重新手动发布带布局的新 release 后，才能验证真实页面按画布矩形渲染。
- 2026-06-07 复查确认本机 active release 已更新为 `20260606T163443Z-be276b74dfa8-9968d48ea3c2`，但 164 个产品仍全部缺少 `layoutX/layoutY/layoutWidth/layoutHeight`。product 55 的数据库编辑源已有完整布局，当前缺失来自 48081 运行后端 jar 早于布局发布提交，发布包没有输出布局字段。
- 即使重启到包含布局发布代码的新后端，当前租户 1 仍只有 `hall_03` 的 27 条映射完整，其余 137 条缺布局；新发布会按 fail-fast 策略阻断，直到所有参与发布的展柜产品映射都有合法布局。
- 2026-06-07 已解除：48081 后端已运行包含布局发布能力的 jar，测试租户 8 个展柜画布布局已保存完整，手动发布成功生成带布局 release。最终证据 `artifacts/showroom-layout-verify/layout-publish-verify.json` 显示 `外周介植入展柜` 后台产品 27、release 产品 27、Website 卡片 27，后台-release mismatch 为 0，release-Website mismatch 为 0。

## 阻塞记录

- 2026-06-07：代码层移除 fallback、目标单测和构建均已通过；Playwright 真实入口验证当前缺布局 release 不再显示网格，而是进入 `SHOWROOM_PRODUCT_LAYOUT_MISSING` 错误态。
- 阻塞项：当前本机 active release 仍是缺布局旧发布包，164 个产品均缺完整布局字段。
- 影响：无法完成“新 release 按画布矩形渲染”的真实数据验收；按提交规范，在该前置条件恢复前不提交本任务改动。
- 解除条件：重新手动发布带布局的新 release 后，复查 `website-index` 每个产品都有 `layoutX/layoutY/layoutWidth/layoutHeight`，再用 Playwright 验证产品墙按画布矩形显示。
- 2026-06-07：已将测试租户 8 个展柜画布布局持久化，`外周介植入展柜` 27 个产品布局完整；但真实点击 `手动发布展厅` 被后端阻断：`hall_01` 缺少 live 中文展柜讲解。
- 影响：在测试租户下无法完成新 release 发布和 Website 验证；继续前必须先补齐测试租户 live 展柜讲解，或获得用户明确授权后在本机 `芋道源码/admin` 租户持久化必要画布并手动发布。
- 2026-06-07：已解除上述阻塞。测试租户展柜讲解与产品讲解前置已补齐到发布链路可用状态，真实后台手动发布成功，Website DOM 对比通过。

## 最终验证结果

- `SHOWROOM_PUBLISH=0 SHOWROOM_SAVE_LAYOUTS=0 SHOWROOM_WEBSITE_BASE_URL=http://127.0.0.1:4173 SHOWROOM_WEBSITE_READY_TIMEOUT_MS=600000 SHOWROOM_VERIFY_WEBSITE=1 node doc\tasks\20260606-website-remove-layout-fallback\scripts\showroom-layout-publish-and-verify.mjs` -> PASS。
- `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js` -> PASS，108 tests passed。
- `npm run build` -> PASS。
- 最终证据：`doc/tasks/20260606-website-remove-layout-fallback/artifacts/showroom-layout-verify/layout-publish-verify.json`；截图：`doc/tasks/20260606-website-remove-layout-fallback/artifacts/showroom-layout-verify/website-target-hall.png`。

## Cleanup Keep

- `doc/tasks/20260606-website-remove-layout-fallback/bug-regression-evidence.md`
- `doc/tasks/20260606-website-remove-layout-fallback/scripts/showroom-layout-publish-and-verify.mjs`
- `doc/tasks/20260606-website-remove-layout-fallback/artifacts/showroom-layout-verify/layout-publish-verify.json`
- `doc/tasks/20260606-website-remove-layout-fallback/artifacts/showroom-layout-verify/website-target-hall.png`
