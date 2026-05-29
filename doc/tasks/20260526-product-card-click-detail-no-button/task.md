# 任务: 去除产品卡片右上角按钮

## 任务目标

去除产品卡片图片区域右上角独立按钮/图标入口，保留产品卡片本体点击进入详情的现有行为。卡片标题条、图片裁剪、数据加载、语言、声音、讲解和详情页内容不变。

## 非目标

- 不修改产品详情页布局、音频播放逻辑或公开字段映射。
- 不修改后端接口、发布数据、真实数据来源或路由合同。
- 不引入 mock、fallback、兼容分支或静默降级。
- 不提交当前工作区里与按钮切片任务相关的既有未提交改动。

## 前置检查

- 最近更新的产品卡片标题条任务 `20260526-product-card-label-opaque` 已标记完成。
- 更早的 `20260526-button-icon-slices-apply` 任务已记录真实 ready 路径阻塞，本任务只处理产品卡片右上角入口移除。
- 项目未提供 `references/frontend-contract.md`，本次不改 API 合同，以现有 `data-product-card` 点击路径和既有测试作为前端行为边界。

## 影响范围

- `src/medical-kiosk.js`
- `src/medical-kiosk.test.js`
- `doc/tasks/20260526-product-card-click-detail-no-button/**`

## 里程碑

1. 已完成: 建立任务文档并记录 BDD 场景。
2. 已完成: 编写失败测试，确认产品卡片右上角入口仍存在时失败。
3. 已完成: 移除产品卡片内独立按钮/图标入口，保留卡片点击详情。
4. 阻塞: 单元、全量 Vitest 和构建已通过；真实页面验证因 release 接口 500 无产品卡片可操作而阻塞。
5. 待完成: 收尾预览、记录最终结果；真实页面验证恢复后再按隔离规则提交本任务改动。

## 预期验证

- `npm test -- --run src/medical-kiosk.test.js -t "buttonless card surface"`
- `npm test -- --run src/medical-kiosk.test.js`
- `npm run build`
- 使用真实页面检查产品卡片无右上角按钮/图标，点击卡片进入产品详情。

## 当前状态

阻塞于真实页面验证。代码和测试改动已完成，`http://127.0.0.1:4173/` 当前显示 `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: request failed with 500`，没有真实产品卡片可点击；按规则不使用 mock 替代真实路径。

## 已完成验证

- PASS: `npm test -- --run src/medical-kiosk.test.js -t "without a separate control button"`
- PASS: `npm test -- --run src/medical-kiosk.test.js`
- PASS: `npm test -- --run`
- PASS: `npm run build`
- PASS: `python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc\tasks\20260526-product-card-click-detail-no-button\frontend-feature-evidence.md`
- PASS: `python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260526-product-card-click-detail-no-button --mode preview`

## 阻塞与影响

- 阻塞: 真实页面 `/` 通过 `http://127.0.0.1:4173/` 打开后无法加载 release，页面错误为 `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: request failed with 500`。
- 影响: 当前不能完成“真实产品卡片无右上角按钮且点击进入详情”的浏览器路径验证；本任务暂不提交，避免在缺少必要验证时提交。收尾清理仅执行 preview，不 apply。
