# 20260717 资源历史错误重试修复

## Task Goal

修复产品附件资源因长 infra 文件路径或历史 native 失败结果导致的 `OPEN_RELEASE_ASSET_DESCRIPTOR_INVALID` 持续报错。每次点击都必须使用当前资源 descriptor，且旧 requestId 的失败结果不得污染当前点击。

## Milestones

- [x] 补充长路径 descriptor 和同一资源历史失败回调回归测试。
- [x] 对齐 Win7 native 160 字符 token 规则。
- [x] 用点击轮次隔离同一资源旧 native 结果。
- [x] 运行目标测试、完整 `medical-kiosk` 测试、全量测试和构建。

## Expected Verification

- 长 `/admin-api/infra/file/.../get/...` 路径生成的 `contentHash` 不超过 160 字符。
- 同一资源第二次点击后，第一次 requestId 的失败结果不会显示到当前界面。
- 同一资源重复点击仍保持一次下载、多次打开。

## Current Status

completed

## Verification

- RED：目标回归先失败，长 contentHash 为 258；同一资源旧 requestId 失败结果仍显示。
- GREEN：目标回归 PASS，2 tests。
- GREEN：`npm test -- --run src/medical-kiosk.test.js` PASS，80 tests。
- GREEN：`npm test -- --run` PASS，167 tests。
- GREEN：`npm run build` PASS，生成 `dist/assets/index-D5ru-Sl2.js`。
