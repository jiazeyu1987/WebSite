# Task: Showroom 首页与产品页访问验证

## Goal

验证当前本地 `Website` 前端在真实运行态下可以正确访问首页与产品页，并记录验证证据。

## Scope

- `D:\ProjectPackage\Website\doc\tasks\20260523-showroom-home-product-access-check\**`
- 本地前端入口 `http://127.0.0.1:4173`
- 本地后端入口 `http://127.0.0.1:48081`

## Non-Scope

- 不修改 `D:\ProjectPackage\Website\src\**` 生产代码
- 不修改 `D:\ProjectPackage\Int\IntRuoyi` 生产代码
- 不整理或提交当前工作区中的无关改动

## Previous Task Check

- 已检查最近相关任务：`D:\ProjectPackage\Website\doc\tasks\20260523-showroom-release-current-500\task.md`
- 前序任务状态：`Completed`
- 不阻塞本次验证

## Milestones

- [x] M1：建立任务文档并确认前序任务状态。
- [x] M2：确认本地前后端入口可达。
- [x] M3：使用 Playwright 走真实路径验证首页与产品页访问。
- [x] M4：记录验证结果与剩余风险。

## Expected Verification

- `Invoke-WebRequest http://127.0.0.1:4173`
- Playwright real path probe on `http://127.0.0.1:4173`

## Current Status

- Status: Completed
- Completed work:
  - 已建立 repo-local 任务文档。
  - 已确认前序任务 `20260523-showroom-release-current-500` 为完成状态。
  - 已确认本地前端入口 `http://127.0.0.1:4173` 可达。
  - 已使用 Playwright 真实打开根 `/` 首页，确认首页标题为 `首页`，公司入口卡片可见。
  - 已通过首页右上切换进入 `心内介植入展厅`，确认当前展厅可见 `25` 张产品卡片。
  - 已真实点击产品 `productId=6 / 穿刺针`，进入产品详情页并看到 `6` 条产品描述字段。
- Remaining blockers:
  - 首页进入展厅后，前 `5` 张产品卡片当前被后续卡片遮挡，不能直接点击：
    - `productId=1 审批展示探针95177868`
    - `productId=2 三通旋塞-ON`
    - `productId=3 Y型连接器`
    - `productId=4 按压式Y型连接器`
    - `productId=5 Y型连接阀套件`

## Verification Snapshot

- PASS: `Invoke-WebRequest http://127.0.0.1:4173` -> `200`
- PASS: Playwright real path on root `/`
  - 首页：可访问
  - 展厅图库：可访问
  - 产品详情页：可访问（已验证 `productId=6`）
- RISK: 展厅前 `5` 张卡片存在点击遮挡，不满足“全部产品卡片均可直接进入产品页”
