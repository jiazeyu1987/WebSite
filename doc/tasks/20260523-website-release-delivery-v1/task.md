# Task: Website Release Delivery v1

## Goal

在 `D:\ProjectPackage\Website` 内为展厅前台落地 release-based delivery v1，使 `Website` / kiosk 从“运行时读取 live website-config 聚合”切换为“只安装、校验、激活已发布 release”，并在迁移期仅通过兼容投影读取旧 `GET /showroom/display/website-config`。

## Scope

- `D:\ProjectPackage\Website\src\**`
- `D:\ProjectPackage\Website\tests\**`
- `D:\ProjectPackage\Website\vite.config.js`
- `D:\ProjectPackage\Website\doc\tasks\20260523-website-release-delivery-v1\**`

## Non-Scope

- 不修改 `D:\ProjectPackage\Int\IntRuoyi` 生产代码
- 不保留 `website-config` 作为前端主运行数据源
- 不为首次安装失败、更新失败、缺失文档、缺失资源增加 silent fallback

## Previous Task Check

- 已检查本仓最近任务：`D:\ProjectPackage\Website\doc\tasks\20260523-intruoyi-release-doc-review\task.md`
- 该任务状态为 `Completed`
- 不阻塞本任务启动

## Milestones

- [x] M1：建立本任务文档并确认前序任务状态。
- [x] M2：落地 release probe、manifest/document store、asset installer 与 verifier。
- [x] M3：落地 active release 切换、离线启动、配额控制与 GC。
- [x] M4：落地真实前端路径、错误提示和安装前禁入行为。
- [x] M5：完成 focused tests、build、Playwright 与证据回写。

## Expected Verification

- `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/main-entry.test.js`
- `npm test -- --run`
- `npm run build`
- `npx playwright test`

## Current Status

- Status: Completed
- Completed work:
  - 已建立 `Website` repo-local release delivery 任务包。
  - 已冻结 v1 文档模型、客户端运行边界、错误语义和 release contract 消费方式。
  - 已开始前端实现，并在 owned files 内完成第一轮 release runtime 骨架落地：
    - 新增 release 运行层与内存存储测试桩
    - 新增 release mock fixture 生成器
    - 将 `showroom-app` / `medical-kiosk` 默认加载路径接到 release runtime
    - 将 `vite.config.js` 的前端读路径切到 `/showroom/release` 与 `/showroom/assets`
  - 已补 focused Vitest 覆盖：
    - release 首次安装成功路径
    - quota 阻塞路径
    - offline boot 路径
    - retained release / GC 路径
    - showroom ready UI 的 runtime status 展示路径
  - 已拿到局部通过证据：
    - `npm test -- --run src/showroom-app.test.js src/main-entry.test.js` 通过
    - `npm test -- --run src/showroom-api.test.js -t "installs the first release only after manifest, documents, and assets verify successfully"` 通过
    - `npm test -- --run src/showroom-api.test.js src/showroom-app.test.js src/main-entry.test.js` 通过
    - `npm test -- --run` 通过（39 tests）
    - `npm run build` 通过
    - `npx playwright test` 通过（23 tests）
    - Playwright 超时已被收敛到具体浏览器 spec / 阶段，并完成多轮单 spec 验证：
      - `tests/kiosk-company-detail-image-fill.spec.js` 单文件已通过
      - `tests/kiosk-gallery.spec.js` 单文件已通过
      - `tests/showroom-app.spec.js` 单文件已通过
- Remaining blockers:
  - None.

## Final Verification Result

- PASS: `npm test -- --run`
- PASS: `npm run build`
- PASS: `npx playwright test`
