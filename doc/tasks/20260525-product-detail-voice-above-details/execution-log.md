BDD: 产品详情讲解栏位于详情栏上方 -> Given 用户从展厅产品卡片进入产品详情页 / When 产品详情页渲染完成 / Then 讲解栏应作为产品详情页内容出现在产品详细信息栏之前，并且页面只渲染一个讲解栏。
BDD: 产品详情讲解栏交互保持可用 -> Given 用户停留在产品详情页讲解栏 / When 用户切换语言、静音或展开收起讲解内容 / Then 讲解栏仍更新当前产品讲解内容，播放按钮和状态提示保持现有语义。

INFO: 前置任务 `20260525-kiosk-language-toggle-text-badge` 状态为 Completed，提交为 `c5fda4f`。
RED: npm test -- --run src/medical-kiosk.test.js --testNamePattern "places the product narration panel above the product details panel" -> FAIL, 当前 `[data-voice-panel]` 不在 `[data-product-detail-id]` 内，讲解栏仍由右侧公共 voice region 渲染。
GREEN: npm test -- --run src/medical-kiosk.test.js --testNamePattern "places the product narration panel above the product details panel" -> PASS
GREEN: npm test -- --run src/medical-kiosk.test.js -> PASS, 29 tests passed.
GREEN: npx playwright test tests/kiosk-detail.spec.js --grep "opens a kiosk product detail page in English" --reporter=line -> PASS, 1 test passed.
GREEN: npm run build -> PASS.
GREEN: python -X utf8 C:\Users\BJB110\.codex\skills\frontend-feature-delivery\scripts\validate_frontend_feature.py --evidence doc/tasks/20260525-product-detail-voice-above-details/frontend-feature-evidence.md -> PASS.
INFO: task_closeout preview 首次建议删除 `frontend-feature-evidence.md`；该文件属于本次 frontend-feature 正式证据，已加入 Cleanup Keep 后重新预览。
GREEN: python -X utf8 C:\Users\BJB110\.codex\skills\task-closeout-cleanup\scripts\task_closeout.py --task-id 20260525-product-detail-voice-above-details --mode preview -> PASS, status ready, delete `<none>`, blocked `<none>`, warnings `<none>`.
