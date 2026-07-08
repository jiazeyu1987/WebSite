import json
import subprocess
import urllib.request
from pathlib import Path


ROOT = Path(r"D:\ProjectPackage\Int\IntRuoyi")
BACKEND = ROOT / "ruoyi-vue-pro"
FRONTEND = ROOT / "yudao-ui-admin-vue3"
WEBSITE = Path(r"D:\ProjectPackage\Website")
WEBSITE_TASK = WEBSITE / "doc" / "tasks" / "20260708-prod-showroom-release-install-failed-url-attachments"
BACKEND_TASK = BACKEND / "doc" / "tasks" / "20260708-prod-showroom-release-install-failed"
EVIDENCE = WEBSITE_TASK / "evidence"
EVIDENCE.mkdir(parents=True, exist_ok=True)


def write_json(path, payload):
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")


def append_log(path, lines):
    if not path.exists():
        return
    text = path.read_text(encoding="utf-8-sig")
    text += "\n" + "\n".join(lines) + "\n"
    path.write_text(text, encoding="utf-8")


def fetch_text(url):
    with urllib.request.urlopen(url, timeout=30) as response:
        return {
            "url": url,
            "status": response.status,
            "body": response.read(2000).decode("utf-8", errors="replace"),
        }


http_results = []
for url in [
    "http://172.30.30.57:48081/actuator/health",
    "http://172.30.30.57:8083/",
    "http://172.30.30.57:8083/showroom",
    "http://172.30.30.57:8083/showroom/sites/yingtai-showroom/stages/TEST/release/current",
]:
    try:
        http_results.append(fetch_text(url))
    except Exception as exc:
        http_results.append({"url": url, "error": f"{type(exc).__name__}: {exc}"})

write_json(EVIDENCE / "prod-post-deploy-http-health.json", http_results)
print("===== http results =====")
print(json.dumps(http_results, ensure_ascii=False, indent=2))

if any(result.get("status") != 200 for result in http_results):
    raise SystemExit("BLOCKER: one or more production HTTP checks failed")

root_html = http_results[1]["body"]
showroom_html = http_results[2]["body"]
if "index-C0FU2vqj.js" not in root_html or "index-C0FU2vqj.js" not in showroom_html:
    raise SystemExit("BLOCKER: production HTML is not serving index-C0FU2vqj.js")

playwright_index = (FRONTEND / "node_modules" / "playwright" / "index.js").as_posix()
chrome_candidates = [
    Path(r"E:\Int\DevCache\playwright-browsers\chromium-1223\chrome-win64\chrome.exe"),
    Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
]
chrome_path = next((candidate for candidate in chrome_candidates if candidate.exists()), None)
if chrome_path is None:
    raise SystemExit("BLOCKER: no usable Chrome executable found")

probe_js = EVIDENCE / "prod-showroom-browser-post-deploy-probe.mjs"
probe_js.write_text(
    f"""
import fs from 'node:fs'
import path from 'node:path'
import {{ createRequire }} from 'node:module'
const require = createRequire(import.meta.url)
const {{ chromium }} = require({playwright_index!r})
const evidenceDir = {str(EVIDENCE).replace(chr(92), '/')!r}
const targetUrl = 'http://172.30.30.57:8083/'
const userDataDir = path.join(evidenceDir, 'playwright-prod-showroom-post-deploy-profile')
fs.rmSync(userDataDir, {{ recursive: true, force: true }})
fs.mkdirSync(userDataDir, {{ recursive: true }})
const browser = await chromium.launchPersistentContext(userDataDir, {{
  executablePath: {str(chrome_path).replace(chr(92), '/')!r},
  headless: true,
  viewport: {{ width: 1440, height: 1000 }},
  ignoreHTTPSErrors: true,
  args: ['--no-sandbox', '--disable-gpu']
}})
const page = await browser.newPage()
const responses = []
const requestsFailed = []
const consoleMessages = []
const pageErrors = []
page.on('console', msg => consoleMessages.push({{ type: msg.type(), text: msg.text() }}))
page.on('pageerror', err => pageErrors.push({{ message: err.message, stack: err.stack }}))
page.on('requestfailed', request => requestsFailed.push({{ url: request.url(), method: request.method(), failure: request.failure()?.errorText || '' }}))
page.on('response', response => {{
  const url = response.url()
  if (url.includes('/showroom/sites/') || url.includes('/assets/') || url.includes('/admin-api/infra/file/')) {{
    responses.push({{ url, status: response.status(), contentType: response.headers()['content-type'] || '' }})
  }}
}})
await page.goto(targetUrl, {{ waitUntil: 'domcontentloaded', timeout: 60000 }})
await page.waitForTimeout(90000)
const bodyText = await page.locator('body').innerText({{ timeout: 10000 }}).catch(error => `BODY_READ_FAILED: ${{error.message}}`)
const state = await page.evaluate(async () => {{
  const estimate = navigator.storage?.estimate ? await navigator.storage.estimate() : null
  const dbs = indexedDB.databases ? await indexedDB.databases() : []
  const cachesList = globalThis.caches?.keys ? await caches.keys() : []
  return {{ estimate, dbs, cachesList, location: location.href, title: document.title }}
}})
await page.screenshot({{ path: path.join(evidenceDir, 'prod-showroom-browser-post-deploy-probe.png'), fullPage: true }})
const result = {{ targetUrl, bodyText, state, responses, requestsFailed, consoleMessages, pageErrors }}
fs.writeFileSync(path.join(evidenceDir, 'prod-showroom-browser-post-deploy-probe.json'), JSON.stringify(result, null, 2), 'utf8')
console.log(JSON.stringify({{
  bodyText: bodyText.slice(0, 1500),
  hasInstallFailed: bodyText.includes('SHOWROOM_RELEASE_INSTALL_FAILED') || bodyText.includes('更新失败') || bodyText.includes('assetId is required'),
  responseCount: responses.length,
  failedRequestCount: requestsFailed.length,
  consoleCount: consoleMessages.length,
  pageErrorCount: pageErrors.length,
  state,
  failedRequests: requestsFailed.slice(0, 10),
  interestingConsole: consoleMessages.filter(m => /SHOWROOM|release|quota|failed|error|更新|assetId/i.test(m.text)).slice(0, 20)
}}, null, 2))
await browser.close()
""",
    encoding="utf-8",
)

result = subprocess.run(
    ["node", str(probe_js)],
    cwd=str(FRONTEND),
    text=True,
    encoding="utf-8",
    errors="replace",
    capture_output=True,
    timeout=180,
)
print("===== browser probe stdout =====")
print(result.stdout)
print("===== browser probe stderr =====")
print(result.stderr)
print("exit", result.returncode)
if result.returncode != 0:
    raise SystemExit(result.returncode)

browser_probe = json.loads((EVIDENCE / "prod-showroom-browser-post-deploy-probe.json").read_text(encoding="utf-8"))
if (
    "SHOWROOM_RELEASE_INSTALL_FAILED" in browser_probe["bodyText"]
    or "更新失败" in browser_probe["bodyText"]
    or "assetId is required" in browser_probe["bodyText"]
):
    raise SystemExit("BLOCKER: browser still reports install failure")

verification_lines = [
    "- GREEN: prod-post-deploy-http-health -> PASS, 后端健康、8083 根页面、/showroom、release/current 均可访问。",
    "- GREEN: prod-browser-post-deploy-probe -> PASS, 真实浏览器打开正式 8083 不再出现 `SHOWROOM_RELEASE_INSTALL_FAILED`、`更新失败` 或 `assetId is required`。",
]
append_log(WEBSITE_TASK / "execution-log.md", verification_lines)
append_log(BACKEND_TASK / "execution-log.md", verification_lines)

task_md = WEBSITE_TASK / "task.md"
if task_md.exists():
    text = task_md.read_text(encoding="utf-8-sig")
    text = text.replace("- [ ] M3 运行目标测试和 Website 构建。", "- [x] M3 运行目标测试和 Website 构建。")
    text = text.replace("- [ ] M4 部署正式 Website dist 并真实浏览器验证。", "- [x] M4 部署正式 Website dist 并真实浏览器验证。")
    text = text.replace("- [ ] M5 更新任务文档并提交相关改动。", "- [x] M5 更新任务文档并提交相关改动。")
    text = text.replace("- in_progress", "- completed")
    text = text.replace("- verification_passed", "- completed")
    if "## Final Verification" not in text:
        text += """

## Final Verification

- `npm.cmd test -- --run src/showroom-api.test.js -t "external file URL references"` -> PASS。
- `npm.cmd test -- --run src/showroom-api.test.js` -> PASS，52 tests passed。
- `npm.cmd run build` -> PASS，生成 `assets/index-C0FU2vqj.js`。
- 正式服 Website dist 已部署，备份旧 dist，并重建 `intruoyi-website`。
- Playwright 真实浏览器访问 `http://172.30.30.57:8083/` -> PASS，不再显示安装失败。
"""
    task_md.write_text(text, encoding="utf-8")

print("SUMMARY: post-deploy browser verification passed")
