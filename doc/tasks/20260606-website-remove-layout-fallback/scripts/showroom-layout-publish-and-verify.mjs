import assert from "node:assert/strict"
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { chromium } from "playwright"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const taskDir = path.resolve(__dirname, "..")
const artifactDir = path.resolve(taskDir, "artifacts", "showroom-layout-verify")

const config = {
  adminBaseUrl: (process.env.SHOWROOM_ADMIN_BASE_URL || "http://127.0.0.1:8081").replace(/\/+$/, ""),
  websiteBaseUrl: (process.env.SHOWROOM_WEBSITE_BASE_URL || "http://127.0.0.1:4173").replace(/\/+$/, ""),
  backendBaseUrl: (process.env.SHOWROOM_BACKEND_BASE_URL || "http://127.0.0.1:48081").replace(/\/+$/, ""),
  tenant: process.env.SHOWROOM_TENANT || "测试租户",
  username: process.env.SHOWROOM_USERNAME || "aoteman",
  password: process.env.SHOWROOM_PASSWORD || "admin123",
  siteKey: process.env.SHOWROOM_SITE_KEY || "yingtai-showroom",
  stage: process.env.SHOWROOM_STAGE || "TEST",
  targetHallName: process.env.SHOWROOM_TARGET_HALL_NAME || "外周介植入展柜",
  headed: process.env.SHOWROOM_HEADED === "1",
  saveLayouts: process.env.SHOWROOM_SAVE_LAYOUTS !== "0",
  publish: process.env.SHOWROOM_PUBLISH !== "0",
  inspectOnly: process.env.SHOWROOM_INSPECT_ONLY === "1",
  readinessOnly: process.env.SHOWROOM_READINESS_ONLY === "1",
  fixReadiness: process.env.SHOWROOM_FIX_READINESS === "1",
  fixProductId: Number(process.env.SHOWROOM_FIX_PRODUCT_ID || 252),
  adminApiTimeoutMs: Number(process.env.SHOWROOM_ADMIN_API_TIMEOUT_MS || 300000),
  publishTimeoutMs: Number(process.env.SHOWROOM_PUBLISH_TIMEOUT_MS || 600000),
  websiteReadyTimeoutMs: Number(process.env.SHOWROOM_WEBSITE_READY_TIMEOUT_MS || 300000),
  websiteMaxHallShifts: Number(process.env.SHOWROOM_WEBSITE_MAX_HALL_SHIFTS || 20),
  verifyWebsite: process.env.SHOWROOM_VERIFY_WEBSITE !== "0"
}

const round = (value) => Number(Number(value).toFixed(6))
const approxEqual = (left, right, epsilon = 0.000001) => Math.abs(Number(left) - Number(right)) <= epsilon

async function fillFirstVisible(locator, value, label) {
  const count = await locator.count()
  for (let index = 0; index < count; index += 1) {
    const item = locator.nth(index)
    if (await item.isVisible()) {
      await item.fill(value)
      return
    }
  }
  throw new Error(`No visible input found for ${label}`)
}

async function settle(page) {
  await page.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {})
  await page.waitForTimeout(500)
}

async function login(page) {
  await page.goto(`${config.adminBaseUrl}/login?redirect=/showroom/company`, {
    waitUntil: "domcontentloaded",
    timeout: 60000
  })
  await settle(page)

  if (page.url().includes("/login")) {
    const loginForm = page.locator(".login-form:visible").first()
    const tenantInput = loginForm.locator('.el-select input[role="combobox"]').first()
    if ((await tenantInput.count()) > 0) {
      await tenantInput.click()
      await tenantInput.fill(config.tenant)
      await tenantInput.press("Enter")
    } else {
      await fillFirstVisible(loginForm.locator('input[placeholder="请输入租户名称"]'), config.tenant, "tenant")
    }
    await fillFirstVisible(loginForm.locator('input[placeholder="请输入用户名"]'), config.username, "username")
    await fillFirstVisible(loginForm.locator('input[placeholder="请输入密码"]'), config.password, "password")
    await Promise.all([
      page.waitForResponse(
        (response) => response.url().includes("/admin-api/system/auth/login") && response.status() === 200,
        { timeout: 60000 }
      ),
      loginForm.locator(".el-button--primary").first().click()
    ])
  }

  await page.waitForURL((url) => !url.href.includes("/login"), { timeout: 60000 })
  await settle(page)
}

async function wsCacheGet(page, key) {
  return await page.evaluate((cacheKey) => {
    const raw = window.localStorage.getItem(cacheKey)
    if (!raw) {
      return null
    }
    try {
      const parsed = JSON.parse(raw)
      if (!parsed || typeof parsed !== "object" || !Object.prototype.hasOwnProperty.call(parsed, "v")) {
        return parsed
      }
      return JSON.parse(parsed.v)
    } catch {
      return raw
    }
  }, key)
}

async function getAuthHeaders(page) {
  const accessToken = await wsCacheGet(page, "ACCESS_TOKEN")
  const tenantId = await wsCacheGet(page, "tenantId")
  const visitTenantId = await wsCacheGet(page, "visitTenantId")
  assert.ok(accessToken, "access token is required after browser login")
  assert.ok(tenantId, "tenant id is required after browser login")
  const headers = {
    Authorization: `Bearer ${accessToken}`,
    "tenant-id": String(tenantId),
    "Content-Type": "application/json"
  }
  if (visitTenantId) {
    headers["visit-tenant-id"] = String(visitTenantId)
  }
  return headers
}

async function adminApi(page, method, url, body) {
  const headers = await getAuthHeaders(page)
  const response = await page.request.fetch(`${config.backendBaseUrl}/admin-api${url}`, {
    method,
    headers,
    data: body === undefined ? undefined : JSON.stringify(body),
    timeout: config.adminApiTimeoutMs
  })
  const text = await response.text()
  let payload = null
  try {
    payload = JSON.parse(text)
  } catch {
    throw new Error(`${method} ${url} returned non-JSON body: ${text.slice(0, 200)}`)
  }
  if (!response.ok()) {
    throw new Error(`${method} ${url} returned HTTP ${response.status()}: ${text}`)
  }
  const code = payload?.code
  if (code !== 0 && code !== 200 && code !== undefined) {
    throw new Error(`${method} ${url} returned API code ${code}: ${payload.msg || payload.message || text}`)
  }
  return payload.data
}

async function publicJson(url) {
  const response = await fetch(url)
  const text = await response.text()
  let payload = null
  try {
    payload = JSON.parse(text)
  } catch {
    throw new Error(`GET ${url} returned non-JSON body: ${text.slice(0, 200)}`)
  }
  if (!response.ok) {
    throw new Error(`GET ${url} returned HTTP ${response.status}: ${text}`)
  }
  if (payload?.code !== undefined && payload.code !== 0 && payload.code !== 200) {
    throw new Error(`GET ${url} returned API code ${payload.code}: ${payload.msg || payload.message || text}`)
  }
  return payload?.data ?? payload
}

function normalizeListPayload(payload) {
  if (Array.isArray(payload)) {
    return payload
  }
  if (Array.isArray(payload?.list)) {
    return payload.list
  }
  if (Array.isArray(payload?.records)) {
    return payload.records
  }
  throw new Error("showroom hall page must return a list-like payload")
}

function normalizeHallProducts(hall) {
  const mappings = hall.productMappings || hall.products || []
  assert.ok(Array.isArray(mappings), `hall ${hall.hallName || hall.nameCn || hall.hallCode} mappings must be an array`)
  return mappings
    .map((mapping, index) => ({
      productId: Number(mapping.productId ?? mapping.id),
      productCode: String(mapping.productCode || ""),
      productName: String(mapping.nameCn || mapping.productName || mapping.name || mapping.productCode || ""),
      displayOrder: Number(mapping.displayOrder ?? index + 1),
      layoutX: mapping.layoutX,
      layoutY: mapping.layoutY,
      layoutWidth: mapping.layoutWidth,
      layoutHeight: mapping.layoutHeight
    }))
    .filter((mapping) => Number.isFinite(mapping.productId))
    .sort((left, right) => left.displayOrder - right.displayOrder)
}

function hasCompleteLayout(mapping) {
  return [mapping.layoutX, mapping.layoutY, mapping.layoutWidth, mapping.layoutHeight].every((value) =>
    Number.isFinite(Number(value))
  )
}

function createDefaultLayout(products) {
  if (products.length === 0) {
    return []
  }
  const rows = Math.max(1, Math.floor(Math.sqrt(products.length)))
  const columns = Math.ceil(products.length / rows)
  const blocks = []
  let index = 0
  for (let row = 0; row < rows && index < products.length; row += 1) {
    const remaining = products.length - index
    const rowCount = Math.min(columns, remaining)
    const y = round(row / rows)
    const nextY = round((row + 1) / rows)
    for (let column = 0; column < rowCount; column += 1) {
      const x = round(column / rowCount)
      const nextX = round((column + 1) / rowCount)
      const product = products[index]
      blocks.push({
        productId: product.productId,
        displayOrder: product.displayOrder,
        layoutX: x,
        layoutY: y,
        layoutWidth: round(nextX - x),
        layoutHeight: round(nextY - y)
      })
      index += 1
    }
  }
  return blocks
}

function normalizeLayoutForSave(products) {
  const anyLayout = products.some((product) =>
    [product.layoutX, product.layoutY, product.layoutWidth, product.layoutHeight].some((value) =>
      Number.isFinite(Number(value))
    )
  )
  const allLayout = products.every(hasCompleteLayout)
  if (allLayout) {
    return products.map((product) => ({
      productId: product.productId,
      displayOrder: product.displayOrder,
      layoutX: round(product.layoutX),
      layoutY: round(product.layoutY),
      layoutWidth: round(product.layoutWidth),
      layoutHeight: round(product.layoutHeight)
    }))
  }
  if (anyLayout) {
    throw new Error("partial hall canvas layout is invalid; refusing to synthesize missing rectangles")
  }
  return createDefaultLayout(products)
}

function normalizeHallName(hall) {
  return String(hall.hallName || hall.nameCn || hall.name || hall.displayName || "").trim()
}

function normalizeHallCode(hall) {
  return String(hall.hallCode || hall.code || "").trim()
}

function getHallId(hall) {
  return Number(hall.hallId ?? hall.id)
}

async function loadHalls(page) {
  const payload = await adminApi(page, "GET", "/showroom/hall/page?pageNo=1&pageSize=500&keyword=", undefined)
  return normalizeListPayload(payload)
}

async function loadProducts(page) {
  const products = []
  const pageSize = 20
  for (let pageNo = 1; pageNo <= 100; pageNo += 1) {
    const payload = await adminApi(
      page,
      "GET",
      `/showroom/product/page?pageNo=${pageNo}&pageSize=${pageSize}&keyword=`,
      undefined
    )
    const list = normalizeListPayload(payload)
    products.push(...list)
    const total = Number(payload?.total)
    if (Number.isFinite(total) && products.length >= total) {
      return products
    }
    if (list.length < pageSize) {
      return products
    }
  }
  throw new Error("showroom product page exceeded 100 pages during readiness inspection")
}

async function loadCompanyCurrent(page) {
  return await adminApi(page, "GET", "/showroom/company/current", undefined)
}

function narrationReady(version, expectedSourceRevisionId) {
  return Boolean(
    version &&
      version.live === true &&
      version.status === "PUBLISHED" &&
      version.audioFileId != null &&
      Number(version.audioDurationSeconds) > 0 &&
      (expectedSourceRevisionId == null || Number(version.sourceRevisionId) === Number(expectedSourceRevisionId))
  )
}

async function getLatestNarration(page, targetType, targetId, language) {
  try {
    return await adminApi(
      page,
      "GET",
      `/showroom/narration/get?targetType=${encodeURIComponent(targetType)}&targetId=${encodeURIComponent(
        targetId
      )}&audienceType=PUBLIC&language=${encodeURIComponent(language)}`,
      undefined
    )
  } catch (error) {
    return {
      missing: true,
      error: error instanceof Error ? error.message : String(error)
    }
  }
}

function productRevisionOf(row) {
  return row.displayRevision || row.revision || row
}

function productNameOf(row) {
  const revision = productRevisionOf(row)
  return String(revision.nameCn || revision.nameEn || row.productCode || row.productId || "")
}

function productCodeOf(row) {
  return String(row.productCode || productRevisionOf(row).productCode || "")
}

async function inspectReleaseReadiness(page, saveResults) {
  const [company, halls, products] = await Promise.all([loadCompanyCurrent(page), loadHalls(page), loadProducts(page)])
  const productById = new Map(products.map((product) => [Number(product.productId), product]))
  const mappedProductIds = new Set()
  for (const hall of halls) {
    for (const mapping of normalizeHallProducts(hall)) {
      mappedProductIds.add(Number(mapping.productId))
    }
  }

  const blockers = []
  const companyNarrations = {}
  for (const language of ["ZH", "EN"]) {
    const narration = await getLatestNarration(page, "COMPANY", company.companyId, language)
    companyNarrations[language] = narration
    if (!narrationReady(narration, company.revisionId)) {
      blockers.push({
        type: "COMPANY_NARRATION",
        targetType: "COMPANY",
        targetId: company.companyId,
        language,
        reason: narration.missing
          ? "missing latest narration"
          : "latest narration is not live published audio for current company revision"
      })
    }
  }

  const hallReadiness = []
  for (const hall of halls) {
    const hallId = getHallId(hall)
    const hallItem = {
      hallId,
      hallCode: normalizeHallCode(hall),
      hallName: normalizeHallName(hall),
      productCount: normalizeHallProducts(hall).length,
      narrations: {}
    }
    for (const language of ["ZH", "EN"]) {
      const narration = await getLatestNarration(page, "HALL", hallId, language)
      hallItem.narrations[language] = narration
      if (!narrationReady(narration, hallId)) {
        blockers.push({
          type: "HALL_NARRATION",
          targetType: "HALL",
          targetId: hallId,
          hallCode: hallItem.hallCode,
          hallName: hallItem.hallName,
          language,
          reason: narration.missing
            ? "missing latest narration"
            : "latest narration is not live published audio for current hall"
        })
      }
    }
    hallReadiness.push(hallItem)
  }

  const productReadiness = []
  for (const productId of [...mappedProductIds].sort((left, right) => left - right)) {
    const product = productById.get(productId)
    if (!product) {
      blockers.push({
        type: "PRODUCT_ROW",
        targetType: "PRODUCT",
        targetId: productId,
        reason: "mapped product is missing from product page"
      })
      continue
    }
    const revision = productRevisionOf(product)
    const currentRevisionId = Number(product.currentRevisionId ?? revision.currentRevisionId ?? revision.revisionId)
    const item = {
      productId,
      productCode: productCodeOf(product),
      productName: productNameOf(product),
      currentRevisionId,
      live: Boolean(product.live),
      narrations: {}
    }
    if (!Number.isFinite(currentRevisionId)) {
      blockers.push({
        type: "PRODUCT_REVISION",
        targetType: "PRODUCT",
        targetId: productId,
        productCode: item.productCode,
        reason: "current product revision is missing"
      })
    }
    if (!product.live) {
      blockers.push({
        type: "PRODUCT_LIVE",
        targetType: "PRODUCT",
        targetId: productId,
        productCode: item.productCode,
        reason: "product is not live"
      })
    }
    if (!revision.fields || !String(revision.fields.cover_image || "").trim()) {
      blockers.push({
        type: "PRODUCT_COVER",
        targetType: "PRODUCT",
        targetId: productId,
        productCode: item.productCode,
        reason: "current product revision cover_image is missing"
      })
    }
    for (const language of ["ZH", "EN"]) {
      const narration = await getLatestNarration(page, "PRODUCT", productId, language)
      item.narrations[language] = narration
      if (!narrationReady(narration, currentRevisionId)) {
        blockers.push({
          type: "PRODUCT_NARRATION",
          targetType: "PRODUCT",
          targetId: productId,
          productCode: item.productCode,
          productName: item.productName,
          language,
          reason: narration.missing
            ? "missing latest narration"
            : "latest narration is not live published audio for current product revision"
        })
      }
    }
    productReadiness.push(item)
  }

  const layoutBlockers = []
  for (const hall of saveResults) {
    if (!hall.layout.every((product) => hasCompleteLayout(product))) {
      layoutBlockers.push({
        type: "HALL_LAYOUT",
        hallId: hall.hallId,
        hallCode: hall.hallCode,
        hallName: hall.hallName,
        reason: "hall layout is incomplete"
      })
    }
  }
  blockers.unshift(...layoutBlockers)

  return {
    company,
    companyNarrations,
    hallReadiness,
    productReadiness,
    mappedProductCount: mappedProductIds.size,
    blockerCount: blockers.length,
    blockers
  }
}

async function fixReleaseReadiness(page) {
  const hallBatch = await adminApi(page, "POST", "/showroom/hall/batch-generate-narration-audio", {})
  const productBatch = await adminApi(page, "POST", "/showroom/product/batch-generate-narration-audio", {
    keyword: "product_001",
    lifecycleStage: "",
    incompleteStatus: "",
    approvalStatus: ""
  })
  let directProductNarration = null
  if (productBatch.skippedUnpublishedCount > 0) {
    directProductNarration = await fixProductNarrationForCurrentRevision(page, config.fixProductId)
  }
  return {
    hallBatch,
    productBatch,
    directProductNarration
  }
}

async function fixProductNarrationForCurrentRevision(page, productId) {
  if (!Number.isFinite(productId)) {
    throw new Error("SHOWROOM_FIX_PRODUCT_ID must be a finite product id")
  }
  const payload = await adminApi(
    page,
    "GET",
    `/showroom/product/page?pageNo=1&pageSize=20&productId=${encodeURIComponent(productId)}`,
    undefined
  )
  const product = normalizeListPayload(payload).find((item) => Number(item.productId) === Number(productId))
  if (!product) {
    throw new Error(`product ${productId} was not found before direct narration fix`)
  }
  const revision = productRevisionOf(product)
  const sourceRevisionId = Number(product.currentRevisionId ?? revision.currentRevisionId ?? revision.revisionId)
  if (!Number.isFinite(sourceRevisionId)) {
    throw new Error(`product ${productId} current revision is missing before direct narration fix`)
  }
  const generated = await adminApi(page, "POST", "/showroom/product/generate-narration-audio", {
    productId,
    sourceRevisionId
  })
  const publishedZh = await adminApi(page, "POST", "/showroom/narration/publish", {
    narrationVersionId: generated.zhNarrationVersionId
  })
  const publishedEn = await adminApi(page, "POST", "/showroom/narration/publish", {
    narrationVersionId: generated.enNarrationVersionId
  })
  return {
    productId,
    sourceRevisionId,
    generated,
    publishedZh,
    publishedEn
  }
}

async function saveAllHallCanvasLayouts(page) {
  const halls = await loadHalls(page)
  const saveResults = []
  for (const hall of halls) {
    const hallId = getHallId(hall)
    const products = normalizeHallProducts(hall)
    const layout = normalizeLayoutForSave(products)
    if (config.saveLayouts) {
      await adminApi(page, "PUT", "/showroom/hall/update-canvas-layout", {
        hallId,
        products: layout
      })
    }
    saveResults.push({
      hallId,
      hallCode: normalizeHallCode(hall),
      hallName: normalizeHallName(hall),
      productCount: products.length,
      hadCompleteLayout: products.every(hasCompleteLayout),
      persisted: config.saveLayouts,
      layout
    })
  }
  return saveResults
}

async function publishThroughUi(page) {
  if (!config.publish) {
    return null
  }
  await page.goto(`${config.adminBaseUrl}/showroom/company`, {
    waitUntil: "domcontentloaded",
    timeout: 60000
  })
  await settle(page)
  const publishButton = page.getByRole("button", { name: "手动发布展厅" })
  await publishButton.waitFor({ state: "visible", timeout: 30000 })
  await publishButton.click()
  const confirmButton = page.getByRole("button", { name: "确定" }).or(page.getByRole("button", { name: "确认" }))
  await confirmButton.waitFor({ state: "visible", timeout: 10000 })
  const publishResponsePromise = page.waitForResponse(
    (response) =>
      response.url().includes("/admin-api/showroom/release/publish") &&
      response.request().method() === "POST",
    { timeout: config.publishTimeoutMs }
  )
  await confirmButton.click()
  const publishResponse = await publishResponsePromise
  const text = await publishResponse.text()
  let payload = null
  try {
    payload = JSON.parse(text)
  } catch {
    throw new Error(`manual publish returned non-JSON body: ${text.slice(0, 200)}`)
  }
  if (!publishResponse.ok() || (payload.code !== 0 && payload.code !== 200)) {
    throw new Error(`manual publish failed: HTTP ${publishResponse.status()} ${text}`)
  }
  await settle(page)
  return payload.data
}

async function fetchCurrentReleaseIndex() {
  const scopeBase = `${config.backendBaseUrl}/showroom/sites/${encodeURIComponent(config.siteKey)}/stages/${encodeURIComponent(config.stage)}`
  const current = await publicJson(`${scopeBase}/release/current`)
  assert.ok(current?.releaseId, "current release must include releaseId")
  const manifest = await publicJson(`${scopeBase}/release/${encodeURIComponent(current.releaseId)}/manifest`)
  const rootDocumentId = manifest.rootDocumentId || current.rootDocumentId
  assert.ok(rootDocumentId, "manifest/current release must include root document id")
  const websiteIndex = await publicJson(
    `${scopeBase}/release/${encodeURIComponent(current.releaseId)}/documents/${encodeURIComponent(rootDocumentId)}.json`
  )
  return { current, manifest, websiteIndex }
}

function extractReleaseHall(websiteIndex) {
  const showrooms = websiteIndex.showrooms || websiteIndex.halls || []
  assert.ok(Array.isArray(showrooms), "website-index showrooms must be an array")
  const hall = showrooms.find((item) => normalizeHallName(item) === config.targetHallName)
  assert.ok(hall, `release must contain target hall ${config.targetHallName}`)
  const products = Array.isArray(hall.products) ? hall.products : []
  assert.ok(products.length > 0, `target hall ${config.targetHallName} must contain products`)
  return { hall, products }
}

function extractAdminTarget(saveResults) {
  const target = saveResults.find((hall) => hall.hallName === config.targetHallName)
  assert.ok(target, `admin hall page must contain ${config.targetHallName}`)
  return target
}

function releaseProductsById(products) {
  return new Map(
    products.map((product) => [
      Number(product.productId ?? product.id),
      {
        productId: Number(product.productId ?? product.id),
        productCode: String(product.productCode || ""),
        nameCn: String(product.nameCn || ""),
        layoutX: round(product.layoutX),
        layoutY: round(product.layoutY),
        layoutWidth: round(product.layoutWidth),
        layoutHeight: round(product.layoutHeight)
      }
    ])
  )
}

function compareAdminReleaseLayouts(adminHall, releaseProducts) {
  const byId = releaseProductsById(releaseProducts)
  const mismatches = []
  for (const adminProduct of adminHall.layout) {
    const releaseProduct = byId.get(Number(adminProduct.productId))
    if (!releaseProduct) {
      mismatches.push({ productId: adminProduct.productId, field: "product", admin: "present", release: "missing" })
      continue
    }
    for (const [adminField, releaseField] of [
      ["layoutX", "layoutX"],
      ["layoutY", "layoutY"],
      ["layoutWidth", "layoutWidth"],
      ["layoutHeight", "layoutHeight"]
    ]) {
      if (!approxEqual(adminProduct[adminField], releaseProduct[releaseField])) {
        mismatches.push({
          productId: adminProduct.productId,
          field: adminField,
          admin: adminProduct[adminField],
          release: releaseProduct[releaseField]
        })
      }
    }
  }
  return mismatches
}

async function selectTargetHallOnWebsite(page) {
  await page.goto(config.websiteBaseUrl, { waitUntil: "domcontentloaded", timeout: 60000 })
  await settle(page)
  await page.evaluate(() => window.localStorage.removeItem("medical-kiosk-last-opened-hall"))
  await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 })
  await settle(page)

  let targetVisible = false
  for (let shift = 0; shift <= config.websiteMaxHallShifts; shift += 1) {
    const bodyText = await page.locator("body").innerText({ timeout: config.websiteReadyTimeoutMs })
    assert.ok(!bodyText.includes("KIOSK_PRODUCT_LAYOUT_MISSING"), "Website must not show missing product layout error")
    assert.ok(!bodyText.includes("SHOWROOM_PRODUCT_LAYOUT_MISSING"), "Website must not show missing release layout error")
    if (bodyText.includes(config.targetHallName)) {
      targetVisible = true
      break
    }
    if (shift === config.websiteMaxHallShifts) {
      break
    }
    const nextButton = page.locator('[data-shift-category="1"]').first()
    await nextButton.waitFor({ state: "visible", timeout: config.websiteReadyTimeoutMs })
    await nextButton.click()
    await page.waitForTimeout(1800)
  }
  assert.ok(targetVisible, `Website target hall ${config.targetHallName} must be reachable through showroom navigation`)
  await page.locator("[data-gallery-layout='canvas']").waitFor({ state: "visible", timeout: 30000 })
  await page.locator("[data-product-card]").first().waitFor({ state: "visible", timeout: 30000 })
}

async function extractWebsiteCards(page) {
  return await page.evaluate(() =>
    Array.from(document.querySelectorAll("[data-product-card]")).map((card) => {
      const style = window.getComputedStyle(card)
      const parsePercent = (value) => Number(String(value).replace("%", "")) / 100
      return {
        id: Number(card.getAttribute("data-product-id") || card.dataset.productId || 0),
        label: card.querySelector("[data-product-card-label]")?.textContent?.trim() || "",
        left: Number.parseFloat(style.left),
        top: Number.parseFloat(style.top),
        width: Number.parseFloat(style.width),
        height: Number.parseFloat(style.height),
        styleLeft: card.style.left,
        styleTop: card.style.top,
        styleWidth: card.style.width,
        styleHeight: card.style.height,
        layoutX: parsePercent(card.style.left),
        layoutY: parsePercent(card.style.top),
        layoutWidth: parsePercent(card.style.width),
        layoutHeight: parsePercent(card.style.height)
      }
    })
  )
}

function compareReleaseWebsiteLayouts(releaseProducts, websiteCards) {
  assert.equal(
    websiteCards.length,
    releaseProducts.length,
    "Website product card count must match target release hall product count"
  )
  assert.equal(
    new Set(releaseProducts.map((product) => Number(product.productId))).size,
    releaseProducts.length,
    "Release target hall products must have unique product ids"
  )
  assert.equal(
    new Set(websiteCards.map((card) => Number(card.id))).size,
    websiteCards.length,
    "Website target hall cards must have unique product ids"
  )
  const mismatches = []
  const releaseById = new Map(releaseProducts.map((product) => [Number(product.productId), product]))
  for (const card of websiteCards) {
    const cardProductId = Number(card.id)
    if (!cardProductId) {
      mismatches.push({ label: card.label, field: "productId", website: card.id, release: "required" })
      continue
    }
    const releaseProduct = releaseById.get(cardProductId)
    if (!releaseProduct) {
      mismatches.push({ productId: cardProductId, label: card.label, field: "product", release: "missing" })
      continue
    }
    for (const [cardField, releaseField] of [
      ["layoutX", "layoutX"],
      ["layoutY", "layoutY"],
      ["layoutWidth", "layoutWidth"],
      ["layoutHeight", "layoutHeight"]
    ]) {
      if (!approxEqual(card[cardField], releaseProduct[releaseField])) {
        mismatches.push({
          productId: cardProductId,
          label: card.label,
          field: cardField,
          website: card[cardField],
          release: releaseProduct[releaseField]
        })
      }
    }
  }
  return mismatches
}

async function main() {
  await mkdir(artifactDir, { recursive: true })

  const browser = await chromium.launch({ headless: !config.headed })
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
    locale: "zh-CN"
  })
  const adminPage = await context.newPage()
  const websitePage = await context.newPage()

  try {
    await login(adminPage)
    const headers = await getAuthHeaders(adminPage)
    const saveResults = await saveAllHallCanvasLayouts(adminPage)
    const targetAdminHall = extractAdminTarget(saveResults)
    if (config.fixReadiness) {
      const fixResult = await fixReleaseReadiness(adminPage)
      const readiness = await inspectReleaseReadiness(adminPage, saveResults)
      const evidence = {
        checkedAt: new Date().toISOString(),
        config: {
          adminBaseUrl: config.adminBaseUrl,
          backendBaseUrl: config.backendBaseUrl,
          tenant: config.tenant,
          username: config.username,
          siteKey: config.siteKey,
          stage: config.stage,
          targetHallName: config.targetHallName
        },
        authTenantId: headers["tenant-id"],
        fixResult,
        readiness
      }
      const evidencePath = path.resolve(artifactDir, `release-readiness-fix-${Date.now()}.json`)
      await writeFile(evidencePath, JSON.stringify(evidence, null, 2), "utf8")
      console.log(
        `PASS: attempted release readiness fix for tenant ${config.tenant}; blockers=${readiness.blockerCount}; evidence=${evidencePath}`
      )
      return
    }

    if (config.readinessOnly) {
      const readiness = await inspectReleaseReadiness(adminPage, saveResults)
      const evidence = {
        checkedAt: new Date().toISOString(),
        config: {
          adminBaseUrl: config.adminBaseUrl,
          backendBaseUrl: config.backendBaseUrl,
          tenant: config.tenant,
          username: config.username,
          siteKey: config.siteKey,
          stage: config.stage,
          targetHallName: config.targetHallName
        },
        authTenantId: headers["tenant-id"],
        layoutSummary: {
          halls: saveResults.length,
          persistedHalls: saveResults.filter((hall) => hall.persisted).length,
          targetAdminHall
        },
        readiness
      }
      const evidencePath = path.resolve(artifactDir, `release-readiness-${Date.now()}.json`)
      await writeFile(evidencePath, JSON.stringify(evidence, null, 2), "utf8")
      console.log(
        `PASS: inspected release readiness for tenant ${config.tenant}; mappedProducts=${readiness.mappedProductCount}; blockers=${readiness.blockerCount}; evidence=${evidencePath}`
      )
      return
    }

    if (config.inspectOnly) {
      const evidence = {
        checkedAt: new Date().toISOString(),
        config: {
          adminBaseUrl: config.adminBaseUrl,
          backendBaseUrl: config.backendBaseUrl,
          tenant: config.tenant,
          username: config.username,
          siteKey: config.siteKey,
          stage: config.stage,
          targetHallName: config.targetHallName
        },
        authTenantId: headers["tenant-id"],
        saveResults,
        targetAdminHall
      }
      const evidencePath = path.resolve(artifactDir, `layout-inspect-${Date.now()}.json`)
      await writeFile(evidencePath, JSON.stringify(evidence, null, 2), "utf8")
      console.log(
        `PASS: inspected ${saveResults.length} admin halls for tenant ${config.tenant}; target products=${targetAdminHall.productCount}; evidence=${evidencePath}`
      )
      return
    }

    let publishResult
    try {
      publishResult = await publishThroughUi(adminPage)
    } catch (error) {
      const evidence = {
        checkedAt: new Date().toISOString(),
        config: {
          adminBaseUrl: config.adminBaseUrl,
          backendBaseUrl: config.backendBaseUrl,
          tenant: config.tenant,
          username: config.username,
          siteKey: config.siteKey,
          stage: config.stage,
          targetHallName: config.targetHallName
        },
        authTenantId: headers["tenant-id"],
        saveResults,
        targetAdminHall,
        publishError: error instanceof Error ? error.message : String(error)
      }
      const evidencePath = path.resolve(artifactDir, `publish-failure-${Date.now()}.json`)
      await writeFile(evidencePath, JSON.stringify(evidence, null, 2), "utf8")
      throw new Error(`${error.message}; evidence=${evidencePath}`)
    }
    const releaseData = await fetchCurrentReleaseIndex()
    const targetRelease = extractReleaseHall(releaseData.websiteIndex)

    const adminReleaseMismatches = compareAdminReleaseLayouts(targetAdminHall, targetRelease.products)
    assert.deepEqual(adminReleaseMismatches, [], "release target hall layout must match admin canvas layout")

    let websiteCards = []
    let releaseWebsiteMismatches = []
    if (config.verifyWebsite) {
      await selectTargetHallOnWebsite(websitePage)
      websiteCards = await extractWebsiteCards(websitePage)
      releaseWebsiteMismatches = compareReleaseWebsiteLayouts(targetRelease.products, websiteCards)
      assert.deepEqual(releaseWebsiteMismatches, [], "Website target hall card styles must match release layout")
      await websitePage.screenshot({
        path: path.resolve(artifactDir, "website-target-hall.png"),
        fullPage: true
      })
    }

    const evidence = {
      checkedAt: new Date().toISOString(),
      config: {
        adminBaseUrl: config.adminBaseUrl,
        websiteBaseUrl: config.websiteBaseUrl,
        backendBaseUrl: config.backendBaseUrl,
        tenant: config.tenant,
        username: config.username,
        siteKey: config.siteKey,
        stage: config.stage,
        targetHallName: config.targetHallName
      },
      authTenantId: headers["tenant-id"],
      saveResults,
      targetAdminHall,
      publishResult,
      currentRelease: releaseData.current,
      manifest: {
        releaseId: releaseData.manifest.releaseId,
        rootDocumentId: releaseData.manifest.rootDocumentId,
        documentCount: releaseData.manifest.documents?.length ?? releaseData.manifest.documentCount ?? null
      },
      targetReleaseHall: {
        hallId: targetRelease.hall.hallId ?? targetRelease.hall.id,
        hallCode: targetRelease.hall.hallCode ?? targetRelease.hall.code,
        hallName: normalizeHallName(targetRelease.hall),
        productCount: targetRelease.products.length,
        products: targetRelease.products
      },
      websiteCards,
      adminReleaseMismatches,
      releaseWebsiteMismatches
    }
    const evidencePath = path.resolve(artifactDir, "layout-publish-verify.json")
    await writeFile(evidencePath, JSON.stringify(evidence, null, 2), "utf8")
    console.log(
      `PASS: release ${releaseData.current.releaseId} target hall ${config.targetHallName} products=${targetRelease.products.length} layout matched admin canvas${config.verifyWebsite ? " and Website DOM" : ""}. evidence=${evidencePath}`
    )
  } finally {
    await browser.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
