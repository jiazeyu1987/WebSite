# CI/CD Evidence: 20260605 最新 Website dist 再发布

## Environments And Targets

- Local artifact root: `D:\ProjectPackage\Website\dist`
- Production host: `172.30.30.57`
- Production Website URL: `http://172.30.30.57:8083/`
- Remote runtime: `/opt/intruoyi/runtime`
- Remote active dist: `/opt/intruoyi/runtime/website/dist`

## Approval

- 用户明确授权：“再发布一次最新的,刚才发布的方式很成功”。

## Commands

- Local tests: `npm test -- --run src/medical-kiosk.test.js`, `npm test -- --run`
- Local E2E: `npx playwright test tests/kiosk-gallery.spec.js --grep "returning from product detail restores" --reporter=line`, `npx playwright test tests/kiosk-detail.spec.js --reporter=line`
- Local build: `npm run build`
- Package: `tar -C D:\ProjectPackage\Website -czf doc\tasks\20260605-prod-website-latest-redeploy\website-dist-20260605135229.tgz dist`
- Upload package: `scp doc\tasks\20260605-prod-website-latest-redeploy\website-dist-20260605135229.tgz root@172.30.30.57:/opt/intruoyi/runtime/website-dist-20260605135229.tgz`
- Upload deploy script: `scp doc\tasks\20260605-prod-website-latest-redeploy\deploy-website-20260605135229.sh root@172.30.30.57:/opt/intruoyi/runtime/deploy-website-20260605135229.sh`
- Remote switch: `ssh root@172.30.30.57 "cd /opt/intruoyi/runtime; bash deploy-website-20260605135229.sh"`
- HTTP verification: `curl http://172.30.30.57:8083/`
- Asset verification: `curl -I http://172.30.30.57:8083/assets/index-CkE6wkmB.js`, `curl -I http://172.30.30.57:8083/assets/index-BXM4ZPGR.css`

## Artifact

- Release ID: `20260605135229`
- New JS: `dist/assets/index-CkE6wkmB.js`
- New CSS: `dist/assets/index-BXM4ZPGR.css`
- Local SHA256:
  - `index.html`: `D7D6CFDE5ABA63EA8449CD94E0DE02D24DF9C85254AA0EE2EB04D6FD7AA05BAF`
  - `index-CkE6wkmB.js`: `6ABD3C21518330CD3E29734D769245B9C55C38AB9539BE35321BD3D131A5D22A`
  - `index-BXM4ZPGR.css`: `FED40DA03AAD132A2A91C3B852FF828DF99AB23860BA3CD731FF26AEDF04388A`
  - `website-dist-20260605135229.tgz`: `1635AD83E22A66BE07A6ECFF3F77A40D79D36B84D8B632EF9C99FA79B57DD5A4`
- Remote staging SHA256 matched local `index.html`, JS, and CSS before switch.

## Pipeline Files Changed

- None. 本次为手动授权的静态 dist 发布，没有修改 CI/CD pipeline 文件。

## Secrets

- No new secrets were added or recorded.
- Existing SSH access `root@172.30.30.57` was used according to `D:\正式服访问方式\server-access.md`.

## Backup And Rollback

- Previous production JS before deploy: `/assets/index-DNHNYVVU.js`
- Previous production CSS before deploy: `/assets/index-BXM4ZPGR.css`
- Backup path: `/opt/intruoyi/runtime/website.dist-backup-20260605135229`
- Rollback procedure if operator approval is given:
  1. SSH to `root@172.30.30.57`.
  2. `cd /opt/intruoyi/runtime`
  3. Move current `website/dist` aside for inspection.
  4. Move `website.dist-backup-20260605135229` back to `website/dist`.
  5. Run `docker compose up -d --force-recreate website`.
  6. Verify `http://172.30.30.57:8083/` references `/assets/index-DNHNYVVU.js`.
- Rollback was not executed because deployment verification passed.

## GREEN Verification

- `curl http://172.30.30.57:8083/` returned HTML referencing `/assets/index-CkE6wkmB.js` and `/assets/index-BXM4ZPGR.css`.
- `curl -I http://172.30.30.57:8083/assets/index-CkE6wkmB.js` returned HTTP 200 and `application/javascript`.
- `curl -I http://172.30.30.57:8083/assets/index-BXM4ZPGR.css` returned HTTP 200 and `text/css`.
- Remote active SHA256 matched the local artifact for `index.html`, JS, and CSS.
- `docker compose ps website` showed `intruoyi-website` Up after recreate.

## Blockers

- 当前无。
