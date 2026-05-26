# 20260526 Website Button Inventory

## 任务目标

盘点 Website 当前前端里的全部按钮与按钮式入口，整理每个按钮的中文/英文文案、位置、作用、状态变化和设计备注；本任务只做分析整理，不修改生产代码。

## 前置任务检查

- 最近任务目录：`doc/tasks/20260526-playback-pill-button-style/`
- 最近任务状态：completed
- 结论：前置任务已完成，不阻塞本次按钮盘点。

## 受保护边界

- 不修改 `src/` 生产代码。
- 不修改 API、请求参数、响应 schema、数据源或发布运行时。
- 不使用 mock 数据冒充真实页面状态。

## 里程碑

- [x] M1：创建任务记录，确认前置任务完成。
- [x] M2：扫描源码中的按钮、按钮式卡片与共享按钮组件。
- [x] M3：按页面/区域整理按钮描述、状态与设计问题。
- [x] M4：记录验证证据、closeout 预览并完成提交。

## 按钮清单

### 根路径 `/` medical kiosk

| 区域 | 控件 | 当前显示/标签 | 状态 | 作用 | 备注 |
| --- | --- | --- | --- | --- | --- |
| 错误页 | 重新加载 | 中文 `重新加载`，英文 `Reload` | 错误态出现 | 重新拉取展厅数据 | 有可见文字，无额外 `aria-label`。 |
| 顶部展厅切换 | 上一个展厅 | `aria-label`: `切换到上一个展厅` / `Switch to previous hall` | 常驻 | 切换到前一个展厅/首页 | 图标按钮，无可见文字。 |
| 顶部展厅切换 | 下一个展厅 | `aria-label`: `切换到下一个展厅` / `Switch to next hall` | 常驻 | 切换到后一个展厅 | 图标按钮，无可见文字。 |
| 首页主图 | 打开公司详情 | `aria-label`: `打开公司详情` / `Open company detail` | 首页 | 进入公司详情页 | 图片式按钮，无可见按钮文字。 |
| 产品网格 | 产品卡片 | `aria-label`: 产品名 | 展厅产品列表 | 进入产品详情 | 当前是可点击 `article`，不是原生 button，后续统一按钮体系时要单独处理。 |
| 讲解栏 | 语言切换 | 中文当前态显示 `中`，英文当前态显示 `ENG`；`aria-label/title`: `语言切换` / `Language toggle` | 单按钮双态 | 在中文/英文之间切换 | 当前不是“中文、英文两个按钮”，而是一个显示当前语言的切换按钮。 |
| 讲解栏 | 静音 | `aria-label/title`: `静音` / `Mute audio`，`data-audio-state=unmuted` | 有音频且未静音 | 点击后静音 | 文案表达是“要执行的动作”。 |
| 讲解栏 | 开声 | `aria-label/title`: `开声` / `Unmute audio`，`data-audio-state=muted` | 有音频且已静音 | 点击后恢复声音 | `开声` 可考虑改成更标准的 `开启声音`。 |
| 讲解栏 | 展开讲解 | 中文 `展开讲解`，英文 `Expand narration`，`aria-expanded=false` | 移动端折叠态 | 展开讲解正文 | 桌面默认隐藏，移动窄屏显示。 |
| 讲解栏 | 收起讲解 | 中文 `收起讲解`，英文 `Collapse narration`，`aria-expanded=true` | 移动端展开态 | 收起讲解正文 | 桌面默认隐藏，移动窄屏显示。 |
| 讲解栏/公司详情播放区 | 播放讲解 | `aria-label/title`: `播放讲解` / `Play narration` | idle/paused | 播放当前讲解音频 | 共享 `runtime-playback-button`，视觉为空文本图标按钮。 |
| 讲解栏/公司详情播放区 | 暂停讲解 | `aria-label/title`: `暂停讲解` / `Pause narration` | playing | 暂停当前讲解音频 | `voiceStopLabel/Stop narration` 常量存在，但当前按钮使用暂停，不使用停止。 |
| 公司详情页 | 返回首页 | 中文 `返回首页`，英文 `Back to home` | 公司详情页 | 返回首页/公司主图 | 文本按钮。 |
| 公司详情页 | 详情设置 | `aria-label/title`: `详情设置` / `Detail settings`，`aria-expanded=true/false` | 公司详情页 | 展开/收起公司详情设置面板 | 齿轮图标按钮。 |
| 产品详情页 | 返回展厅 | 中文 `返回展厅`，英文 `Back to hall` | 产品详情页 | 返回当前展厅产品列表 | 文本按钮。 |

### 公司详情设置面板控件

这些是表单控件，不是按钮，但属于“设置”入口后的交互项：

| 控件 | 中文标签 | 英文标签 | 类型 | 作用 |
| --- | --- | --- | --- | --- |
| `titleFontSize` | 标题文字大小 | Title text size | range | 调整公司详情标题字号 |
| `cardTitleFontSize` | 卡片标题文字大小 | Card title text size | range | 调整详情卡片标题字号 |
| `detailTextFontSize` | 详情文字大小 | Detail text size | range | 调整详情正文字号 |
| `imageTextFontSize` | 图片文字大小 | Image text size | range | 调整顶部展厅标题字号 |
| `voiceTextFontSize` | 讲解栏文字大小 | Narration text size | range | 调整讲解正文字号 |
| `cardLabelTextColor` | 产品文字颜色 | Product text color | color | 调整产品卡片标题颜色 |
| `audioVolume` | 语音音量 | Narration volume | range | 调整音频音量 |

### `/showroom` 公司展示入口

| 区域 | 控件 | 当前显示/标签 | 状态 | 作用 | 备注 |
| --- | --- | --- | --- | --- | --- |
| 错误页 | 重新加载 | 中文 `重新加载`，英文 `Retry load` | 错误态出现 | 重新加载公司展厅数据 | 与 kiosk 的英文 `Reload` 不一致。 |
| 顶部语言组 | 中文 | `中文`，`aria-pressed=true/false` | 双按钮之一 | 切换到中文 | `/showroom` 是双按钮分段控件。 |
| 顶部语言组 | English | `English`，`aria-pressed=true/false` | 双按钮之一 | 切换到英文 | 与 kiosk 的单按钮 `中/ENG` 不一致。 |
| 首页公司卡片 | 进入公司详情 | 中文副文案 `点击进入公司详情`，英文 `View company profile` | landing | 打开公司详情 | 图片卡片式按钮。 |
| 公司详情页 | 返回首页 | 中文 `返回首页`，英文 `Back to home` | detail | 回到 landing | 桌面详情页按钮。 |
| 移动底部栏 | 返回首页 | 中文 `返回首页`，英文 `Back to home` | 移动 detail | 回到 landing | 移动端重复入口。 |
| 公司详情页/移动底栏 | 播放讲解 | `播放讲解` / `Play narration` | idle/paused | 播放公司讲解音频 | 共享播放按钮，文本仅作 `aria-label/title`。 |
| 公司详情页/移动底栏 | 暂停讲解 | `暂停讲解` / `Pause narration` | playing | 暂停公司讲解音频 | 与 kiosk 播放按钮同一组件。 |

## 设计问题观察

- 语言按钮体系不统一：kiosk 是单个 `中/ENG` 当前态按钮，`/showroom` 是 `中文 + English` 双按钮。
- 音量文案不够统一：中文静音恢复态叫 `开声`，用户口径更接近 `开启声音`。
- 播放按钮和语言/音量按钮视觉风格已经分离：播放是蓝色胶囊，语言/音量是蓝色圆形描边；展开/收起仍是文字胶囊。
- 产品卡片有点击行为但不是原生 button；若后续要统一“所有按钮”，需要决定它是卡片入口还是按钮组件。
- 展开/收起讲解只在移动端显性出现，桌面默认隐藏；做视觉统一时不要误以为它不存在。
- `voiceStopLabel/Stop narration` 常量存在但当前没有对应按钮使用，实际播放态按钮是 `暂停讲解/Pause narration`。
- 错误态重试按钮在 kiosk 和 `/showroom` 英文文案不同：`Reload` vs `Retry load`。
- 多个图标按钮依赖 `aria-label/title`，视觉上没有稳定文本说明；这会让风格统一时更依赖图标语义清晰度。

## 预期验证

- 使用 `rg` 扫描 `src/` 与 `tests/` 中的按钮相关标记。
- 可选探测当前本地入口 `http://127.0.0.1:4173/`；若真实后端前置缺失，记录 blocker，不切换 mock。
- 最终输出按钮清单与建议分组。

## 当前状态

- 状态：completed
- 已完成：
  - 已确认前置任务完成。
  - 已建立本次按钮盘点任务记录。
  - 已扫描 `medical-kiosk`、`showroom-app` 和共享播放按钮组件。
  - 已整理按钮清单、设置控件清单和设计问题。
  - 已完成 closeout 预览，delete `<none>`、blocked `<none>`、warnings `<none>`。
- 阻塞与影响：
  - 当前本地真实入口 `http://127.0.0.1:4173/` 与 `/showroom` 均显示 `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: request failed with 500.`，只能看到错误态 `重新加载` 按钮；完整按钮清单以源码和测试覆盖为准。

## 最终验证结果

- 源码扫描：PASS
- 当前页面探测：PASS，但真实入口处于 release/current 500 错误态，仅可见 `重新加载`。
- closeout 预览：ready，无清理项。
