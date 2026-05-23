# Execution Log: 隐藏展厅页版本检查提示并保留自动更新

## BDD

BDD: 展厅首页后台检查版本时不占用页面展示区域 -> Given 已存在可运行的 active release 且页面已经进入可浏览状态 / When 运行时在后台检查新版本、下载或确认当前版本 / Then 页面不显示运行中版本检查提示，用户仍可继续浏览内容

BDD: 展厅自动更新失败时继续暴露异常 -> Given 已存在可运行的 active release / When 后台更新 release 失败 / Then 页面仍展示明确错误状态，且不隐藏失败信息

## TDD Evidence

RED: `npx vitest run src/showroom-app.test.js src/medical-kiosk.test.js` -> FAIL, 新增断言按预期暴露问题：`showroom-app` 与 `medical-kiosk` 仍展示信息型自动更新提示；`medical-kiosk` 在 ready 态后未渲染 `update-failed`。同次运行额外暴露一个既有无关失败：`defaults the narration panel to the first product when switching halls`

GREEN: `npx vitest run src/showroom-app.test.js src/medical-kiosk.test.js --testNamePattern 'shows release runtime status updates while keeping the verified active release visible|keeps automatic release checks hidden while the page stays browsable|keeps automatic release checks hidden while the kiosk stays browsable|shows explicit update failures after the kiosk has already entered the ready state'` -> PASS

GREEN: `npm run build` -> PASS

GREEN: `node_repl Playwright smoke against http://127.0.0.1:4175/` -> PASS，真实后端冷启动进入可浏览态，刷新后仍可进入可浏览态，前后两次 `data-runtime-status` 均未出现

## Notes

- 本次按“无 fallback、失败显式暴露”约束，仅隐藏信息型自动更新提示，不吞掉错误状态。
- `medical-kiosk` 额外修复了 ready 态局部刷新未同步运行时状态区域的问题，避免错误提示被旧 DOM 卡住。
