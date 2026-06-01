# Bug Regression Evidence

## Bug

用户反馈 `http://172.30.30.57:8083/` 中 Website 图片和声音看不到。排查目标是确认媒体资源是否失效、路径是否错误、发布包是否损坏，或页面是否被运行时同步流程阻塞。

## Expected

打开 Website 后，图片资源应返回可渲染图片响应，音频资源应返回可播放音频响应；页面不应因 404、错误 MIME、空文件或 release 数据缺失导致媒体长期不可用。

## Reproduction

- `Invoke-WebRequest -UseBasicParsing -Uri "http://172.30.30.57:8083/"` -> 入口 HTML 返回 200。
- `Invoke-RestMethod -Uri "http://172.30.30.57:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current"` -> release `20260528T052343Z-5b7c372eda20`，`installBytes=667755018`。
- Playwright 打开真实 URL 后，3 秒时页面仍在 `kiosk-loading`，`imageCount=0`，`loadedImages=0`。

## Root Cause

`src/main.js` 在根路径启动 `createMedicalKioskApp`。该 app 在 `src/medical-kiosk.js` 中先将 `loadState` 设为 `loading`，随后等待 `releaseRuntime.start()` 回调 `onActiveConfig` 才进入 `ready`。`src/showroom-release-runtime.js` 在没有可用 active release 或需要重新同步时，会下载 manifest、文档和全部 `manifest.assets` 后再激活 release。当前 release 包含 503 个媒体资源，约 667 MB，所以首次加载或客户端状态清理后会长时间只看到加载态；同步完成后图片和音频 URL 均可用。

## RED:

`Playwright open http://172.30.30.57:8083/ and inspect at 3s` -> FAIL, expected reason: page is still `kiosk-loading` with no media elements while the full release is being downloaded.

## GREEN:

`Playwright open http://172.30.30.57:8083/ and wait for [data-load-state='ready']` -> PASS. At ready state, 7 image elements exist and 7 are loaded; no console errors, failed requests, or bad HTTP responses were observed. Captured release asset responses: 504 responses, about 667,663,008 bytes.

## Verification

- Main shell assets: `/assets/index-D1mSjGO0.js`, `/assets/index-DrGQnY6k.css`, `/button-control-icons/audio-on.png` -> 200.
- Release endpoint: `/showroom/sites/yingtai-showroom/stages/TEST/release/current` -> 200 JSON.
- Manifest sample: 165 documents, 503 assets; asset groups are 330 audio and 173 image.
- Sample assets `company-home-image`, `company-audio-zh`, `company-audio-en`, `hall-10-preview`, `product-253-preview` -> 200, MIME and content length match manifest.
- Evidence screenshots: `evidence-loading-3s.png`, `evidence-ready.png`.

## Blockers

None. No production code was changed in this investigation.
