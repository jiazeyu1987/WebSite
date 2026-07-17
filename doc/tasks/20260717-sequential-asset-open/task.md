# 20260717 连续点击附件资源打开隔离

## Task Goal

修复产品详情中连续点击两个附件资源时，前一个资源未完成下载或 native 打开失败会污染后一个资源的问题。仅修改前端点击意图隔离，不修改后端、数据或 native shell。

## Milestones

- [x] 补充失败回归测试。
- [x] 实现最新点击资源隔离。
- [x] 运行目标测试、完整 `medical-kiosk` 测试、全量测试和构建。

## Expected Verification

- 第一个附件未下载完成时点击第二个附件，只打开第二个附件。
- 第一个附件后续 native 失败不会显示到当前界面。
- 同一附件重复点击、localPath 复用和缺失重试保持正常。

## Current Status

completed

## Verification

- RED：目标测试先失败，旧下载完成后仍发出旧资源打开命令。
- GREEN：目标附件测试通过，6 tests。
- GREEN：`npm test -- --run src/medical-kiosk.test.js` 通过，78 tests。
- GREEN：`npm test -- --run` 通过，11 files / 165 tests。
- GREEN：`npm run build` 通过，生成 `dist/assets/index-DknmGSK1.js`。
- GREEN：用户明确授权后，正式服展厅静态站已手动发布；`http://172.30.30.57:8083/` HTML 引用 `/assets/index-DknmGSK1.js`，后端健康检查返回 `{"status":"UP"}`。
