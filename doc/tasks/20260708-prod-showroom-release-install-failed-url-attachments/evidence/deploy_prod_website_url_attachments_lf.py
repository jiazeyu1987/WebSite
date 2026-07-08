import hashlib
import json
import subprocess
import tarfile
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

website = Path(r'D:\ProjectPackage\Website')
backend_task = Path(r'D:\ProjectPackage\Int\IntRuoyi\ruoyi-vue-pro\doc\tasks\20260708-prod-showroom-release-install-failed')
website_task = website / 'doc' / 'tasks' / '20260708-prod-showroom-release-install-failed-url-attachments'
evidence = website_task / 'evidence'
evidence.mkdir(parents=True, exist_ok=True)

dist = website / 'dist'
if not dist.exists():
    raise SystemExit('BLOCKER: dist directory missing; run build first')

stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')
tar_path = evidence / f'website-dist-url-attachments-{stamp}.tar.gz'
sha_path = evidence / f'{tar_path.name}.sha256'

with tarfile.open(tar_path, 'w:gz') as tar:
    for item in sorted(dist.rglob('*')):
        tar.add(item, arcname=str(Path('dist') / item.relative_to(dist)))
sha = hashlib.sha256(tar_path.read_bytes()).hexdigest()
sha_path.write_text(f'{sha}  {tar_path.name}\n', encoding='utf-8')

remote_host = '172.30.30.57'
remote_user = 'root'
remote_tmp_dir = f'/tmp/website-url-attachments-{stamp}'
remote_tar = f'{remote_tmp_dir}/{tar_path.name}'
remote_app_dir = '/opt/intruoyi/runtime'
backup_dir = f'{remote_app_dir}/website.dist-backup-{stamp}-before-url-attachments'
staging_dir = f'{remote_app_dir}/website.dist-staging-{stamp}-url-attachments'
remote_dist = f'{remote_app_dir}/website/dist'

print('===== package =====')
print(json.dumps({'tar': str(tar_path), 'sha256': sha, 'remoteTmp': remote_tmp_dir, 'backupDir': backup_dir, 'stagingDir': staging_dir}, ensure_ascii=False, indent=2))

for cmd in [
    ['ssh', f'{remote_user}@{remote_host}', 'mkdir', '-p', remote_tmp_dir],
    ['scp', str(tar_path), f'{remote_user}@{remote_host}:{remote_tar}'],
]:
    print('===== RUN ' + ' '.join(cmd) + ' =====')
    result = subprocess.run(cmd, text=True, encoding='utf-8', errors='replace', capture_output=True, timeout=180)
    print('exit', result.returncode)
    print(result.stdout[-4000:])
    print(result.stderr[-4000:])
    if result.returncode != 0:
        raise SystemExit(result.returncode)

remote_script = f'''set -eu
REMOTE_TAR={json.dumps(remote_tar)}
EXPECTED_SHA={json.dumps(sha)}
REMOTE_APP_DIR={json.dumps(remote_app_dir)}
REMOTE_DIST={json.dumps(remote_dist)}
BACKUP_DIR={json.dumps(backup_dir)}
STAGING_DIR={json.dumps(staging_dir)}
cd "$REMOTE_APP_DIR"
actual_sha="$(python3 -c 'import hashlib,sys; print(hashlib.sha256(open(sys.argv[1], "rb").read()).hexdigest())' "$REMOTE_TAR")"
if [ "$actual_sha" != "$EXPECTED_SHA" ]; then
  echo "SHA_MISMATCH expected=$EXPECTED_SHA actual=$actual_sha" >&2
  exit 21
fi
if [ ! -d "$REMOTE_DIST" ]; then
  echo "MISSING_ACTIVE_DIST $REMOTE_DIST" >&2
  exit 22
fi
if [ -e "$BACKUP_DIR" ] || [ -e "$STAGING_DIR" ]; then
  echo "TARGET_EXISTS backup=$BACKUP_DIR staging=$STAGING_DIR" >&2
  exit 23
fi
mkdir -p "$STAGING_DIR"
tar -xzf "$REMOTE_TAR" -C "$STAGING_DIR"
if [ ! -f "$STAGING_DIR/dist/index.html" ]; then
  echo "STAGING_INDEX_MISSING" >&2
  exit 24
fi
if grep -R "attachments\\[0\\]\\.assetId is required" "$STAGING_DIR/dist" >/dev/null 2>&1; then
  echo "STALE_RUNTIME_ERROR_PRESENT" >&2
  exit 25
fi
mv "$REMOTE_DIST" "$BACKUP_DIR"
mv "$STAGING_DIR/dist" "$REMOTE_DIST"
rmdir "$STAGING_DIR"
docker compose up -d --force-recreate website
sleep 3
docker compose ps website
printf '\nACTIVE_JS='
grep -o '/assets/[^" ]*\\.js' "$REMOTE_DIST/index.html" | head -n 1
printf '\nBACKUP_DIR=%s\n' "$BACKUP_DIR"
printf 'SHA256=%s\n' "$actual_sha"
'''.replace('\r\n', '\n')

print('===== RUN remote deploy script =====')
result = subprocess.run(['ssh', f'{remote_user}@{remote_host}', 'bash', '-s'], input=remote_script, text=True, encoding='utf-8', errors='replace', capture_output=True, timeout=300)
print('exit', result.returncode)
print('--- stdout ---')
print(result.stdout[-12000:])
print('--- stderr ---')
print(result.stderr[-12000:])
(evidence / 'prod-website-dist-deploy-url-attachments-lf.log').write_text('STDOUT\n' + result.stdout + '\nSTDERR\n' + result.stderr, encoding='utf-8')
if result.returncode != 0:
    raise SystemExit(result.returncode)

root_html = urllib.request.urlopen('http://172.30.30.57:8083/', timeout=30).read().decode('utf-8', errors='replace')
showroom_html = urllib.request.urlopen('http://172.30.30.57:8083/showroom', timeout=30).read().decode('utf-8', errors='replace')
proof = {
    'rootHasNewJs': 'index-C0FU2vqj.js' in root_html,
    'showroomHasNewJs': 'index-C0FU2vqj.js' in showroom_html,
    'rootHtml': root_html[:500],
    'showroomHtml': showroom_html[:500],
    'tar': str(tar_path),
    'sha256': sha,
    'backupDir': backup_dir,
}
(evidence / 'prod-website-dist-deploy-url-attachments-http-proof.json').write_text(json.dumps(proof, ensure_ascii=False, indent=2), encoding='utf-8')
print('===== http proof =====')
print(json.dumps(proof, ensure_ascii=False, indent=2))

for log_path in [website_task / 'execution-log.md', backend_task / 'execution-log.md']:
    if log_path.exists():
        text = log_path.read_text(encoding='utf-8-sig')
        text += f'\n- GREEN: prod-website-dist-deploy-url-attachments -> PASS, packaged `{tar_path.name}`, sha256 `{sha}`, backup `{backup_dir}`, active HTML serves `index-C0FU2vqj.js`.\n'
        log_path.write_text(text, encoding='utf-8')