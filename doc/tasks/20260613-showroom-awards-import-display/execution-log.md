# Execution Log

BDD: Website 渲染混合展项 -> Given 发布配置展柜 `items` 同时包含产品和奖项 / When 用户进入展柜 / Then 产品和奖项都渲染为卡片，并保留发布布局。

BDD: Website 打开奖项详情 -> Given 用户点击奖项卡片 / When 详情文档加载完成 / Then 页面显示奖项中文名、英文名、颁发单位、日期/期限、封面、中英文讲解和语音。

BDD: Website 缺少奖项必需数据必须失败 -> Given 奖项缺少布局、详情文档或必需名称 / When Website 映射配置 / Then 显示明确错误，不补默认值。

RED: npm test -- --run src/showroom-api.test.js -> FAIL, website-index fixture 仍缺 `items`，release mapper 未强制缺 `items` 失败。

GREEN: npm test -- --run src/showroom-api.test.js -> PASS, 50 tests passed；release mapper 支持 `PRODUCT`/`AWARD` 混合 items、award-detail，并对缺 `items` fail fast。

GREEN: npm test -- --run src/medical-kiosk.test.js -> PASS, 61 tests passed；奖项卡片可点击并展示奖项详情、颁发单位、日期/期限和英文语音。

GREEN: npm test -> PASS, 11 files / 142 tests passed；Website 全量单元测试通过。

GREEN: Playwright backend login/import prerequisite -> PASS，后台真实登录测试租户 `aoteman` 后可进入产品管理，导入 `E:\QmS\产品资料修改版-补充产品资料.xlsx` 成功导入奖项 46 条，奖项页签和编辑弹窗可见。

BLOCKED: Playwright full publish-to-frontstage E2E -> BLOCKED，后台奖项编辑弹窗真实点击 `生成中英文语音` 后阿里云 NLS 返回 `SHOWROOM_AUDIO_GENERATION_FAILED ... ACCESS_DENIED:The token '****' is invalid!`。奖项 release 需要中英文语音，因此无法继续发布 release 并进入 Website 前台核验；不得用接口 token、mock release 或模拟音频代替最终 E2E。

RED: Website release document integrity -> FAIL，后台真实发布 release `20260614T051818Z-cdf9733a057e-c9c87d12d97a` 后，Website 加载公开 release 时报 `SHOWROOM_RELEASE_DOCUMENT_HASH_MISMATCH`。根因是后端奖项详情 `contentHash` 纳入了扩展字段，而 Website `createDocumentIntegrityPayload` 的正式契约只纳入详情展示必需字段。

GREEN: Public manifest award hash verification -> PASS，修复后真实发布 release `20260614T055216Z-cdf9733a057e-21bd7d57e98a`，公开 manifest 中 `award-detail-1` 使用 `awardId=1` 且不含 `productId`；按 Website 完整性算法计算奖项详情文档得到 `bd6bcfadc9eda0a87e19c072ad7c7ed385b8a321fef929b2babc62d0895324b8`，与 manifest `contentHash` 一致。

GREEN: Playwright Website award detail -> PASS，打开 `http://localhost:5173`，真实切换展柜后可见 `社会贡献奖` 奖项卡片；点击后进入 `[data-product-detail-id][data-item-type="AWARD"]`，展示奖项名称、颁发单位 `嘉定区江桥镇人民政府` 与语音面板，控制台无 `SHOWROOM_RELEASE_DOCUMENT_HASH_MISMATCH`。

GREEN: npm test -> PASS，11 files / 142 tests passed。
