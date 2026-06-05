# Win7 产品详情自动返回缺陷证据

## Bug Summary

Win7 桌面端 APP 中，用户进入产品详情页后有概率自动回到产品卡片页，视觉表现类似用户点击了详情页返回按钮。

## Expected Behavior

用户进入产品详情页后，后台 release runtime 轮询或重复激活当前配置时，页面应继续停留在同一产品详情页。只有用户显式点击返回按钮、切换展厅或刷新应用入口时，才应回到产品卡片页。

## Reproduction

回归测试模拟路径：

1. 启动 kiosk 应用并由 `releaseRuntime.start()` 推送初始配置。
2. 点击展厅切换按钮进入心内介展厅。
3. 点击产品卡片进入产品 `101` 详情页。
4. 模拟后台 release runtime 再次调用 `onActiveConfig()` 推送同一配置。

复现命令：

`npm test -- --run src/medical-kiosk.test.js -t "keeps the active product detail open when release runtime refreshes the active config"`

## Root Cause

`src/medical-kiosk.js` 的 `activateLoadedConfig()` 在每次收到配置时都会重新读取 `medical-kiosk-last-opened-hall`，再把 `state.screen` 无条件设置为 `home` 或 `gallery`。release runtime 的后台轮询在当前 release 未变化时也会再次触发 `onActiveConfig()`，因此运行中的详情页状态被覆盖为展厅卡片页。

## Regression Test

新增 `src/medical-kiosk.test.js` 用例：

`keeps the active product detail open when release runtime refreshes the active config`

该用例断言后台重复激活配置后，`[data-product-detail-id]` 仍为 `101`，并且产品卡片列表未重新显示。

## RED

RED: `npm test -- --run src/medical-kiosk.test.js -t "keeps the active product detail open when release runtime refreshes the active config"` -> FAIL, expected reason: refreshed active config removed `[data-product-detail-id]`; assertion expected product id `101` but received `undefined`.

`npm test -- --run src/medical-kiosk.test.js -t "keeps the active product detail open when release runtime refreshes the active config"` -> FAIL。

失败原因：后台再次 `onActiveConfig()` 后，`[data-product-detail-id]` 消失；断言 expected `101` but received `undefined`。

## GREEN

GREEN: `npm test -- --run src/medical-kiosk.test.js -t "keeps the active product detail open when release runtime refreshes the active config"` -> PASS.

`npm test -- --run src/medical-kiosk.test.js -t "keeps the active product detail open when release runtime refreshes the active config"` -> PASS。

## Verification

- `npm test -- --run src/medical-kiosk.test.js` -> PASS。
- `npm test -- --run` -> PASS。
- `npm run build` -> PASS。

## Risk

变更限定在 kiosk 配置激活状态机。运行中刷新配置时会保留仍有效的产品或公司详情状态；若当前展厅或当前产品在新配置中不存在，会显式报错，避免静默退回卡片页掩盖数据不一致。

## Blockers and Follow-up

无阻塞。未新增 fallback、mock 成功或兼容分支。
