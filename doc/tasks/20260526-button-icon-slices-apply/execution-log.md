# 执行记录: 切片透明按钮图标并替换系统按钮

## BDD 场景

BDD: 雪碧图切片生成透明单 icon -> Given `public/button-control-icons-sprite.png` 是 6x4 网格且每格 128x128, When 生成单 icon 资产, Then 每个对应按钮都有一个 `128x128` 透明 PNG，左上角透明且蓝色图形保留。

BDD: kiosk 按钮使用单 icon 替换视觉 -> Given 用户进入 kiosk 首页、公司详情或产品详情, When 语言、声音、讲解、设置、返回、展厅切换、首页主图入口和产品卡片按钮渲染, Then 按钮视觉来自对应单 PNG icon，aria-label/title 和点击行为保持不变。

BDD: `/showroom` 按钮使用单 icon 替换视觉 -> Given 用户进入 `/showroom`, When 语言分段、公司详情入口、返回、播放/暂停和错误重试按钮渲染, Then 按钮视觉来自对应单 PNG icon，分段状态、详情进入、返回、播放和重试行为保持不变。

BDD: icon 等比例缩放 -> Given 不同按钮容器尺寸不同, When 单 icon 被放入按钮, Then CSS 使用固定方形 icon 盒与 `object-fit: contain`，图片不拉伸、不裁切。

BDD: voice header 控件尺寸一致 -> Given 讲解面板顶部同时显示中/ENG、声音控制和展开/收起讲解按钮, When 用户查看这组三个控件, Then 三个按钮及内部 PNG icon 使用相同方形尺寸，视觉大小一致。

BDD: 移动端 voice header 控件尺寸一致 -> Given 窄屏移动端触发 voice header 媒体查询, When 中/ENG、声音控制和展开/收起讲解按钮并排渲染, Then 语言、声音按钮不会被媒体查询缩小，三者仍使用相同 `54px` 方形尺寸。

## RED

RED: `npm test -- --run src/button-control-icons.test.js` -> FAIL, expected reason: `src/button-control-icons.js` 尚不存在，Vite import analysis 输出 `Failed to resolve import "./button-control-icons.js"`。

RED: `npm test -- --run src/button-control-icons.test.js -t "same visible size"` -> FAIL, expected reason: voice header 语言/声音/展开控件仍为 `46px`，新验收要求统一为 `54px`。

RED: `npm test -- --run src/button-control-icons.test.js -t "same visible size"` -> FAIL, expected reason: 移动端媒体查询仍将 `.kiosk-icon-button` 覆盖为 `40px`，并将 `.kiosk-icon-button__icon` 覆盖为 `24px`。

## GREEN

GREEN: `npm test -- --run src/button-control-icons.test.js` -> PASS, 7 tests passed。验证 22 个单 icon 路径、透明 `128x128` PNG 切片、`object-fit: contain` 等比缩放规则、kiosk/showroom/shared playback icon markup。

GREEN: `npm test -- --run src/button-control-icons.test.js -t "same visible size"` -> PASS, 1 focused test passed。验证 kiosk 中/ENG、声音控制和展开/收起讲解按钮及内部 PNG icon 均为 `54px` 方形并保持 `object-fit: contain`。

GREEN: `npm test -- --run src/button-control-icons.test.js -t "same visible size"` -> PASS, 1 focused test passed。验证移动端不再存在 `40px` / `24px` 覆盖，语言、声音和展开/收起讲解按钮仍统一为 `54px`。

## REGRESSION

GREEN: `npm test -- --run src/medical-kiosk.test.js src/showroom-app.test.js src/runtime-playback-button.test.js` -> PASS, 47 tests passed。

GREEN: `npm test -- --run` -> PASS, 8 test files / 77 tests passed。

GREEN: `npm run build` -> PASS, Vite production build completed.

GREEN: `python C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260526-button-icon-slices-apply/frontend-feature-evidence.md` -> PASS, frontend feature evidence is valid。

GREEN: `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260526-button-icon-slices-apply/bug-regression-evidence.md` -> PASS, bug regression evidence is valid。

GREEN: `python C:\Users\BJB110\.codex\skills\image-processing-delivery\scripts\validate_image_processing.py --evidence doc/tasks/20260526-button-icon-slices-apply/image-processing-evidence.md` -> PASS, image processing evidence is valid。

## 浏览器验证

BLOCKED: Playwright 打开 `http://127.0.0.1:4174/` preview -> FAIL, ready selector 超时；页面进入 `data-load-state="error"`，错误为 `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: request failed with 500.`。

BLOCKED: Playwright 打开已存在的 `http://127.0.0.1:4173/` -> FAIL, 同样进入 `data-load-state="error"`，错误为 `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: request failed with 500.`。

BLOCKED: Playwright 打开真实代理 dev 服务 `http://127.0.0.1:4175/` -> FAIL, 同样进入 `data-load-state="error"`，错误为 `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: request failed with 500.`。

PASS: 错误态按钮验证通过，kiosk 和 `/showroom` 的 `data-retry-load` 渲染 `data-button-control-icon="retry-cn"`，保留 `重新加载` 文本与 aria/title。

## 收尾

PASS: `python C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260526-button-icon-slices-apply --mode preview` -> ready, keep `task.md` / `execution-log.md` / `frontend-feature-evidence.md` / `image-processing-evidence.md` / `bug-regression-evidence.md`, delete `<none>`, blocked `<none>`, warnings `<none>`。

BLOCKED: 当前因真实 ready 路径前置条件缺失而阻塞，未执行 cleanup apply，未提交。
