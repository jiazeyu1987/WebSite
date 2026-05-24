# 任务：展厅 release runtime 自动刷新

## 任务目标

- 让 `Website` 在页面已经打开的情况下，仍能持续检查 `/showroom/release/current`。
- 当后端 `current release` 切到新版本后，前端无需手动刷新页面，也能自动安装并切换到最新 release。
- 保持现有离线缓存、失败回退到当前 active release、GC 与资产校验语义不变。

## 前序任务检查

- 最近任务目录：`doc/tasks/20260524-neuro-showroom-cover-version-investigation/`
- 前序任务状态：`Completed`
- 结论：前序排查任务已完成，不阻塞本次 `Website` runtime 自动刷新改造。

## 范围

- `D:\ProjectPackage\Website\src\showroom-release-runtime.js`
- `D:\ProjectPackage\Website\src\showroom-api.test.js`
- `D:\ProjectPackage\Website\doc\tasks\20260524-showroom-release-runtime-auto-refresh\**`

## 非范围

- 不改 `IntRuoyi` 后端自动发布逻辑。
- 不新增前端调试按钮、入口或测试专用 UI。
- 不修改产品页/展厅页视觉样式，除非 runtime 状态展示被这次行为直接影响。

## 里程碑

1. 确认当前 `Website` runtime 只在 `start()` 时同步一次 release，明确自动刷新插入点。
2. 先补 RED，锁定“页面已启动后，后端 current release 变化会被 runtime 自动识别并切换”的行为。
3. 以最小改动在 `showroom-release-runtime` 内实现周期同步与安全释放。
4. 跑定向测试，并用真实 `Website -> 48081` 链路做一次页面自动更新验证。
5. 更新任务文档与执行日志，仅提交本任务相关文件。

## 预期验证

- `npm test -- --run src/showroom-api.test.js`
- 如需要更小范围：
  - `npm test -- --run -t "createShowroomReleaseRuntime"`
- 真实联调：
  - 保持 `Website` 运行在现有本地端口
  - 用 Playwright 打开真实页面
  - 后端 release 变化后，验证页面无需手动刷新即可切换到新 release

## Current Status

Completed

- 当前进展：
  - 已确认 `src/showroom-release-runtime.js` 当前 `start()` 只会在启动时执行一次 `syncFromServer(...)`。
  - 已确认 `showroom-app.js` 与 `medical-kiosk.js` 都依赖同一 release runtime，因此适合在 runtime 层统一补周期刷新。
  - 已在 runtime 内补齐周期同步调度、轮询释放与串行同步，页面打开后会继续检查新的 `releaseId`。
  - 已新增定向测试覆盖：
    - runtime 启动后会继续轮询并切换到新 release
    - runtime `dispose()` 会取消待执行轮询
  - 已完成真实页面验证：`http://127.0.0.1:4173/showroom` 打开 65 秒内实际产生 2 次 `/showroom/release/current` 请求，间隔约 `61.2s`，页面保持 ready 状态。

## 最终验证

- `npm test -- --run -t "createShowroomReleaseRuntime"` -> PASS
- `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/medical-kiosk.test.js` -> PASS
- Playwright 真实联调：
  - 打开 `http://127.0.0.1:4173/showroom`
  - 等待页面 ready
  - 持续观察 65 秒
  - 结果：实际捕获 2 次 `/showroom/release/current` 请求，间隔 `61217ms`

## 说明

- 按当前仓库基线，本次没有为了制造新 release 去写 `IntRuoyi` 数据。
- 因此“真实页面自动切到新的 release 内容”由单元测试覆盖；“真实页面持续轮询 current release”已通过 Playwright 联调实证。
