# 任务: 产品卡片标题条背景改为不透明

## 任务目标

将网站产品卡片底部标题条背景从 70% 透明蓝色改回不透明蓝色，消除图片透出造成的前浅后深双层视觉。保持标题字体 `12px`、标题条高度 `35px`、布局、接口、数据和交互逻辑不变。

## 非目标

- 不调整产品卡片整体布局、尺寸、圆角、图片裁剪策略或标题条高度。
- 不修改发布数据加载、接口、音频、语言、讲解、设置或详情跳转逻辑。
- 不处理当前未提交的按钮图标切片任务。
- 不引入 mock 数据、fallback、兼容分支或静默降级。

## 影响范围

- `src/medical-kiosk.css`
- `src/medical-kiosk.test.js`

## 里程碑

1. 已完成: 建立任务文档并记录 BDD 场景。
2. 已完成: 更新测试期望并确认 RED 失败。
3. 已完成: 修改 CSS 并确认 GREEN 通过。
4. 已完成: 回归测试、浏览器验证、收尾预览并提交。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js -t "centered white label"`
- `npm test -- --run src/medical-kiosk.test.js`
- `npm test -- --run`
- `npm run build`
- 使用 in-app browser 打开 `http://127.0.0.1:4173/`，通过真实 UI 切到产品展柜，检查产品卡片标题条 computed style。

## 当前状态

已完成，代码验证、浏览器真实页面检查和收尾预览均已通过，等待提交。

## 提交隔离说明

当前工作区存在未提交的 `20260526-button-icon-slices-apply` 相关改动；本任务只暂存和提交不透明标题条相关行与本任务文档。
