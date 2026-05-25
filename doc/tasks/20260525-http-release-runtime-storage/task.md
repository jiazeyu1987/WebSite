# 任务：修复 HTTP 测试服 Website release 运行时空白

## 任务目标

- 修复 Website 在 `http://172.30.30.58:8083/` 和 `/showroom` 下因缺少 `crypto.subtle` 抛出 `SHOWROOM_RELEASE_STORAGE_UNAVAILABLE` 导致 `#app` 空白的问题。
- 保持 release manifest、document、asset 的 SHA-256 校验，不降级为跳过校验。
- 修复后重新构建并由 IntRuoyi 全量发布脚本发布到测试服。

## 非目标

- 不切换为 legacy aggregate API。
- 不吞掉 release 运行时异常。
- 不跳过 hash 校验、manifest 校验或 asset 校验。
- 不修改 IntRuoyi 业务数据。

## 前置任务检查

- 最近同仓任务：`20260525-product-detail-cached-license-holder`。
- 上一任务状态：`Completed`。
- 影响：上一任务已完成，本次只修 release runtime 在非安全 HTTP 上的 hash/storage 能力。

## BDD 场景

- BDD: HTTP 测试服缺少 WebCrypto 时仍渲染 Website -> Given 浏览器通过非 localhost HTTP 打开 Website 且 `crypto.subtle` 不可用, When release runtime 安装并校验当前 release, Then 页面渲染 kiosk 或 showroom 内容，而不是抛出 `SHOWROOM_RELEASE_STORAGE_UNAVAILABLE`。
- BDD: 无 WebCrypto 时仍执行 SHA-256 校验 -> Given manifest、document 和 asset 均需要 hash 校验, When WebCrypto 不可用, Then 使用同一 SHA-256 结果校验内容，不跳过完整性检查。
- BDD: 失败安装残留不得阻塞下一次完整安装 -> Given 浏览器本地存在上次失败留下的非 active `staging/failed` release, When 新 current release 需要完整安装并做配额预检, Then runtime 必须先清理不可运行的临时 release，再按完整 release 安装要求继续；若清理后仍不足，才返回 `SHOWROOM_RELEASE_QUOTA_EXCEEDED`。

## 里程碑

- [x] M1：建立任务记录并确认上一任务完成。
- [x] M2：补 RED 回归测试复现无 `crypto.subtle` 时页面空白和失败安装残留导致 quota 误判。
- [x] M3：最小实现环境无关 SHA-256、HTTP IP storage 支持，并在配额预检前清理非 active 临时 release。
- [x] M4：运行定向测试、E2E、构建，并更新测试服 Website 静态产物。
- [x] M5：记录证据、执行 closeout 预览，并提交 Website 任务变更。

## 预期验证

- `npx playwright test tests/showroom-app.spec.js --grep "without WebCrypto" --reporter=line`
- `npm test -- --run src/showroom-api.test.js`
- `npx playwright test tests/showroom-app.spec.js --reporter=line`
- `npm run build`
- 重新执行 `D:\ProjectPackage\Int\IntRuoyi\publish-int-ruoyi-to-test.bat default`
- 测试服 Playwright：`http://172.30.30.58:8083/` 与 `/showroom` 渲染成功。
- `python -X utf8 C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260525-http-release-runtime-storage/bug-regression-evidence.md`
- `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-http-release-runtime-storage --mode preview`

## 当前状态

- 状态：completed
- 已完成：
  - 已通过测试服 Playwright 复现页面空白。
  - 已确认异常为 `SHOWROOM_RELEASE_STORAGE_UNAVAILABLE: 当前运行环境不支持离线 release 安装。`
  - 已收到测试服/浏览器侧新错误 `SHOWROOM_RELEASE_QUOTA_EXCEEDED: local cache quota is insufficient for a full release install.`，初步定位为失败安装残留参与配额账本，可能阻塞下一次完整安装。
  - 已实现无 WebCrypto 时的 portable SHA-256 校验，未跳过 manifest/document/asset hash。
  - 已允许 HTTP IP 环境在没有 Cache API 时使用 IndexedDB 保存 release 资产，保持完整安装语义。
  - 已在 quota 预检前清理非 active 的 `staging/failed` release 残留，避免不可运行临时包阻塞下一次完整安装。
  - 已把 Website 新构建产物更新到测试服 `/opt/intruoyi/runtime/website/dist` 并重启 `intruoyi-website`。
- 阻塞与影响：
  - 暂无阻塞。

## 最终验证结果

- PASS: `npm test -- --run src/showroom-api.test.js -t "clears non-active failed install remnants"`
- PASS: `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js` -> 31 passed
- PASS: `npx playwright test tests/showroom-app.spec.js --reporter=line` -> 12 passed
- PASS: `npm run build`
- PASS: 测试服 `http://172.30.30.58:8083/showroom` 加载新产物 `assets/index-CZAP10DG.js`
- PASS: 测试服 Playwright `/showroom` 冷启动进入 `data-load-state="ready"`，无 `SHOWROOM_RELEASE_QUOTA_EXCEEDED`，无 `展厅数据加载失败`，release/assets 无 4xx/5xx。

## Cleanup Keep

- `doc/tasks/20260525-http-release-runtime-storage/bug-regression-evidence.md`
