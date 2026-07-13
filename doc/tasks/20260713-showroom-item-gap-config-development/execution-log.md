# Execution Log

BDD: 默认展柜产品间距 -> Given Win7 客户端打开公司详情页且后端没有配置间距, When 展柜产品列表渲染, Then 使用默认横向间距和纵向间距并保持现有排布规则。

BDD: 保存并恢复展柜产品间距 -> Given 用户从公司详情页右上角现有配置入口修改横向和纵向 item 间距, When 后端保存成功并再次打开客户端, Then 展柜产品按保存后的横向 / 纵向间距渲染。

BDD: 后端保存失败时本地生效 -> Given 用户修改横向和纵向 item 间距但后端未连接或保存失败, When 用户确认配置, Then 当前前端立即按新间距渲染且不向用户报错。

BDD: 配置入口一致性 -> Given 用户进入 Win7 客户端公司详情页, When 打开已有配置入口, Then 新增横向间距和纵向间距与其他前端配置项在同一入口内配置。

RED: npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js -> FAIL, 新增间距配置项和运行端配置 API 未实现前测试不满足需求。

GREEN: npm test -- --run src/showroom-api.test.js src/medical-kiosk.test.js src/runtime-client-state.test.js -> PASS, 3 files / 129 tests.

GREEN: npm run build -> PASS, Vite production build completed.

RED: npx playwright test tests/kiosk-gallery.spec.js -g "company detail settings sliders update" -> FAIL, release fixture product payload lacked layoutX/layoutY/layoutWidth/layoutHeight required by current release runtime.

GREEN: npx playwright test tests/kiosk-gallery.spec.js -g "company detail settings sliders update" -> PASS, company detail settings entry, horizontal / vertical product gap rendering, and reload persistence verified in browser.

BDD: 本机后端不可用时前端间距仍生效 -> Given runtime client settings backend returns 503 locally, When user sets product item horizontal and vertical gaps in the existing settings panel, Then gallery card spacing updates locally, no user-visible runtime settings error is shown, and reload restores local values.

GREEN: npx playwright test tests/kiosk-gallery.spec.js -g "company detail (settings sliders update|product gaps stay local)" -> PASS, 2 tests.
