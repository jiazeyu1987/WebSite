import { chromium } from 'playwright'
import fs from 'node:fs/promises'
import path from 'node:path'

const outDir = path.resolve('output/playwright/20260627-run-website-adapt-latest-showroom-release')
await fs.mkdir(outDir, { recursive: true })

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
page.setDefaultTimeout(300000)
page.setDefaultNavigationTimeout(300000)

const consoleErrors = []
const pageErrors = []
const failedRequests = []
const releaseResponses = []

page.on('console', (msg) => {
  if (msg.type() === 'error') {
    consoleErrors.push(msg.text())
  }
})
page.on('pageerror', (error) => pageErrors.push(error.message))
page.on('requestfailed', (request) => {
  failedRequests.push({ url: request.url(), failure: request.failure()?.errorText })
})
page.on('response', async (response) => {
  const url = response.url()
  if (url.includes('/showroom/sites/') || url.includes('/admin-api/infra/file/')) {
    releaseResponses.push({ url, status: response.status() })
  }
})

await page.goto('http://localhost:8083/', { waitUntil: 'domcontentloaded' })
await page.waitForFunction(
  () =>
    document.body.innerText.includes('SHOWROOM_') ||
    document.querySelector('[data-home-company-entry-card]') ||
    document.querySelector('[data-product-card]'),
  null,
  { timeout: 300000 }
)
await page.waitForTimeout(5000)

const state = await page.evaluate(async () => {
  const dbs = indexedDB.databases ? await indexedDB.databases() : []
  const text = document.body.innerText.slice(0, 2000)
  return {
    title: document.title,
    url: location.href,
    text,
    hasRuntimeErrorText: /SHOWROOM_|unavailable|failed/i.test(text),
    companyEntryCount: document.querySelectorAll('[data-home-company-entry-card]').length,
    productCardCount: document.querySelectorAll('[data-product-card]').length,
    activeCategoryTitle: document.querySelector('[data-active-category-title]')?.textContent?.trim() ?? '',
    dbs
  }
})

await page.screenshot({ path: path.join(outDir, 'website-home.png'), fullPage: true })
await fs.writeFile(
  path.join(outDir, 'website-evidence.json'),
  JSON.stringify(
    {
      state,
      consoleErrors,
      pageErrors,
      failedRequests,
      releaseResponses: releaseResponses.slice(0, 300)
    },
    null,
    2
  ),
  'utf8'
)

await browser.close()

if (state.hasRuntimeErrorText || consoleErrors.length > 0 || pageErrors.length > 0) {
  throw new Error(`Website latest release verification failed: ${JSON.stringify({ state, consoleErrors, pageErrors })}`)
}
