# 执行记录

BDD: 奖项从产品卡片中拆分为独立荣誉墙 -> Given 展厅画廊中同时存在产品和奖项；When 页面渲染奖项区域；Then 奖项应使用独立荣誉墙容器和样式，不再复用产品卡片蓝色标签底条。

BDD: 奖项卡片采用固定比例与居中留白 -> Given 奖项图片存在横版牌匾、竖版证书和异形奖杯；When 奖项卡片渲染；Then 卡片保持统一比例，图片使用 contain 居中显示，并保留稳定留白。

BDD: 奖项标题弱化为渐变信息层 -> Given 用户浏览奖项卡片；When 奖项卡片静止或 hover；Then 标题应通过轻量渐变信息层表达，不出现厚重实色底条切割图片。

BDD: 奖项按年份组织为荣誉墙分组 -> Given 展厅奖项带有年份或日期字段；When 页面渲染奖项区域；Then 奖项应优先按年份分组展示，空年份归入“未分类 / Uncategorized”。

RED: npm test -- src/medical-kiosk.test.js -> FAIL, 奖项仍复用产品卡片，页面不存在 data-awards-wall。

GREEN: npm test -- src/medical-kiosk.test.js -> PASS
