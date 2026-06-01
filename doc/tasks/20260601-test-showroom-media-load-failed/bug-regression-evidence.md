# Bug Regression Evidence

## Bug

用户反馈测试服务器展厅 `http://172.30.30.58:8083/` 里的公司和产品图片、声音加载失败。

## Expected

公司图片、产品图片和声音资源应返回正确状态码、MIME 与内容长度；真实页面在可用状态下应渲染图片，点击播放后音频应进入可播放和播放状态，不应出现 404、403、跨域失败、空响应、错误 MIME 或 release 资源缺失。

## Reproduction

- `Invoke-WebRequest -UseBasicParsing -Uri "http://172.30.30.58:8083/"` -> 入口 HTML 返回 200。
- `Invoke-RestMethod -Uri "http://172.30.30.58:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current"` -> release `20260530T125940Z-cdf9733a057e-609cb4c53071`，`assetCount=491`，`installBytes=580968033`。
- Playwright 打开真实 URL 后，3 秒时页面仍在 `kiosk-loading`，`imageCount=0`，`loadedImages=0`。

## Root Cause

测试服资源本身未失效。当前 release 包含 491 个媒体资源，约 581 MB。根路径 kiosk 启动时会先通过 release runtime 同步并校验整包媒体资源，完成后才进入 `ready` 并渲染公司/产品图片与音频播放控件。首次进入、清缓存后进入或客户端本地 release 状态被重置时，同步阶段页面没有媒体节点，因此用户会看到图片和声音暂时不可用，表现类似加载失败。

## RED:

`Playwright open http://172.30.30.58:8083/ and inspect at 3s` -> FAIL, expected reason: page is still `kiosk-loading` with no image or audio nodes while the full release package is being downloaded.

## GREEN:

`Playwright open http://172.30.30.58:8083/ and wait for [data-load-state='ready']` -> PASS. Page entered ready after about 18 seconds; 7/7 images were loaded; no console errors, request failures, or bad HTTP responses were observed in the ready path.

## Verification

- Manifest statistics: 161 documents, 491 assets, `audio=322`, `image=169`.
- Sample assets `company-home-image`, `company-audio-zh`, `company-audio-en`, `product-252-preview`, `product-252-audio-zh`, `product-252-audio-en`, `product-254-preview` -> 200, MIME and Content-Length match manifest.
- `/showroom` company landing -> `loadedImages=4/4`.
- `/showroom` company detail playback -> audio events include `canplay`, `playing`, `play-resolved`.
- kiosk company detail -> `loadedImages=8/8`, audio events include `canplay`, `playing`, `play-resolved`.
- kiosk product gallery -> `productCards=23`, `loadedImages=27/27`.
- kiosk product detail -> `loadedImages=7/7`, audio events include `canplay`, `playing`, `play-resolved`.
- Evidence screenshots are saved under `doc/tasks/20260601-test-showroom-media-load-failed/`.

## Risk and Regression Scope

No production code was changed. The remaining product risk is user perception: on a cold client or after local release state cleanup, a 581 MB full sync can look like media failure until it completes. Runtime optimization, progress copy, or critical-asset-first loading should be handled as a separate change if required.

## Blockers

None.
