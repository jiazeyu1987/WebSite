# 任务：隐藏展厅 BU Layout 按钮

## 任务目标

- 隐藏用户截图中展厅标题右侧的 `BU Layout` 按钮。
- 保持展厅原始画布布局、左右切换、产品详情等现有流程可用。
- 不删除未被用户要求删除的 BU 布局内部计算代码，避免扩大行为变更范围。

## Current Status

completed

## 经验门禁

- 命中 `D:\ProjectPackage\Int\IntPP\FRONTEND_STYLE.md`：本次仅移除现有按钮入口，不做额外视觉重设计。
- 本次不涉及登录、服务器写入、发布、恢复、大文件上传、真实 E2E、worktree 合并或清理；无需执行高风险 `experience-preflight`。

## 设计约束检查

- `是否引入 fallback/降级/吞异常`：否。
- `是否从根因和长期维护角度解决`：是。直接移除按钮渲染入口和对应点击入口，避免页面继续暴露用户不需要的控制。
- `是否存在临时补丁或绕过`：否。

## BDD 场景

- `BDD: 展厅页不显示 BU Layout 按钮 -> Given 用户进入任一展厅 / When 标题栏渲染 / Then 右侧不显示 BU Layout/BU重排 按钮，并继续显示原始画布布局`

## 里程碑

1. M1：创建任务文档并定位按钮渲染。`DONE`
2. M2：补充失败回归测试。`DONE`
3. M3：移除按钮显示入口。`DONE`
4. M4：运行定向测试和构建。`DONE`
5. M5：收尾和提交。`DONE`

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js -t "does not show the BU layout button"`
- `npm test -- --run src/medical-kiosk.test.js`
- `npm run build`

## 完成记录

- 已移除标题栏 `data-bu-layout-toggle` 按钮渲染入口和对应点击入口。
- 已更新回归测试，覆盖进入展厅、切换展厅、进入产品详情并返回后均不显示 BU Layout 按钮。
- 验证通过：定向 Vitest、完整 `src/medical-kiosk.test.js`、`npm run build`。
