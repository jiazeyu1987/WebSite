# CI/CD Evidence: 20260605 最新 Website 再次发布

## Environments And Targets

- Local artifact root: `D:\ProjectPackage\Website\dist`
- Production host: `172.30.30.57`
- Production Website URL: `http://172.30.30.57:8083/`
- Remote runtime: `/opt/intruoyi/runtime`
- Remote active dist: `/opt/intruoyi/runtime/website/dist`

## Approval

- 用户明确授权：“再发布一次最新的,刚才发布的方式很成功”。

## Commands

- Local tests: `npm test -- --run`
- Local build: `npm run build`
- Package: `tar -C D:\ProjectPackage\Website -czf doc\tasks\20260605-prod-website-latest-redeploy-2\website-dist-20260605155315.tgz dist`
- Upload package: `scp doc\tasks\20260605-prod-website-latest-redeploy-2\website-dist-20260605155315.tgz root@172.30.30.57:/opt/intruoyi/runtime/website-dist-20260605155315.tgz`
- Upload deploy script: `scp doc\tasks\20260605-prod-website-latest-redeploy-2\deploy-website-20260605155315.sh root@172.30.30.57:/opt/intruoyi/runtime/deploy-website-20260605155315.sh`
- Remote switch: `ssh root@172.30.30.57 "cd /opt/intruoyi/runtime; bash deploy-website-20260605155315.sh"`
- HTTP verification: `curl http://172.30.30.57:8083/`
- Asset verification: `curl -I http://172.30.30.57:8083/assets/index-CA-eD_gw.js`, `curl -I http://172.30.30.57:8083/assets/index-DU8JGlpM.css`

## Artifact

- Release ID: `20260605155315`
- New JS: `dist/assets/index-CA-eD_gw.js`
- New CSS: `dist/assets/index-DU8JGlpM.css`
- Local SHA256:
  - `index.html`: `061EBFDDAA0C4EE1B3B48817E3AD0F636B4DADE3D02096BC32209BCC5CBD9FCF`
  - `index-CA-eD_gw.js`: `E713F4416F87DB6F6995DE7B31DA90A7479C792FE95EF4BCE227C2E6B1ADC414`
  - `index-DU8JGlpM.css`: `5493852AEA4C4B5CC0BA13F0C568100F85BB265114F6398AA84F1F60BAE977BA`
  - `website-dist-20260605155315.tgz`: `514F550F91740D1CEA64D82C097A7C0D0859A6C91D5438263858E496C916F1EA`
- Remote staging SHA256 matched local `index.html`, JS, and CSS before switch.

## Pipeline Files Changed

- None. 本次为手动授权的静态 dist 发布，没有修改 CI/CD pipeline 文件。

## Secrets

- No new secrets were added or recorded.
- Existing SSH access `root@172.30.30.57` was used according to `D:\正式服访问方式\server-access.md`.

## Backup And Rollback

- Previous production JS before deploy: `/assets/index-CkE6wkmB.js`
- Previous production CSS before deploy: `/assets/index-BXM4ZPGR.css`
- Backup path: `/opt/intruoyi/runtime/website.dist-backup-20260605155315`
- Rollback procedure if operator approval is given:
  1. SSH to `root@172.30.30.57`.
  2. `cd /opt/intruoyi/runtime`
  3. Move current `website/dist` aside for inspection.
  4. Move `website.dist-backup-20260605155315` back to `website/dist`.
  5. Run `docker compose up -d --force-recreate website`.
  6. Verify `http://172.30.30.57:8083/` references `/assets/index-CkE6wkmB.js`.
- Rollback was not executed because deployment verification passed.

## GREEN Verification

- `curl http://172.30.30.57:8083/` returned HTML referencing `/assets/index-CA-eD_gw.js` and `/assets/index-DU8JGlpM.css`.
- `curl -I http://172.30.30.57:8083/assets/index-CA-eD_gw.js` returned HTTP 200 and `application/javascript`.
- `curl -I http://172.30.30.57:8083/assets/index-DU8JGlpM.css` returned HTTP 200 and `text/css`.
- Remote active SHA256 matched the local artifact for `index.html`, JS, and CSS.
- `docker compose ps website` showed `intruoyi-website` Up after recreate.

## Blockers

- 当前无。
