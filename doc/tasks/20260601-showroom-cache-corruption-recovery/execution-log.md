# Execution Log

BDD: 旧浏览器本地缓存损坏后应显式恢复 -> Given 浏览器本地保存了 active release 指针和文档记录，但 CacheStorage 或 IndexedDB 中缺少该 release 的图片资产, When 用户再次打开展厅, Then Website 应识别本地缓存损坏、清理损坏的本地 release 状态、从服务器重新安装当前 release，并在安装完成后显示真实公司和产品图片；如果服务器安装失败，应显示明确错误而不是静默使用损坏缓存。

SETUP: 上一个 Website 任务文档 `doc/tasks/20260601-prod-website-image-missing/task.md` 已标记 Completed。

RED: `npm test -- --run src/showroom-api.test.js -t "repairs an active release when a cached image asset is missing locally"` -> FAIL, expected status `cache-corrupted` and a re-download of missing `company-home-image`, but runtime only emitted `checking -> ready` and reused the incomplete local release state.

ROOT CAUSE: `loadBootRelease` trusted `active-release-id` before validating that all locally referenced release documents and assets still existed. If browser CacheStorage/IndexedDB lost an asset after a prior install, runtime could proceed as if the release was healthy instead of clearing the damaged active state and reinstalling.

FIX: Added active release completeness validation for release record, manifest, documents, and assets. On `SHOWROOM_RELEASE_BROKEN`, runtime emits `cache-corrupted`, clears the broken active release pointer and documents, clears prior sync failure state, and installs the current server release through the existing verified install path.

GREEN: `npm test -- --run src/showroom-api.test.js -t "repairs an active release when a cached image asset is missing locally"` -> PASS.

GREEN: `npm test -- --run src/showroom-api.test.js` -> PASS, 28 tests passed.

REGRESSION: `npm test -- --run` -> FAIL, missing local Playwright browser binary `chromium_headless_shell-1223`; this was an environment prerequisite, not a source regression.

SETUP: `npx playwright install chromium` -> PASS, installed the project-required Playwright Chromium `1223` browser binary locally.

GREEN: `npm test -- --run` -> PASS, 10 files and 94 tests passed.

GREEN: `npm run build` -> PASS, Vite production build completed.
