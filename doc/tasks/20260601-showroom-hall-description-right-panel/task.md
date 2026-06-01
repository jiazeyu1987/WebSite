# 任务: 展柜右侧描述改用展柜描述

## 任务目标

修复 Website 根路径展柜页右侧中英文描述栏：用户进入展柜后，右侧讲解/描述栏必须显示该展柜自身的 `description/descriptionEn`，不得默认显示展柜第一个产品的 `subtitleZh/subtitleEn`。点击产品进入产品详情后，产品详情仍显示产品讲解和产品公开字段。

## 里程碑

- [x] M1: 建立任务记录并确认修复范围。
- [x] M2: 用回归测试复现展柜页右侧描述错误绑定首个产品讲解。
- [x] M3: 最小修改前端逻辑，使展柜页右侧描述绑定展柜中英文描述。
- [x] M4: 运行目标测试、相关回归与构建验证。
- [x] M5: 记录 bug 证据并完成提交。

## BDD 场景

BDD: 展柜页右侧描述显示展柜描述 -> Given 用户位于首页 / When 用户切换进入任一展柜 / Then 右侧讲解栏显示该展柜当前语言的 `description/descriptionEn`，且不显示该展柜第一个产品的讲解。

BDD: 产品详情仍显示产品讲解 -> Given 用户已经进入展柜 / When 用户点击产品卡片进入产品详情 / Then 产品详情的讲解面板继续显示该产品当前语言的 `subtitleZh/subtitleEn`。

## 预期验证

- RED: `npm test -- --run src/medical-kiosk.test.js -t "defaults the narration panel to the hall description when switching halls"`
- GREEN: 同一目标测试通过。
- REGRESSION: `npm test -- --run src/medical-kiosk.test.js`
- BUILD: `npm run build`
- EVIDENCE: `python C:\Users\BJB110\.codex\skills\bug-regression-fix-loop\scripts\validate_bug_regression.py --evidence doc/tasks/20260601-showroom-hall-description-right-panel/bug-regression-evidence.md`

## 当前状态

Completed: 已修复展柜页右侧描述来源，进入展柜后右侧讲解/描述栏显示展柜 `description/descriptionEn`；产品详情仍显示产品 `subtitleZh/subtitleEn`。目标测试、单元回归、生产构建、真实浏览器路径验证和 bug 证据校验均已通过。

## 阻塞

None.

## Cleanup Keep

- doc/tasks/20260601-showroom-hall-description-right-panel/bug-regression-evidence.md
