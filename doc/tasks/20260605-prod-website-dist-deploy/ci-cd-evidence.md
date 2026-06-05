# CI/CD Evidence: 20260605 正式 Website dist 发布

## Environments And Targets

- Local artifact root: `D:\ProjectPackage\Website\dist`
- Production host: `172.30.30.57`
- Production Website URL: `http://172.30.30.57:8083/`
- Remote runtime: `/opt/intruoyi/runtime`
- Remote active dist: `/opt/intruoyi/runtime/website/dist`

## Approval

- 用户明确授权：“将当前的 website 发布到正式服务器,不要直接覆盖,老的 website 先备份,这样发布失败还能还原”。

## Commands

- Local build: `npm run build`
- Package: `tar -C D:\ProjectPackage\Website -czf doc\tasks\20260605-prod-website-dist-deploy\website-dist-20260605133234.tgz dist`
- Upload package: `scp doc\tasks\20260605-prod-website-dist-deploy\website-dist-20260605133234.tgz root@172.30.30.57:/opt/intruoyi/runtime/website-dist-20260605133234.tgz`
- Upload deploy script: `scp doc\tasks\20260605-prod-website-dist-deploy\deploy-website-20260605133234.sh root@172.30.30.57:/opt/intruoyi/runtime/deploy-website-20260605133234.sh`
- Remote switch: `ssh root@172.30.30.57 "cd /opt/intruoyi/runtime; bash deploy-website-20260605133234.sh"`
- HTTP verification: `curl http://172.30.30.57:8083/`
- Asset verification: `curl -I http://172.30.30.57:8083/assets/index-DNHNYVVU.js`, `curl -I http://172.30.30.57:8083/assets/index-BXM4ZPGR.css`

## Artifact

- Release ID: `20260605133234`
- New JS: `dist/assets/index-DNHNYVVU.js`
- New CSS: `dist/assets/index-BXM4ZPGR.css`
- Local SHA256:
  - `index.html`: `D0DBA1E8FBE137DF112D4ACB2D7B6559E58DB9962320E1DC3210FC2266C41542`
  - `index-DNHNYVVU.js`: `2F0FCAB68893B462BF635968E588578DD96244B0131808F81FB8EBBD2635FCEB`
  - `index-BXM4ZPGR.css`: `FED40DA03AAD132A2A91C3B852FF828DF99AB23860BA3CD731FF26AEDF04388A`
  - `website-dist-20260605133234.tgz`: `FDD6F0F221EF3E8E63D1181E72A49B4CE74F3B4182C0A0271BBE58904208D099`
- Remote staging SHA256 matched local `index.html`, JS, and CSS before switch.

## Pipeline Files Changed

- None. 本次为手动授权的静态 dist 发布，没有修改 CI/CD pipeline 文件。

## Secrets

- No new secrets were added or recorded.
- Existing SSH access `root@172.30.30.57` was used according to `D:\正式服访问方式\server-access.md`.
- Secret values from access documents were not copied into this task evidence.

## Backup And Rollback

- Previous production JS before deploy: `/assets/index-B1lPB_BO.js`
- Previous production CSS before deploy: `/assets/index-DbLfBTKE.css`
- Backup path: `/opt/intruoyi/runtime/website.dist-backup-20260605133234`
- Rollback procedure if operator approval is given:
  1. SSH to `root@172.30.30.57`.
  2. `cd /opt/intruoyi/runtime`
  3. Move current `website/dist` aside for inspection.
  4. Move `website.dist-backup-20260605133234` back to `website/dist`.
  5. Run `docker compose up -d --force-recreate website`.
  6. Verify `http://172.30.30.57:8083/` references `/assets/index-B1lPB_BO.js`.
- Rollback was not executed because deployment verification passed.

## GREEN Verification

- `curl http://172.30.30.57:8083/` returned HTML referencing `/assets/index-DNHNYVVU.js` and `/assets/index-BXM4ZPGR.css`.
- `curl -I http://172.30.30.57:8083/assets/index-DNHNYVVU.js` returned HTTP 200 and `application/javascript`.
- `curl -I http://172.30.30.57:8083/assets/index-BXM4ZPGR.css` returned HTTP 200 and `text/css`.
- Remote active SHA256 matched the local artifact for `index.html`, JS, and CSS.
- `docker compose ps website` showed `intruoyi-website` Up after recreate.

## Blockers

- 当前无。
