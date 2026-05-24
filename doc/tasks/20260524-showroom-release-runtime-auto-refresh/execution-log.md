# 执行日志：展厅 release runtime 自动刷新

BDD: 页面已启动后自动识别新 release -> Given 当前页面已经从 active release 成功启动 / When 后端 `/showroom/release/current` 变成新的 releaseId / Then runtime 应自动下载、校验、激活新 release，并通过 `onActiveConfig` 更新页面

BDD: 自动刷新失败时保持当前 active release -> Given 当前页面已经运行一个已校验 release / When 周期同步遇到 probe、manifest、document 或 asset 校验失败 / Then runtime 仍应保留当前 active release，并通过状态回报更新失败

BDD: runtime 销毁后不得继续轮询 -> Given runtime 已启动并安排了下一轮同步 / When `dispose()` 被调用 / Then 后续定时同步必须停止，不得继续请求后端

INVESTIGATION: 2026-05-24 -> 已确认 `showroom-release-runtime.start()` 在加载 boot release 后只执行一次 `syncFromServer(...)`，当前没有轮询或重入调度。
INVESTIGATION: 2026-05-24 -> 已确认 `showroom-app.js` 和 `medical-kiosk.js` 都复用同一 release runtime，因此在 runtime 层补自动刷新即可覆盖两个入口。
RED: `npm test -- --run -t "createShowroomReleaseRuntime"` -> FAIL，新增“启动后继续轮询”和“dispose 取消轮询”测试后，当前 runtime 没有安排后续同步任务，`scheduledTasks` 长度为 `0`。
GREEN: `npm test -- --run -t "createShowroomReleaseRuntime"` -> PASS，runtime 已支持周期同步、串行重调度、以及 `dispose()` 取消待执行轮询。
GREEN: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/medical-kiosk.test.js` -> PASS，release runtime、showroom app 与 medical kiosk 相关回归共 `49` 条全部通过。
GREEN: `Playwright -> http://127.0.0.1:4173/showroom` -> PASS，真实页面打开后 65 秒内实际捕获到 2 次 `/showroom/release/current` 请求，请求间隔约 `61217ms`，页面标题文本前后均为 `瑛泰`，说明页面无需手动刷新也会继续检查 release。
