# Win7 正式展厅首屏数据加载失败

## 任务目标

修复 Win7 客户端访问正式服务器展厅 URL 时出现 `展厅数据加载失败 / Failed to fetch` 的问题，要求首屏数据在正式接口可用时先完成加载，资源下载失败必须暴露为同步状态而不是阻断首屏。

## 经验门禁

- PowerShell/Windows 命令：已按项目要求先读取 IntRuoyi `docs/powershell-memory.md`，本任务命令避免 `&&`，读取中文文件时显式 UTF-8。
- 正式环境：当前仅做 HTTP 只读探测；未获得用户明确授权前，不执行服务器写入、重启、发布或数据库修改。
- E2E/真实数据：正式服务器只读定位；若后续需要真实写入或发布验证，必须先补齐对应 preflight 记录。
- No fallback：本修复不引入 mock、静默降级或默认成功值；资源缓存失败会记录同步失败状态，首屏使用已验证的真实发布数据和网络资源地址。

## 设计约束检查

- 是否引入 fallback/降级/吞异常：否。资源缓存失败不再阻断首屏，但会记录同步失败状态；接口、manifest、文档缺失仍失败。
- 是否从根因和长期维护角度解决：是。根因是首屏激活被全量资源缓存串行阻塞，修复为数据发布验证与资源缓存解耦。
- 是否存在临时补丁或绕过：否。

## BDD 场景

- Given Win7 客户端打开正式展厅 URL，且当前发布的 manifest 与文档接口可用
- When 某个大资源或附件资源下载发生 `Failed to fetch`
- Then 展厅应先使用真实发布数据进入可浏览状态，并记录资源缓存失败状态，不能把原始 `Failed to fetch` 作为首屏数据加载失败展示

## 里程碑

- [x] 定位正式展厅 URL 的真实请求链路与失败阶段
- [x] 补充回归测试覆盖资源下载失败不阻断首屏
- [x] 最小化修改展厅运行时首屏激活逻辑
- [x] 运行 targeted tests 与构建验证
- [x] 更新任务记录并按验证结果提交

## 预期验证

- `npm test -- --run src/showroom-api.test.js` -> PASS, 53 tests passed
- `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/medical-kiosk.test.js` -> PASS, 134 tests passed
- `npm run build` -> PASS, generated `dist/assets/index-Dh4mxxEF.js`

## 当前状态

已完成：首屏安装流程已改为 manifest 与文档验证通过后激活真实发布数据，资源缓存转为后台执行；资源缓存失败会记录 `update-failed` 同步状态，不再把原始 `Failed to fetch` 作为首屏数据加载失败展示。
