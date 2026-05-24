# 任务：排查展厅 release 更新失败

## 任务目标

- 排查 `Website` 提示更新失败且当前仍运行 release `20260524T163700Z-e03a7b68bf1a` 的原因。
- 确认失败发生在前端安装、校验、激活、缓存清理，还是后端 release 数据/资源合同。
- 在不引入 fallback、不隐藏错误、不污染 IntRuoyi 数据的前提下修复可归属到 `Website` 的缺陷。

## 前序任务检查

- 最近任务目录：`doc/tasks/20260524-showroom-release-runtime-auto-refresh/`
- 前序任务状态：`Completed`
- 结论：前序任务已完成，不阻塞本次故障排查。

## 范围

- `D:\ProjectPackage\Website\src\showroom-release-runtime.js`
- `D:\ProjectPackage\Website\src\showroom-api.test.js`
- 相关 Playwright/真实页面验证命令
- `D:\ProjectPackage\Website\doc\tasks\20260525-showroom-release-update-failure\**`

## 非范围

- 不写入或改写 `IntRuoyi` live 数据。
- 不新增测试专用前端控件或绕过真实用户路径。
- 不用 mock 成功、静默跳过、降级或 fallback 掩盖 release 失败。

## BDD 场景

- `BDD: 新 release 可安装时自动切换 -> Given 页面当前运行旧 release / When 后端 current release 指向新的完整 release / Then Website 必须安装、校验并激活新 release`
- `BDD: 新 release 合同缺失时失败可诊断 -> Given 页面当前运行旧 release / When 新 release 的 manifest、文档或资产合同缺失或校验失败 / Then Website 必须保持旧 active release，并暴露具体失败原因`
- `BDD: 周期更新失败后仍继续探测 -> Given 一次周期同步失败且旧 release 仍可用 / When 下一次周期探测开始 / Then runtime 必须继续请求 current release，不能永久停在旧 release`

## 里程碑

1. 复现或抓取更新失败证据，记录 current release、active release、失败原因和请求状态。
2. 定位 release runtime、缓存或后端合同中导致旧 release 未切换的根因。
3. 先补 RED，锁定本次缺陷的可观察行为。
4. 最小实现修复，保持 fail-fast 和无 fallback 语义。
5. 运行定向测试、回归测试和真实页面验证。
6. 更新任务文档、执行日志和 bug 回归证据，预览 closeout，并按仓库策略提交本任务改动。

## 预期验证

- `npm test -- --run -t "createShowroomReleaseRuntime"`
- `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/medical-kiosk.test.js`
- Playwright 真实用户路径验证 `Website` 打开后对 `/showroom/release/current` 的更新处理。
- `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260525-showroom-release-update-failure/bug-regression-evidence.md`

## Current Status

Completed

- 已收到故障现象：页面提示更新失败，当前仍运行 release `20260524T163700Z-e03a7b68bf1a`。
- 已确认后端 current release 为 `20260524T163916Z-e03a7b68bf1a`。
- 已确认新旧 release 的 506 个资产全部复用，新增资产字节为 `0`。
- 已修复 Website runtime 对共享资产重复计算配额的问题。
- 已新增回归测试覆盖“旧 active 资产已缓存、新 release 只新增文档占用”的更新路径。

## 最终验证

- `npm test -- --run -t "installs a new release with shared cached assets"` -> PASS
- `npm test -- --run -t "createShowroomReleaseRuntime"` -> PASS
- `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/medical-kiosk.test.js` -> PASS
- `node --input-type=module` live runtime integration -> PASS，真实后端旧 release manifest/documents + 已缓存资产状态可激活 current release `20260524T163916Z-e03a7b68bf1a`
- `npm run build` -> PASS
- `npm test -- --run` -> PASS，6 个 test files、53 条测试全部通过

## 外部阻塞

- Playwright 冷浏览器重建旧 release 安装现场时，后端资产 `product-10-audio-en@b94eb01b482987ef960ec881ec49fd90d9cc7f211410d8a89f6c6b27e35c3412` 返回 `410 Gone`。
- 影响：新设备/新浏览器的冷安装仍可能失败；已有旧 active release 缓存的设备可通过本次 Website 修复更新到新 release。

## Cleanup Keep

- `doc/tasks/20260525-showroom-release-update-failure/bug-regression-evidence.md`
