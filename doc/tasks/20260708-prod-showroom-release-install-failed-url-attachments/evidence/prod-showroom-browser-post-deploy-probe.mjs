
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { chromium } = require('D:/ProjectPackage/Int/IntRuoyi/yudao-ui-admin-vue3/node_modules/playwright/index.js')
const evidenceDir = 'D:/ProjectPackage/Website/doc/tasks/20260708-prod-showroom-release-install-failed-url-attachments/evidence'
const targetUrl = 'http://172.30.30.57:8083/'
const userDataDir = path.join(evidenceDir, 'playwright-prod-showroom-post-deploy-profile')
fs.rmSync(userDataDir, { recursive: true, force: true })
fs.mkdirSync(userDataDir, { recursive: true })
const browser = await chromium.launchPersistentContext(userDataDir, {
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  viewport: { width: 1440, height: 1000 },
  ignoreHTTPSErrors: true,
  args: ['--no-sandbox', '--disable-gpu']
})
const page = await browser.newPage()
const responses = []
const requestsFailed = []
const consoleMessages = []
const pageErrors = []
page.on('console', msg => consoleMessages.push({ type: msg.type(), text: msg.text() }))
page.on('pageerror', err => pageErrors.push({ message: err.message, stack: err.stack }))
page.on('requestfailed', request => requestsFailed.push({ url: request.url(), method: request.method(), failure: request.failure()?.errorText || '' }))
page.on('response', response => {
  const url = response.url()
  if (url.includes('/showroom/sites/') || url.includes('/assets/') || url.includes('/admin-api/infra/file/')) {
    responses.push({ url, status: response.status(), contentType: response.headers()['content-type'] || '' })
  }
})
await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 60000 })
await page.waitForTimeout(90000)
const bodyText = await page.locator('body').innerText({ timeout: 10000 }).catch(error => `BODY_READ_FAILED: ${error.message}`)
const state = await page.evaluate(async () => {
  const estimate = navigator.storage?.estimate ? await navigator.storage.estimate() : null
  const dbs = indexedDB.databases ? await indexedDB.databases() : []
  const cachesList = globalThis.caches?.keys ? await caches.keys() : []
  return { estimate, dbs, cachesList, location: location.href, title: document.title }
})
await page.screenshot({ path: path.join(evidenceDir, 'prod-showroom-browser-post-deploy-probe.png'), fullPage: true })
const result = { targetUrl, bodyText, state, responses, requestsFailed, consoleMessages, pageErrors }
fs.writeFileSync(path.join(evidenceDir, 'prod-showroom-browser-post-deploy-probe.json'), JSON.stringify(result, null, 2), 'utf8')
console.log(JSON.stringify({
  bodyText: bodyText.slice(0, 1500),
  hasInstallFailed: bodyText.includes('SHOWROOM_RELEASE_INSTALL_FAILED') || bodyText.includes('更新失败') || bodyText.includes('assetId is required'),
  responseCount: responses.length,
  failedRequestCount: requestsFailed.length,
  consoleCount: consoleMessages.length,
  pageErrorCount: pageErrors.length,
  state,
  failedRequests: requestsFailed.slice(0, 10),
  interestingConsole: consoleMessages.filter(m => /SHOWROOM|release|quota|failed|error|更新|assetId/i.test(m.text)).slice(0, 20)
}, null, 2))
await browser.close()
