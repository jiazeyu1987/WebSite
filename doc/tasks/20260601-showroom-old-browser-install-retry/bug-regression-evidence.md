# Bug Regression Evidence

## Bug Summary

新浏览器可正常安装目标 release `20260601T053334Z-be276b74dfa8-428f69663d1f`，但老浏览器仍停留在当前 release `20260601T030434Z-be276b74dfa8-428f69663d1f`，并显示 `SHOWROOM_RELEASE_INSTALL_FAILED`。

## Expected Behavior

老浏览器加载修复后的 runtime 后，应先清理历史失败状态留下的同 scope 孤儿资产，再基于清理后的真实本地存储状态重新计算目标 release 需要新增的字节数。若配额仍不足，应保留当前已验证 release，并暴露明确的 `SHOWROOM_RELEASE_QUOTA_EXCEEDED`，不得继续写入 Cache API 后再显示通用安装失败。

## Reproduction

回归测试模拟老浏览器状态：先安装当前 release，再向本地 storage 放入目标 release 的孤儿资产，并设置一个只有在“清理前错误估算”下才会通过的配额。修复前 runtime 会错误激活目标 release，说明配额预估发生在孤儿资产清理之前。

## Root Cause

上一轮修复已经会清理未引用资产，但 `installRelease` 仍在清理之前执行 `estimateInstallBytesToAdd`。老浏览器如果存在目标 release 的孤儿资产，预估会认为这些资产已存在；随后清理会删除这些孤儿资产，但 `requiredBytes` 没有重新计算。结果配额预检被低估的 `requiredBytes` 放行，真实下载写入时仍可能触达浏览器 Cache Storage 配额，并显示外层 `SHOWROOM_RELEASE_INSTALL_FAILED`。

## Regression Test

新增测试：`recomputes quota after pruning stale target assets from an old failed browser state`。

RED: `npm test -- --run src/showroom-api.test.js` -> FAIL, runtime 错误激活目标 release `20260601T053334Z-be276b74dfa8-428f69663d1f`，未保留当前 release。

## Verification

GREEN: `npm test -- --run src/showroom-api.test.js` -> PASS, 30 tests passed。

GREEN: `npm test -- --run` -> PASS, 10 files / 96 tests passed。

GREEN: `npm run build` -> PASS, Vite production build completed。

GREEN: local preview restart -> PASS, `http://127.0.0.1:4173/` returns HTTP 200 and serves new JS bundle `assets/index-DWHbVZ6F.js`.

## Risk And Regression Scope

风险集中在 release 安装前的配额预检。修复只改变预估顺序：先清理 transient/retained/orphan assets，再计算目标 release 缺失资产字节；每删除 retained release 后也重新计算。不会激活失败目标 release，不删除 active release，不引入 fallback。

## Follow-up

老浏览器需要重新加载页面以获取新的 hashed JS bundle。若仍显示旧错误，需确认页面引用的 JS 是否为 `assets/index-DWHbVZ6F.js` 或更新版本。

## Blockers

无。
