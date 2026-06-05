# 执行日志：展厅 Website 产品详情附件展示

- BDD: release document 映射附件 -> Given product-detail document 包含附件数组 / When Website 安装并映射 release / Then 产品详情状态应包含附件的 assetId、contentHash、文件名、类型和大小。
- BDD: 产品详情渲染附件 -> Given 产品存在图片、视频、文本附件 / When 用户进入产品详情 / Then 附件资料区按类型分组展示可点击条目。
- BDD: Win7 壳点击附件发送打开命令 -> Given Website 运行在 Win7 原生壳 UA 中 / When 用户点击附件 / Then 页面发送 `win7_native_command` 结构化命令。
- BDD: 普通浏览器点击附件显示错误 -> Given Website 不在 Win7 原生壳环境 / When 用户点击附件 / Then 页面显示明确错误且不下载附件。

## TDD 记录

- RED: `npm test -- --run src/medical-kiosk.test.js` -> FAIL，预期原因：Win7 壳隐藏退出手势会截获首页标题栏的展厅切换按钮，导致 Win7 附件打开路径无法进入产品详情。
- GREEN: `npm test -- --run src/medical-kiosk.test.js` -> PASS，55 tests passed。
- REGRESSION: `npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js` -> PASS，91 tests passed。
- REGRESSION: `npm run build` -> PASS。
