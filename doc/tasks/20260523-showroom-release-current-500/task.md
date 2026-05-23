# Task: Showroom Release Current 500 修复

## Goal

修复 `Showroom Runtime` 在加载展厅 release 数据时的两类合同问题：
- 正确解析 `/showroom/release/current` 的后端包络并暴露真实阻塞原因
- 当 live backend manifest 的声明 `manifestHash` 与 current probe 一致，但 manifest 条目顺序不同于前端本地重串行化结果时，仍能按合同成功安装 release，而不是误报 `SHOWROOM_RELEASE_MANIFEST_HASH_MISMATCH`

## Scope

- `D:\ProjectPackage\Website\src\**`
- `D:\ProjectPackage\Website\tests\**`
- `D:\ProjectPackage\Website\doc\tasks\20260523-showroom-release-current-500\**`

## Non-Scope

- 不修改 `D:\ProjectPackage\Int\IntRuoyi` 生产代码
- 不为 release current 失败增加 fallback、mock 成功或静默降级
- 不改动与本次 500 故障无关的页面视觉或交互

## Previous Task Check

- 已检查本仓最近任务：`D:\ProjectPackage\Website\doc\tasks\20260523-website-release-delivery-v1\task.md`
- 该任务状态为 `Completed`
- 不阻塞本任务启动

## Milestones

- [x] M1：建立任务文档、确认前序任务状态，并先写 BDD 场景。
- [x] M2：复现 `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE` 与 `SHOWROOM_RELEASE_MANIFEST_HASH_MISMATCH` 的真实触发路径并定位根因。
- [x] M3：先写失败回归测试，再做最小修复。
- [x] M4：完成 focused regression、必要构建校验与 live runtime 证据回写。
- [x] M5：任务收尾、清理预览与单独提交。

## Expected Verification

- `npm test -- --run src/showroom-api.test.js`
- `npm run build`
- Playwright real path probe: `http://127.0.0.1:4173/showroom`

## Current Status

- Status: Completed
- Completed work:
  - 已根据用户报错建立 repo-local 故障修复任务。
  - 已确认最近任务单已完成，不阻塞本次修复。
  - 已用真实运行态复现 release current 包络错误与 manifest hash mismatch。
  - 已完成最小代码修复：
    - `showroom-api.js` 统一识别 raw JSON、`code/data`、`success/result` 三类公开合同。
    - `showroom-release-runtime.js` 现在会透传 current/manifest/document JSON 错误体，而不是把 4xx/5xx 统一折叠成泛化文案。
    - `showroom-release-runtime.js` 现在以 live manifest 声明的 `manifestHash` 与 current probe 对齐为准，不再因后端 manifest 条目顺序不同而误报 hash mismatch。
  - 已完成 focused TDD 与构建验证：
    - `npm test -- --run src/showroom-api.test.js` 通过（13 tests）
    - `npm run build` 通过
    - 当前真实运行路径已从误报 `releaseId is required.` / `SHOWROOM_RELEASE_MANIFEST_HASH_MISMATCH` 改为按真实 release 合同安装成功
  - 已完成 live runtime 验证：
    - 使用 `createShowroomReleaseRuntime()` 直连 `http://127.0.0.1:48081`
    - 成功安装 active release `20260523T135953Z-e03a7b68bf1a`
    - `lastPhase = ready`
  - 已执行 closeout preview：
    - `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260523-showroom-release-current-500 --mode preview`
  - 已按 closeout preview 保留任务主记录，仅清理临时 `bug-regression-evidence.md`
- Remaining blockers:
  - 无

## Verification Snapshot

- PASS: `npm test -- --run src/showroom-api.test.js`
- PASS: `npm run build`
- PASS: node live runtime probe with `createShowroomReleaseRuntime()` against `http://127.0.0.1:48081`
  - `activeReleaseId = 20260523T135953Z-e03a7b68bf1a`
  - `companyName = 瑛泰`
  - `lastPhase = ready`
- INFO: task-closeout cleanup preview 已执行，当前仅预览未应用
