# CI/CD Evidence: 正式 Website dist 部署

## Environments And Targets

- Local artifact root：`D:\ProjectPackage\Website\dist`
- Production host：`172.30.30.57`
- Production Website URL：`http://172.30.30.57:8083/`
- Remote runtime：`/opt/intruoyi/runtime`
- Remote active dist：`/opt/intruoyi/runtime/website/dist`
- Remote backup dist：`/opt/intruoyi/runtime/website.dist-backup-20260602175632`

## Approval

- 用户明确授权：“确认授权,把website里面的dist部署到正式服务器”。

## Commands

- Test：`npm test -- --run src/medical-kiosk.test.js`
- E2E：`npx playwright test tests/kiosk-last-opened-hall.spec.js`
- Build：`npm run build`
- Package：`tar -C D:\ProjectPackage\Website -czf doc\tasks\20260602-prod-website-dist-deploy\website-dist-20260602175632.tgz dist`
- Upload：`scp ...\website-dist-20260602175632.tgz root@172.30.30.57:/opt/intruoyi/runtime/website-dist-20260602175632.tgz`
- Switch：move active dist to backup, move staging to active dist, run `docker compose up -d --force-recreate website`.

## Artifact

- New JS：`dist/assets/index-Bl4Llfeh.js`
- New CSS：`dist/assets/index-DbLfBTKE.css`
- Local SHA256:
  - `index.html`: `4AF78B3F102B03D121EAA720F27F832EB1E140D81B174F8BAD9EA33A44BF204C`
  - `index-Bl4Llfeh.js`: `1A7437B140E4B71079C2478E03677A9364B096DEEC04EC8DA1C20AB30B433CEB`
  - `index-DbLfBTKE.css`: `780EC39214FB1B8B7637D393CE400098501D7D5C7A98A2F6D76A039FAFD4D236`

## Pipeline Files Changed

None.

## Secrets

No new secrets. Existing SSH access `root@172.30.30.57` was used per `D:\ProjectPackage\Int\IntRuoyi\docs\server-access.md`.

## GREEN Verification

- Remote staging SHA256 matched local artifact.
- `curl http://172.30.30.57:8083/` returned HTML referencing `/assets/index-Bl4Llfeh.js`.
- `curl -I http://172.30.30.57:8083/assets/index-Bl4Llfeh.js` returned HTTP 200 and `application/javascript`.
- Remote JS contains `medical-kiosk-last-opened-hall`.

## Rollback Procedure

If operator approval is given for rollback:

1. SSH to `root@172.30.30.57`.
2. Move current `/opt/intruoyi/runtime/website/dist` aside.
3. Move `/opt/intruoyi/runtime/website.dist-backup-20260602175632` back to `/opt/intruoyi/runtime/website/dist`.
4. Run `cd /opt/intruoyi/runtime; docker compose up -d --force-recreate website`.
5. Verify `http://172.30.30.57:8083/` references `/assets/index-D1mSjGO0.js`.

Rollback was not executed.

## Blockers

None.
