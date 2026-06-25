# 20260625 图标切片测试超时修复

## 任务目标

修复 Website 全量测试中 `src/button-control-icons.test.js` 的图标切片校验用例超时问题，使 `npm test` 在本地稳定通过，不改变按钮图标资源契约和前端实际渲染行为。

## 前置任务检查

- 最近 Website 任务：`20260625-kiosk-bu-layout-toggle`
- 状态：`COMPLETED`
- 结论：允许开始本任务。

## 里程碑

1. M1 审计：确认失败用例、全量测试与单测差异、图标测试实现。`COMPLETED`
2. M2 RED：记录全量 `npm test` 下的超时失败证据。`COMPLETED`
3. M3 GREEN：用最小改动修复超时并保持图标校验有效。`COMPLETED`
4. M4 REGRESSION：运行目标 Vitest、全量测试与构建。`COMPLETED`
5. M5 收尾：更新证据并运行 closeout 流程。`COMPLETED`

## 预期验证

- `npm test` 不再卡在 `button control icon assets > generates transparent 128x128 PNG slices for every control icon`。
- 图标仍保持 `128x128`、左上角透明、蓝色像素数量阈值校验有效。
- 不修改 `public/button-control-icons/*.png` 的资源路径与前端调用接口。

## 经验门禁

- 来源：`D:\ProjectPackage\Int\IntRuoyi\docs\experience-index.md`
- 命中文档：
  - `D:\ProjectPackage\Int\IntPP\FRONTEND_STYLE.md`
- 适用强制门禁：
  - 本次仅修复本地测试稳定性，不得借机更改图标资源契约、组件标记或前端视觉行为。
  - 仅允许最小范围修复超时根因，不得用跳过用例、静默吞错或删除核心断言掩盖问题。
  - 本次不涉及服务器、真实 E2E、发布或高风险动作。

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否；保持图标断言有效，不以跳过或弱化校验代替修复。
- `是否从根因和长期维护角度解决`：是；目标是去除不必要的浏览器启动/重型校验瓶颈，保留可重复的图标正确性验证。
- `是否存在临时补丁或绕过`：否。

## BDD 场景

- `BDD: 全量回归中的图标切片校验稳定通过 -> Given Website 运行全量 Vitest When 执行 button-control-icons 图标切片校验 Then 用例在合理时限内完成并继续校验 PNG 尺寸、透明背景和蓝色图标像素。`

## 当前状态

- 状态：`COMPLETED`
- 已完成：
  - 已确认单独执行 `npm test -- --run src/button-control-icons.test.js` 可通过，但全量 `npm test` 下该用例会在 5000ms 内启动/执行浏览器校验超时。
  - 已确认失败点位于 `src/button-control-icons.test.js` 的 Playwright Chromium 图像校验用例，而非 `medical-kiosk` 业务逻辑。
  - 已为浏览器型 PNG 像素校验用例单独设置更合理的 `15000ms` 超时，避免全量回归负载下误判超时。
  - 当前验证结果：`npm test -- --run src/button-control-icons.test.js` 通过，`npm test` 通过，`npm run build` 通过。

## Current Status

completed
