# 企业荣誉 AWARD 发布布局前台渲染修复

## 任务目标
- 修复 Website 前台企业荣誉 `AWARD` 项发布后不跟随后台布局坐标变化的问题。
- 保持现有 release 契约不变：继续使用 `website-index` 中的 `layoutX/layoutY/layoutWidth/layoutHeight` 映射结果。

## 里程碑
1. 补充 AWARD 使用发布布局的 RED 回归测试。- 已完成
2. 修改 `medical-kiosk.js` 中 canvas 展柜渲染路径，使 AWARD 使用 `layout` 坐标。- 已完成
3. 运行相关 Vitest 与构建验证。- 已完成
4. 记录验证证据并提交本轮 Website 改动。- 进行中

## 预期验证
- 企业荣誉 AWARD 卡片在 canvas 模式下带 `data-product-layout="canvas-rect"` 和 `left/top/width/height` 样式。
- AWARD 详情、语音、奖项字段仍可点击进入并正常播放。
- 不引入 fallback，不改变后端 release API 或发布包结构。

## BDD 场景
- Given 正式服发布包中的企业荣誉 AWARD 带非默认 `layout` 坐标
- When Website 前台进入企业荣誉展柜
- Then AWARD 卡片应按 `layout.x/y/width/height` 渲染，而不是固定荣誉墙网格

## 设计约束检查
- 是否引入 fallback/降级/吞异常：否。
- 是否从根因和长期维护角度解决：是，修复 AWARD 前台渲染路径不消费发布坐标的根因。
- 是否存在临时补丁或绕过：否。

## 当前状态
- 状态：本地修复与验证已完成，准备提交并部署正式服 Website 静态包。
- 当前步骤：提交 Website 改动并部署正式服。