# Image Processing Evidence: 按钮图标切片

## Source

- `public/button-control-icons-sprite.png`

## Rights Status

- 内部生成资产，来源为本项目上一任务生成的按钮整图；仅用于当前项目按钮视觉。

## Intended Outputs

- `public/button-control-icons/*.png`
- 每个 PNG 为 `128x128`，白色背景转透明，图形保留蓝色。
- Dimensions: `128x128` per output PNG.
- Format: PNG with transparent alpha channel.

## Evidence

## Processing Command

- 使用 Playwright canvas 从 `public/button-control-icons-sprite.png` 按 `128x128` 网格切割 22 个 icon，并将 `r/g/b >= 248` 的白色像素 alpha 置为 `0`。

## Outputs

- Dimensions: all listed output PNG files are `128x128`.
- Format: all listed output files are PNG.
- `public/button-control-icons/audio-muted.png` 6902 bytes
- `public/button-control-icons/audio-on.png` 7286 bytes
- `public/button-control-icons/back-home.png` 6677 bytes
- `public/button-control-icons/back-showroom.png` 6107 bytes
- `public/button-control-icons/company-profile-cn.png` 7114 bytes
- `public/button-control-icons/company-profile-en.png` 6408 bytes
- `public/button-control-icons/detail-settings.png` 8147 bytes
- `public/button-control-icons/home-hero-entry.png` 7120 bytes
- `public/button-control-icons/kiosk-language-cn.png` 5835 bytes
- `public/button-control-icons/kiosk-language-eng.png` 6848 bytes
- `public/button-control-icons/narration-panel-collapse.png` 6528 bytes
- `public/button-control-icons/narration-panel-expand.png` 6523 bytes
- `public/button-control-icons/narration-pause.png` 5781 bytes
- `public/button-control-icons/narration-play.png` 5970 bytes
- `public/button-control-icons/next-showroom.png` 5834 bytes
- `public/button-control-icons/previous-showroom.png` 5864 bytes
- `public/button-control-icons/product-card.png` 6900 bytes
- `public/button-control-icons/reload.png` 7324 bytes
- `public/button-control-icons/retry-cn.png` 7233 bytes
- `public/button-control-icons/retry-en.png` 7367 bytes
- `public/button-control-icons/showroom-segment-cn.png` 6835 bytes
- `public/button-control-icons/showroom-segment-en.png` 6347 bytes

## Visual Verification

- `npm test -- --run src/button-control-icons.test.js` 使用 Playwright canvas 验证每个切片为 `128x128`、左上角 alpha 为 `0`、蓝色像素数量大于阈值。

## Inventory Update Status

- 本任务未发现现有项目级 asset inventory；处理证据记录在本文件。

## Blockers And Next Action

- 图像处理无阻塞。
