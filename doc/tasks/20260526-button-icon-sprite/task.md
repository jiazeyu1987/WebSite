# 任务: 按钮 128x128 图标整图生成

## 任务目标

生成一张可直接切片使用的白底 PNG 雪碧图，风格对齐上传示例：蓝色圆形描边、居中蓝色线性图标或短文字、无阴影、无渐变。

## 输出文件

- `public/button-control-icons-sprite.png`
- 尺寸: `768x512`
- 网格: `6列 x 4行`
- 单元格: `128x128`

## 视觉与映射约束

- 背景使用纯白底。
- 相同视觉按钮去重复，仅生成一套共享资产。
- 单按钮双态分别生成两个 icon。
- 公司详情入口使用短字 `详情` / `Profile`，对应完整文案 `点击进入公司详情` / `View company profile`。
- 不使用 AI 直接渲染文字，不引入随机品牌、标志、水印或 fallback。

## 图标清单

| 序号 | 单元格 | 资产 ID | 可见内容 | 业务映射 |
| --- | --- | --- | --- | --- |
| 1 | row 1 col 1 | `kiosk-language-cn` | `中` | kiosk 语言切换中文态 |
| 2 | row 1 col 2 | `kiosk-language-eng` | `ENG` | kiosk 语言切换英文态 |
| 3 | row 1 col 3 | `audio-muted` | 静音图标 | 静音 |
| 4 | row 1 col 4 | `audio-on` | 开声图标 | 开启声音 |
| 5 | row 1 col 5 | `narration-panel-expand` | 面板向下图标 | 展开讲解 |
| 6 | row 1 col 6 | `narration-panel-collapse` | 面板向上图标 | 收起讲解 |
| 7 | row 2 col 1 | `narration-play` | 播放图标 | 播放讲解 |
| 8 | row 2 col 2 | `narration-pause` | 暂停图标 | 暂停讲解 |
| 9 | row 2 col 3 | `detail-settings` | 齿轮图标 | 详情设置 |
| 10 | row 2 col 4 | `back-home` | 首页图标 | 返回首页 |
| 11 | row 2 col 5 | `back-showroom` | 返回图标 | 返回展厅 |
| 12 | row 2 col 6 | `reload` | 重载图标 | 重新加载 / Retry load |
| 13 | row 3 col 1 | `previous-showroom` | 左箭头 | 上一个展厅 |
| 14 | row 3 col 2 | `next-showroom` | 右箭头 | 下一个展厅 |
| 15 | row 3 col 3 | `home-hero-entry` | 图片入口图标 | 首页主图入口 |
| 16 | row 3 col 4 | `product-card` | 产品卡片图标 | 产品卡片 |
| 17 | row 3 col 5 | `showroom-segment-cn` | `中文` | `/showroom` 中文分段按钮 |
| 18 | row 3 col 6 | `showroom-segment-en` | `English` | `/showroom` English 分段按钮 |
| 19 | row 4 col 1 | `company-profile-cn` | `详情` | 点击进入公司详情 |
| 20 | row 4 col 2 | `company-profile-en` | `Profile` | View company profile |
| 21 | row 4 col 3 | `retry-cn` | `重试` | 重新加载错误态 |
| 22 | row 4 col 4 | `retry-en` | `Retry` | Retry load 错误态 |

## 里程碑

1. 已完成: 创建任务文档并记录 BDD 场景。
2. 已完成: 执行 RED，确认目标 PNG 尚不存在时校验失败。
3. 已完成: 生成确定性 PNG 雪碧图。
4. 已完成: 执行 GREEN 与视觉校验。
5. 已完成: 收尾清理预览并提交本任务改动。

## 预期验证

- PNG 存在于 `public/button-control-icons-sprite.png`。
- PNG 文件头尺寸为 `768x512`。
- 22 个图标均落在 `128x128` 单元格内，坐标为 `128` 的整数倍。
- 白底、蓝色圆形描边、居中内容清晰，无裁切、无水印、无随机标识。

## 当前状态

Status: completed

已完成。

## Current Status

completed

## 最终验证结果

- RED: 目标 PNG 缺失时校验失败，输出 `FAIL: missing public/button-control-icons-sprite.png`。
- GREEN: 生成后校验通过，输出 `PASS public\button-control-icons-sprite.png 768x512, icons=22, bluePixels=27566, whitePixels=348798`。
- 视觉校验: `view_image` 预览通过，白底、蓝色圆形描边、居中图标/短文字清晰，无裁切、无水印、无随机标识。
- 收尾清理: `task-closeout-cleanup` preview/apply 均通过，无删除项、无阻塞、无警告。
