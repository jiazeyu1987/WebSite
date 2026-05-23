# Execution Log: 20260523-showroom-home-product-access-check

BDD: 首页可正常访问 -> Given 本地 `Website` 前端与 `IntRuoyi` 后端都在运行 / When 用户打开首页入口 / Then 页面应成功加载且能展示展厅首页内容。

BDD: 产品页可通过真实路径访问 -> Given 首页已展示产品卡片 / When 用户点击一个产品进入产品详情页 / Then 页面应成功进入产品页并展示该产品详情内容。

INFO: Task created before runtime verification.
GREEN: `Invoke-WebRequest http://127.0.0.1:4173` -> PASS，前端入口返回 `200`。
GREEN: Playwright real path on `http://127.0.0.1:4173/` -> PASS，首页 `data-home-company-entry-card` 可见，标题为 `首页`。
GREEN: Playwright hall switch -> PASS，从首页切到 `心内介植入展厅` 后可见 `25` 张产品卡片。
GREEN: Playwright product detail path -> PASS，真实点击 `productId=6 / 穿刺针` 后进入 `data-product-detail-id="6"`，标题为 `穿刺针`，详情字段行数为 `6`。
INFO: Clickability finding -> 首页进入展厅后前 `5` 张产品卡片当前不能直接点击，首个可点击卡片从索引 `5 / productId=6` 开始；这说明“产品详情页路径存在”，但首页产品卡片点击层级仍有遮挡问题。
