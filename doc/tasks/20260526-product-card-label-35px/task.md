# 任务: 产品卡片标题条高度与字号调整

## 任务目标

将网站产品卡片底部蓝色标题条高度调整为 `35px`，标题字体调整为 `16px`，保持现有布局、数据、接口、交互和图片展示逻辑不变。

## 非目标

- 不调整产品卡片整体布局、圆角、图片裁剪策略或卡片尺寸。
- 不修改接口、发布数据加载、音频、语言、讲解、设置等业务逻辑。
- 不引入 mock 数据、fallback、兼容分支或静默降级。

## 影响范围

- `src/medical-kiosk.css`
- `src/medical-kiosk.test.js`

## 里程碑

1. 已完成: 建立任务文档并记录 BDD 场景。
2. 已完成: 更新测试期望并确认 RED 失败。
3. 已完成: 更新 CSS 并确认 GREEN 通过。
4. 已完成: 回归测试、浏览器验证、收尾预览并提交。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js -t "centered white label"`
- `npm test -- --run src/medical-kiosk.test.js`
- `npm test -- --run`
- `npm run build`
- 使用 in-app browser 打开 `http://127.0.0.1:4173/` 检查真实页面状态；如真实后端不可用，记录阻塞，不使用 mock 或 fallback。

## 当前状态

已完成，代码验证、浏览器真实页面检查和收尾预览均已通过，等待提交。
