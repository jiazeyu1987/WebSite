import { chromium } from "playwright"
import fs from "node:fs/promises"
import path from "node:path"

const outDir = path.resolve("output/playwright/20260627-showroom-runtime-items-not-iterable")
await fs.mkdir(outDir, { recursive: true })

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
page.setDefaultTimeout(120000)
page.setDefaultNavigationTimeout(120000)

const consoleMessages = []
const pageErrors = []
const failedRequests = []
const responses = []

page.on('console', (msg) => consoleMessages.push({ type: msg.type(), text: msg.text() }))
page.on('pageerror', (error) => pageErrors.push({ message: error.message, stack: error.stack }))
page.on('requestfailed', (request) => failedRequests.push({ url: request.url(), failure: request.failure()?.errorText }))
page.on('response', (response) => {
  const url = response.url()
  if (url.includes("/showroom/sites/") || url.includes("/admin-api/infra/file/")) {
    responses.push({ url, status: response.status() })
  }
})

await page.goto("http://localhost:8083/", { waitUntil: "domcontentloaded" })
await page.waitForTimeout(30000)

const initialState = await page.evaluate(() => ({
  title: document.title,
  url: location.href,
  text: document.body.innerText,
  errorTextVisible: document.body.innerText.includes("showroom.items is not iterable"),
  runtimeHeadingVisible: document.body.innerText.includes("Showroom Runtime"),
  cardCount: document.querySelectorAll("[data-showroom-card], [data-product-card], [data-home-company-entry-card]").length
}))

const activeReleaseId = await page.evaluate(async () => {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open("showroom-release-delivery-v1")
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  try {
    const value = await new Promise((resolve, reject) => {
      const tx = db.transaction(["meta"], "readonly")
      const request = tx.objectStore("meta").get("yingtai-showroom::TEST::active-release-id")
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    return value || ""
  } finally {
    db.close()
  }
})

if (!activeReleaseId) {
  await fs.writeFile(
    path.join(outDir, "showroom-runtime-missing-active-release.json"),
    JSON.stringify({ initialState, consoleMessages, pageErrors, failedRequests, responses }, null, 2),
    "utf8"
  )
  throw new Error(`Expected active release id after first showroom load: ${JSON.stringify(initialState)}`)
}

await page.evaluate(async (releaseId) => {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open("showroom-release-delivery-v1")
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(["documents"], "readwrite")
      const store = tx.objectStore("documents")
      const key = `yingtai-showroom::TEST::${releaseId}::website-index`
      const getRequest = store.get(key)
      getRequest.onsuccess = () => {
        const record = getRequest.result
        if (!record?.document?.showrooms?.[0]) {
          reject(new Error("Expected cached website-index showroom document."))
          return
        }
        delete record.document.showrooms[0].items
        const putRequest = store.put(record)
        putRequest.onerror = () => reject(putRequest.error)
      }
      getRequest.onerror = () => reject(getRequest.error)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
      tx.onabort = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}, activeReleaseId)

await page.goto("http://localhost:8083/", { waitUntil: "domcontentloaded" })
await page.waitForTimeout(15000)

const state = await page.evaluate(() => ({
  title: document.title,
  url: location.href,
  text: document.body.innerText,
  errorTextVisible: document.body.innerText.includes("showroom.items is not iterable"),
  runtimeHeadingVisible: document.body.innerText.includes("Showroom Runtime"),
  cacheCorruptedVisible: document.body.innerText.includes("本地展厅缓存损坏"),
  readyVisible: document.body.innerText.includes("当前运行 release"),
  showroomCardCount: document.querySelectorAll("[data-showroom-card], [data-product-card], [data-home-company-entry-card]").length
}))

await page.screenshot({ path: path.join(outDir, "showroom-runtime-repair.png"), fullPage: true })
await fs.writeFile(
  path.join(outDir, "showroom-runtime-repair.json"),
  JSON.stringify({ activeReleaseId, initialState, state, consoleMessages, pageErrors, failedRequests, responses }, null, 2),
  "utf8"
)

await browser.close()

if (state.errorTextVisible || pageErrors.length > 0 || failedRequests.length > 0) {
  throw new Error(`Expected corrupted cache repair without runtime error: ${JSON.stringify({ state, pageErrors, failedRequests })}`)
}
