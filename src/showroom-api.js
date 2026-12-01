export const SHOWROOM_WEBSITE_CONFIG_ENDPOINT =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SHOWROOM_WEBSITE_CONFIG_ENDPOINT) ||
  "/showroom/display/website-config"

export const SHOWROOM_RUNTIME_CLIENT_SETTINGS_ENDPOINT =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SHOWROOM_RUNTIME_CLIENT_SETTINGS_ENDPOINT) ||
  "/showroom/display/runtime-client-settings"

export const SHOWROOM_SITE_KEY =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SHOWROOM_SITE_KEY) || ""

export const SHOWROOM_STAGE =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SHOWROOM_STAGE) || ""

export const RELEASE_CURRENT_ENDPOINT =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_RELEASE_CURRENT_ENDPOINT) || "/showroom/release/current"

export const RELEASE_MANIFEST_BASE =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_RELEASE_MANIFEST_BASE) || "/showroom/release"

export const ASSET_BASE_URL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_ASSET_BASE_URL) || "/showroom/assets"

export const SYNC_CONCURRENCY = Number(
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SYNC_CONCURRENCY) || 4
)

export const MAX_LOCAL_RELEASES = Number(
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_MAX_LOCAL_RELEASES) || 1
)

export const MAX_LOCAL_CACHE_BYTES = Number(
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_MAX_LOCAL_CACHE_BYTES) || 3221225472
)

export const STAGING_TTL_HOURS = Number(
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_STAGING_TTL_HOURS) || 24
)

export const RELEASE_POLL_INTERVAL_MS = Number(
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_RELEASE_POLL_INTERVAL_MS) || 60000
)

const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key)

const isObjectRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value)

const SHOWROOM_STAGES = new Set(["TEST", "PROD"])

const PRODUCT_OWNER_TYPE_FIELD_CODE = "product_owner_type"
const PRODUCT_LICENSE_HOLDER_LABEL_ZH = "持证人"
const PRODUCT_LICENSE_HOLDER_LABEL_EN = "License Holder"
const PRODUCT_LICENSE_HOLDER_VALUE_ZH = "瑛泰医疗"
const PRODUCT_LICENSE_HOLDER_VALUE_EN = "int-medical"
const PRODUCT_LICENSE_HOLDER_VALUE_ALIASES_ZH = new Set(["YINGTAI", "SUBSIDIARY", "盈泰产品", "子公司产品", "瑛泰医疗"])
const PRODUCT_LICENSE_HOLDER_VALUE_ALIASES_EN = new Set([
  "YINGTAI",
  "SUBSIDIARY",
  "Yingtai Product",
  "Subsidiary Product",
  "Yingtai Medical"
])

const firstNonBlankString = (...values) => {
  for (const value of values) {
    if (typeof value === "string" && value.trim() !== "") {
      return value.trim()
    }
  }

  return ""
}

const createShowroomApiError = (code, message, details = {}) => {
  const error = new Error(message)
  error.code = code
  error.details = details
  return error
}

const normalizeScopeString = (value) => (typeof value === "string" ? value.trim() : "")

const normalizeStage = (value) => normalizeScopeString(value).toUpperCase()

export const createShowroomScopeKey = ({ siteKey, stage }) => `${siteKey}::${stage}`

export const resolveShowroomPublicScope = ({
  siteKey = SHOWROOM_SITE_KEY,
  stage = SHOWROOM_STAGE
} = {}) => {
  const normalizedSiteKey = normalizeScopeString(siteKey)
  const normalizedStage = normalizeStage(stage)

  if (!normalizedSiteKey || !normalizedStage) {
    throw createShowroomApiError(
      "SHOWROOM_SITE_SELECTOR_REQUIRED",
      "SHOWROOM_SITE_SELECTOR_REQUIRED: siteKey and stage are required for public showroom requests.",
      {
        siteKey: normalizedSiteKey,
        stage: normalizedStage
      }
    )
  }

  if (!SHOWROOM_STAGES.has(normalizedStage)) {
    throw createShowroomApiError(
      "SHOWROOM_STAGE_INVALID",
      `SHOWROOM_STAGE_INVALID: stage ${normalizedStage} is not supported.`,
      {
        siteKey: normalizedSiteKey,
        stage: normalizedStage
      }
    )
  }

  return {
    siteKey: normalizedSiteKey,
    stage: normalizedStage,
    scopeKey: createShowroomScopeKey({
      siteKey: normalizedSiteKey,
      stage: normalizedStage
    })
  }
}

export const createScopedShowroomRouteOptions = (scope) => {
  const resolvedScope = resolveShowroomPublicScope(scope)
  const scopeBase = `/showroom/sites/${encodeURIComponent(resolvedScope.siteKey)}/stages/${encodeURIComponent(resolvedScope.stage)}`

  return {
    scope: resolvedScope,
    scopeBase,
    currentEndpoint: `${scopeBase}/release/current`,
    manifestBaseUrl: `${scopeBase}/release`,
    assetBaseUrl: `${scopeBase}/assets`
  }
}

const getEndpointPath = (endpoint) => {
  try {
    return new URL(endpoint, "http://showroom.local").pathname
  } catch {
    return ""
  }
}

export const assertEndpointMatchesScope = (endpoint, scope, endpointLabel) => {
  const routeOptions = createScopedShowroomRouteOptions(scope)
  const endpointPath = getEndpointPath(endpoint)

  if (endpointPath !== routeOptions.scopeBase && !endpointPath.startsWith(`${routeOptions.scopeBase}/`)) {
    throw createShowroomApiError(
      "SHOWROOM_RELEASE_SCOPE_MISMATCH",
      `SHOWROOM_RELEASE_SCOPE_MISMATCH: ${endpointLabel} endpoint ${endpoint} is outside ${routeOptions.scopeBase}.`,
      {
        endpoint,
        endpointLabel,
        siteKey: routeOptions.scope.siteKey,
        stage: routeOptions.scope.stage
      }
    )
  }

  return endpoint
}

export const assertPayloadScopeMatches = (payload, scope, payloadLabel) => {
  if (!isObjectRecord(payload)) {
    return
  }

  const resolvedScope = resolveShowroomPublicScope(scope)
  const payloadSiteKey = normalizeScopeString(payload.siteKey)
  const payloadStage = normalizeStage(payload.stage)
  const siteKeyMismatch = payloadSiteKey && payloadSiteKey !== resolvedScope.siteKey
  const stageMismatch = payloadStage && payloadStage !== resolvedScope.stage

  if (!siteKeyMismatch && !stageMismatch) {
    return
  }

  throw createShowroomApiError(
    "SHOWROOM_RELEASE_SCOPE_MISMATCH",
    `SHOWROOM_RELEASE_SCOPE_MISMATCH: ${payloadLabel} returned ${payloadSiteKey || "<missing>"}/${payloadStage || "<missing>"} for ${resolvedScope.siteKey}/${resolvedScope.stage}.`,
    {
      payloadLabel,
      expectedSiteKey: resolvedScope.siteKey,
      expectedStage: resolvedScope.stage,
      actualSiteKey: payloadSiteKey,
      actualStage: payloadStage,
      releaseId: payload.releaseId ?? ""
    }
  )
}

const normalizeBackendEnvelopeCode = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value)
  }

  if (typeof value === "string" && value.trim() !== "") {
    return value.trim()
  }

  return ""
}

const normalizeBackendDetails = (...values) => {
  for (const value of values) {
    if (isObjectRecord(value)) {
      return value
    }
  }

  return {}
}

const parseJsonMaybe = (text) => {
  if (typeof text !== "string" || text.trim() === "") {
    return null
  }

  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export const inspectShowroomBackendPayload = (payload) => {
  if (!isObjectRecord(payload)) {
    return {
      kind: "raw",
      payload
    }
  }

  if (isObjectRecord(payload.error)) {
    const code = normalizeBackendEnvelopeCode(payload.error.code)
    const message = firstNonBlankString(payload.error.message, payload.error.msg, payload.message, payload.msg)
    if (code || message) {
      return {
        kind: "error",
        code,
        message,
        details: normalizeBackendDetails(payload.error.details, payload.details)
      }
    }
  }

  const hasEnvelopeKeys =
    hasOwn(payload, "code") ||
    hasOwn(payload, "success") ||
    hasOwn(payload, "data") ||
    hasOwn(payload, "result") ||
    hasOwn(payload, "msg") ||
    hasOwn(payload, "message")

  if (!hasEnvelopeKeys) {
    return {
      kind: "raw",
      payload
    }
  }

  const code = normalizeBackendEnvelopeCode(payload.code)
  const codeSuccess = code === "" ? null : code === "0"
  const successFlag = typeof payload.success === "boolean" ? payload.success : null
  const innerPayload = payload.data ?? payload.result
  const isSuccess =
    successFlag === true ||
    codeSuccess === true ||
    (innerPayload !== undefined && innerPayload !== null && successFlag !== false && codeSuccess !== false)

  if (isSuccess) {
    if (innerPayload === undefined || innerPayload === null) {
      return {
        kind: "error",
        code: code || "0",
        message: "response payload is missing data."
      }
    }

    return {
      kind: "success",
      payload: innerPayload
    }
  }

  return {
    kind: "error",
    code,
    message: firstNonBlankString(payload.msg, payload.message),
    details: normalizeBackendDetails(payload.details)
  }
}

const createBackendResponseError = (errorPrefix, endpoint, payloadInfo, status) => {
  const code = payloadInfo.code || (typeof status === "number" ? String(status) : "unknown")
  const message =
    payloadInfo.message || (typeof status === "number" ? `request failed with ${status}.` : "unknown error")
  const details = {
    ...(isObjectRecord(payloadInfo.details) ? payloadInfo.details : {}),
    backendCode: code,
    endpoint
  }
  if (typeof status === "number") {
    details.status = status
  }

  return createShowroomApiError(
    code,
    `${errorPrefix}: backend returned code ${code} (${message}) from ${endpoint}.`,
    details
  )
}

const unwrapShowroomBackendPayload = (payload, { endpoint, errorPrefix }) => {
  const inspected = inspectShowroomBackendPayload(payload)
  if (inspected.kind === "error") {
    throw createBackendResponseError(errorPrefix, endpoint, inspected)
  }

  return inspected.payload
}

const requireObject = (value, label) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${label} is required.`)
  }

  return value
}

const requireArray = (value, label) => {
  if (!Array.isArray(value)) {
    throw new Error(`${label} is required.`)
  }

  return value
}

const requireString = (value, label) => {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${label} is required.`)
  }

  return value.trim()
}

const requirePresentString = (value, label) => {
  if (typeof value !== "string") {
    throw new Error(`${label} is required.`)
  }

  return value.trim()
}

const fetchShowroomBackendData = async ({ url, fetchImpl, errorPrefix, init = {} }) => {
  if (typeof fetchImpl !== "function") {
    throw new Error(`${errorPrefix}: fetch implementation is required.`)
  }

  const response = await fetchImpl(url, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init.headers ?? {})
    }
  })

  const payload =
    typeof response.text === "function"
      ? parseJsonMaybe(await response.text())
      : typeof response.json === "function"
        ? await response.json()
        : null

  if (response.ok === false) {
    if (payload) {
      const inspected = inspectShowroomBackendPayload(payload)
      if (inspected.kind === "error") {
        throw createBackendResponseError(errorPrefix, url, inspected, response.status)
      }
    }

    throw new Error(`${errorPrefix}: request failed with ${response.status}.`)
  }

  if (!payload) {
    throw new Error(`${errorPrefix}: response is not valid JSON.`)
  }

  return unwrapShowroomBackendPayload(payload, {
    endpoint: url,
    errorPrefix
  })
}

const readOptionalString = (value, label) => {
  if (value == null) {
    return ""
  }

  if (typeof value !== "string") {
    throw new Error(`${label} must be a string.`)
  }

  return value.trim()
}

const requirePositiveId = (value, label) => {
  if ((typeof value !== "number" || !Number.isFinite(value) || value <= 0) && (typeof value !== "string" || value.trim() === "")) {
    throw new Error(`${label} is required.`)
  }

  return String(value).trim()
}

const requireInteger = (value, label) => {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    throw new Error(`${label} is required.`)
  }

  return value
}

const PRODUCT_LAYOUT_SOURCE_FIELDS = ["layoutX", "layoutY", "layoutWidth", "layoutHeight"]

const hasLayoutValue = (value) => value !== undefined && value !== null && !(typeof value === "string" && value.trim() === "")

const requireLayoutNumber = (value, label, { positive = false } = {}) => {
  const number =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value)
        : Number.NaN

  if (!Number.isFinite(number)) {
    throw new Error(`${label} is required.`)
  }

  if (number < 0 || number > 1) {
    throw new Error(`${label} must be between 0 and 1.`)
  }

  if (positive && number <= 0) {
    throw new Error(`${label} must be greater than 0.`)
  }

  return number
}

const requireCompleteProductLayoutFields = (productObject, label) => {
  const missingLayoutFields = PRODUCT_LAYOUT_SOURCE_FIELDS.filter((field) => !hasLayoutValue(productObject[field]))
  if (missingLayoutFields.length > 0) {
    throw new Error(
      `SHOWROOM_PRODUCT_LAYOUT_MISSING: ${label}.layout requires layoutX, layoutY, layoutWidth, and layoutHeight.`
    )
  }
}

const mapProductLayout = (productObject, label) => {
  requireCompleteProductLayoutFields(productObject, label)

  const layout = {
    x: requireLayoutNumber(productObject.layoutX, `${label}.layoutX`),
    y: requireLayoutNumber(productObject.layoutY, `${label}.layoutY`),
    width: requireLayoutNumber(productObject.layoutWidth, `${label}.layoutWidth`, { positive: true }),
    height: requireLayoutNumber(productObject.layoutHeight, `${label}.layoutHeight`, { positive: true })
  }

  if (layout.x + layout.width > 1 || layout.y + layout.height > 1) {
    throw new Error(`${label}.layout rectangle exceeds bounds.`)
  }

  return layout
}

const normalizeInternalProductLayout = (layout, label) => {
  if (!layout || typeof layout !== "object") {
    throw new Error(`SHOWROOM_PRODUCT_LAYOUT_MISSING: ${label}.layout is required.`)
  }

  const normalizedLayout = {
    x: requireLayoutNumber(layout.x, `${label}.layout.x`),
    y: requireLayoutNumber(layout.y, `${label}.layout.y`),
    width: requireLayoutNumber(layout.width, `${label}.layout.width`, { positive: true }),
    height: requireLayoutNumber(layout.height, `${label}.layout.height`, { positive: true })
  }

  if (normalizedLayout.x + normalizedLayout.width > 1 || normalizedLayout.y + normalizedLayout.height > 1) {
    throw new Error(`${label}.layout rectangle exceeds bounds.`)
  }

  return normalizedLayout
}

const mapBilingualPublicField = (field, label) => {
  const fieldObject = requireObject(field, label)

  return {
    fieldCode: requireString(fieldObject.fieldCode, `${label}.fieldCode`),
    labelZh: requireString(fieldObject.labelZh, `${label}.labelZh`),
    labelEn: requireString(fieldObject.labelEn, `${label}.labelEn`),
    valueZh: requirePresentString(fieldObject.valueZh, `${label}.valueZh`),
    valueEn: requirePresentString(fieldObject.valueEn, `${label}.valueEn`)
  }
}

const normalizeProductLicenseHolderValue = (value, language) => {
  const normalized = value.trim()
  if (normalized === "") {
    return ""
  }
  const aliases = language === "en" ? PRODUCT_LICENSE_HOLDER_VALUE_ALIASES_EN : PRODUCT_LICENSE_HOLDER_VALUE_ALIASES_ZH
  if (aliases.has(normalized)) {
    return language === "en" ? PRODUCT_LICENSE_HOLDER_VALUE_EN : PRODUCT_LICENSE_HOLDER_VALUE_ZH
  }
  return normalized
}

const mapProductBilingualPublicField = (field, label) => {
  const mapped = mapBilingualPublicField(field, label)
  if (mapped.fieldCode !== PRODUCT_OWNER_TYPE_FIELD_CODE) {
    return mapped
  }

  return {
    ...mapped,
    labelZh: PRODUCT_LICENSE_HOLDER_LABEL_ZH,
    labelEn: PRODUCT_LICENSE_HOLDER_LABEL_EN,
    valueZh: normalizeProductLicenseHolderValue(mapped.valueZh, "zh"),
    valueEn: normalizeProductLicenseHolderValue(mapped.valueEn, "en")
  }
}

const mapReleaseAssetRef = (asset, label) => {
  const assetObject = requireObject(asset, label)

  return {
    assetId: requireString(assetObject.assetId, `${label}.assetId`),
    contentHash: requireString(assetObject.contentHash, `${label}.contentHash`),
    mimeType: requireString(assetObject.mimeType, `${label}.mimeType`),
    bytes: requireInteger(assetObject.bytes, `${label}.bytes`)
  }
}

const mapOptionalReleaseAssetRef = (asset, label) => {
  if (asset == null) {
    return null
  }

  return mapReleaseAssetRef(asset, label)
}

const PRODUCT_ATTACHMENT_ASSET_TYPES = new Set(["image", "video", "text"])

const mapProductAttachment = (attachment, label) => {
  const attachmentObject = requireObject(attachment, label)
  const assetType = requireString(attachmentObject.assetType, `${label}.assetType`)
  if (!PRODUCT_ATTACHMENT_ASSET_TYPES.has(assetType)) {
    throw new Error(`${label}.assetType ${assetType} is not supported.`)
  }

  const mapped = {
    assetType,
    fileId: requireString(attachmentObject.fileId, `${label}.fileId`),
    originalName: requireString(attachmentObject.originalName, `${label}.originalName`),
    mimeType: requireString(attachmentObject.mimeType, `${label}.mimeType`),
    bytes: requireInteger(attachmentObject.bytes, `${label}.bytes`),
    displayOrder: requireInteger(attachmentObject.displayOrder, `${label}.displayOrder`)
  }

  const externalUrl = firstNonBlankString(attachmentObject.url, attachmentObject.fileUrl)
  if (externalUrl !== "") {
    const externalMapped = {
      ...mapped,
      url: externalUrl
    }

    const assetId = firstNonBlankString(attachmentObject.assetId)
    const contentHash = firstNonBlankString(attachmentObject.contentHash)
    if (assetId !== "" || contentHash !== "") {
      externalMapped.assetId = requireString(attachmentObject.assetId, `${label}.assetId`)
      externalMapped.contentHash = requireString(attachmentObject.contentHash, `${label}.contentHash`)
    }

    return externalMapped
  }

  return {
    ...mapped,
    assetId: requireString(attachmentObject.assetId, `${label}.assetId`),
    contentHash: requireString(attachmentObject.contentHash, `${label}.contentHash`)
  }
}

const mapOptionalProductAttachments = (attachments, label) => {
  if (attachments == null) {
    return []
  }

  return requireArray(attachments, label).map((attachment, attachmentIndex) =>
    mapProductAttachment(attachment, `${label}[${attachmentIndex}]`)
  )
}

const mapReleaseDocumentEntry = (documentEntry, label) => {
  const documentObject = requireObject(documentEntry, label)
  const kind = requireString(documentObject.kind, `${label}.kind`)
  const mapped = {
    documentId: requireString(documentObject.documentId, `${label}.documentId`),
    kind,
    contentHash: requireString(documentObject.contentHash, `${label}.contentHash`),
    bytes: requireInteger(documentObject.bytes, `${label}.bytes`)
  }

  if (kind === "product-detail") {
    mapped.productId = requirePositiveId(documentObject.productId, `${label}.productId`)
  }

  if (kind === "award-detail") {
    mapped.awardId = requirePositiveId(documentObject.awardId, `${label}.awardId`)
  }

  return mapped
}

const mapShowroomCompany = (company, label) => {
  const companyObject = requireObject(company, label)
  return {
    id: requirePositiveId(companyObject.companyId, `${label}.companyId`),
    name: requireString(companyObject.name, `${label}.name`),
    nameEn: requireString(companyObject.nameEn, `${label}.nameEn`),
    homeImage: requireString(companyObject.homeImageUrl, `${label}.homeImageUrl`),
    subtitleZh: requireString(companyObject.subtitleZh, `${label}.subtitleZh`),
    subtitleEn: requireString(companyObject.subtitleEn, `${label}.subtitleEn`),
    audioZh: requireString(companyObject.audioZhUrl, `${label}.audioZhUrl`),
    audioEn: requireString(companyObject.audioEnUrl, `${label}.audioEnUrl`),
    bilingualPublicFields: requireArray(companyObject.bilingualPublicFields, `${label}.bilingualPublicFields`).map(
      (field, fieldIndex) => mapBilingualPublicField(field, `${label}.bilingualPublicFields[${fieldIndex}]`)
    )
  }
}

const mapShowroomProduct = (product, label) => {
  const productObject = requireObject(product, label)
  return {
    id: requirePositiveId(productObject.productId, `${label}.productId`),
    code: requireString(productObject.productCode, `${label}.productCode`),
    nameCn: requirePresentString(productObject.nameCn, `${label}.nameCn`),
    nameEn: requirePresentString(productObject.nameEn, `${label}.nameEn`),
    incompleteFlag: typeof productObject.incompleteFlag === "boolean" ? productObject.incompleteFlag : false,
    previewImageUrl: requireString(productObject.previewImageUrl, `${label}.previewImageUrl`),
    layout: mapProductLayout(productObject, label),
    subtitleZh: requireString(productObject.subtitleZh, `${label}.subtitleZh`),
    subtitleEn: requireString(productObject.subtitleEn, `${label}.subtitleEn`),
    audioZh: requireString(productObject.audioZhUrl, `${label}.audioZhUrl`),
    audioEn: requireString(productObject.audioEnUrl, `${label}.audioEnUrl`),
    bilingualPublicFields: requireArray(productObject.bilingualPublicFields, `${label}.bilingualPublicFields`).map(
      (field, fieldIndex) => mapProductBilingualPublicField(field, `${label}.bilingualPublicFields[${fieldIndex}]`)
    ),
    attachments: mapOptionalProductAttachments(productObject.attachments, `${label}.attachments`)
  }
}

const mapShowroomMixedItem = (item, label) => {
  const itemObject = requireObject(item, label)
  const itemType = requireString(itemObject.itemType, `${label}.itemType`)
  if (!["PRODUCT", "AWARD"].includes(itemType)) {
    throw new Error(`${label}.itemType must be PRODUCT or AWARD.`)
  }

  const itemId =
    itemType === "PRODUCT"
      ? requirePositiveId(itemObject.productId ?? itemObject.itemId, `${label}.productId`)
      : requirePositiveId(itemObject.awardId ?? itemObject.itemId, `${label}.awardId`)

  return {
    itemType,
    id: itemId,
    code: requireString(itemObject.productCode ?? itemObject.awardCode ?? itemObject.itemCode, `${label}.itemCode`),
    nameCn: requirePresentString(itemObject.nameCn, `${label}.nameCn`),
    nameEn: requirePresentString(itemObject.nameEn, `${label}.nameEn`),
    incompleteFlag: typeof itemObject.incompleteFlag === "boolean" ? itemObject.incompleteFlag : false,
    previewImageUrl: requireString(itemObject.previewImageUrl, `${label}.previewImageUrl`),
    layout: mapProductLayout(itemObject, label),
    subtitleZh: requirePresentString(itemObject.subtitleZh ?? itemObject.descriptionZh ?? "", `${label}.subtitleZh`),
    subtitleEn: requirePresentString(itemObject.subtitleEn ?? itemObject.descriptionEn ?? "", `${label}.subtitleEn`),
    audioZh: readOptionalString(itemObject.audioZhUrl, `${label}.audioZhUrl`),
    audioEn: readOptionalString(itemObject.audioEnUrl, `${label}.audioEnUrl`),
    issuer: readOptionalString(itemObject.issuer, `${label}.issuer`),
    awardDateText: readOptionalString(itemObject.awardDateText, `${label}.awardDateText`),
    bilingualPublicFields:
      itemType === "PRODUCT"
        ? requireArray(itemObject.bilingualPublicFields, `${label}.bilingualPublicFields`).map((field, fieldIndex) =>
            mapProductBilingualPublicField(field, `${label}.bilingualPublicFields[${fieldIndex}]`)
          )
        : [],
    attachments: itemType === "PRODUCT" ? mapOptionalProductAttachments(itemObject.attachments, `${label}.attachments`) : []
  }
}

const mapShowroomList = (showrooms, label) =>
  showrooms.map((showroom, showroomIndex) => {
    const showroomLabel = `${label}[${showroomIndex}]`
    const showroomObject = requireObject(showroom, showroomLabel)
    const items = requireArray(showroomObject.items, `${showroomLabel}.items`)

    return {
      id: requirePositiveId(showroomObject.hallId, `${showroomLabel}.hallId`),
      code: requireString(showroomObject.hallCode, `${showroomLabel}.hallCode`),
      name: requireString(showroomObject.name, `${showroomLabel}.name`),
      nameEn: requireString(showroomObject.nameEn, `${showroomLabel}.nameEn`),
      description: requirePresentString(showroomObject.description, `${showroomLabel}.description`),
      descriptionEn: requirePresentString(showroomObject.descriptionEn, `${showroomLabel}.descriptionEn`),
      previewImageUrl: requireString(showroomObject.previewImageUrl, `${showroomLabel}.previewImageUrl`),
      audioZh: readOptionalString(showroomObject.audioZhUrl, `${showroomLabel}.audioZhUrl`),
      audioEn: readOptionalString(showroomObject.audioEnUrl, `${showroomLabel}.audioEnUrl`),
      products: items.map((item, itemIndex) =>
        mapShowroomMixedItem(item, `${showroomLabel}.items[${itemIndex}]`)
      )
    }
  })

export const mapShowroomWebsiteConfig = (payload) => {
  const data = requireObject(payload, "website-config payload")
  const showrooms = Array.isArray(data.showrooms) ? data.showrooms : []

  return {
    company: mapShowroomCompany(data.company, "company"),
    showrooms: mapShowroomList(showrooms, "showrooms")
  }
}

export const mapReleaseCurrentProbe = (payload) => {
  const probe = requireObject(payload, "release current payload")
  return {
    releaseId: requireString(probe.releaseId, "releaseId"),
    schemaVersion: requireInteger(probe.schemaVersion, "schemaVersion"),
    manifestHash: requireString(probe.manifestHash, "manifestHash"),
    publishedAt: requireString(probe.publishedAt, "publishedAt"),
    rootDocumentId: requireString(probe.rootDocumentId, "rootDocumentId"),
    documentCount: requireInteger(probe.documentCount, "documentCount"),
    assetCount: requireInteger(probe.assetCount, "assetCount"),
    installBytes: requireInteger(probe.installBytes, "installBytes")
  }
}

export const mapReleaseManifest = (payload) => {
  const manifest = requireObject(payload, "release manifest payload")
  return {
    releaseId: requireString(manifest.releaseId, "releaseId"),
    schemaVersion: requireInteger(manifest.schemaVersion, "schemaVersion"),
    manifestHash: requireString(manifest.manifestHash, "manifestHash"),
    publishedAt: requireString(manifest.publishedAt, "publishedAt"),
    rootDocumentId: requireString(manifest.rootDocumentId, "rootDocumentId"),
    documents: requireArray(manifest.documents, "documents").map((documentEntry, index) =>
      mapReleaseDocumentEntry(documentEntry, `documents[${index}]`)
    ),
    assets: requireArray(manifest.assets, "assets").map((asset, index) => {
      const mapped = mapReleaseAssetRef(asset, `assets[${index}]`)
      return {
        ...mapped,
        assetType: requireString(asset.assetType, `assets[${index}].assetType`),
        referencedBy: requireArray(asset.referencedBy, `assets[${index}].referencedBy`).map((value, refIndex) =>
          requireString(value, `assets[${index}].referencedBy[${refIndex}]`)
        )
      }
    })
  }
}

const mapWebsiteIndexDocument = (payload) => {
  const document = requireObject(payload, "release website-index payload")
  const showrooms = requireArray(document.showrooms, "showrooms")
  return {
    documentId: requireString(document.documentId, "documentId"),
    kind: requireString(document.kind, "kind"),
    releaseId: requireString(document.releaseId, "releaseId"),
    contentHash: requireString(document.contentHash, "contentHash"),
    company: {
      companyId: requirePositiveId(document.company?.companyId, "company.companyId"),
      name: requireString(document.company?.name, "company.name"),
      nameEn: requireString(document.company?.nameEn, "company.nameEn"),
      homeImage: mapReleaseAssetRef(document.company?.homeImage, "company.homeImage"),
      subtitleZh: requireString(document.company?.subtitleZh, "company.subtitleZh"),
      subtitleEn: requireString(document.company?.subtitleEn, "company.subtitleEn"),
      audioZh: mapReleaseAssetRef(document.company?.audioZh, "company.audioZh"),
      audioEn: mapReleaseAssetRef(document.company?.audioEn, "company.audioEn"),
      bilingualPublicFields: requireArray(document.company?.bilingualPublicFields, "company.bilingualPublicFields").map(
        (field, index) => mapBilingualPublicField(field, `company.bilingualPublicFields[${index}]`)
      )
    },
    showrooms: showrooms.map((showroom, showroomIndex) => {
      const showroomLabel = `showrooms[${showroomIndex}]`
      const showroomObject = requireObject(showroom, showroomLabel)
      const showroomItems = resolveWebsiteIndexShowroomItems(showroomObject, showroomLabel)

      return {
        hallId: requirePositiveId(showroomObject.hallId, `${showroomLabel}.hallId`),
        hallCode: requireString(showroomObject.hallCode, `${showroomLabel}.hallCode`),
        name: requireString(showroomObject.name, `${showroomLabel}.name`),
        nameEn: requireString(showroomObject.nameEn, `${showroomLabel}.nameEn`),
        description: requirePresentString(showroomObject.description, `${showroomLabel}.description`),
        descriptionEn: requirePresentString(showroomObject.descriptionEn, `${showroomLabel}.descriptionEn`),
        previewImage: mapReleaseAssetRef(showroomObject.previewImage, `${showroomLabel}.previewImage`),
        audioZh: mapOptionalReleaseAssetRef(showroomObject.audioZh, `${showroomLabel}.audioZh`),
        audioEn: mapOptionalReleaseAssetRef(showroomObject.audioEn, `${showroomLabel}.audioEn`),
        items: showroomItems.map((item, itemIndex) => {
          const itemLabel = `${showroomLabel}.${item.collectionName}[${itemIndex}]`
          const itemObject = requireObject(item, itemLabel)
          const itemType = item.defaultItemType || requireString(itemObject.itemType, `${itemLabel}.itemType`)
          if (!["PRODUCT", "AWARD"].includes(itemType)) {
            throw new Error(`${itemLabel}.itemType must be PRODUCT or AWARD.`)
          }
          const layoutSource =
            item.collectionName === "products" && itemType === "PRODUCT"
              ? normalizeWebsiteIndexProductLayoutSource(itemObject, itemIndex, showroomItems.length)
              : itemObject
          const itemId =
            itemType === "PRODUCT"
              ? requirePositiveId(itemObject.productId ?? itemObject.itemId, `${itemLabel}.productId`)
              : requirePositiveId(itemObject.awardId ?? itemObject.itemId, `${itemLabel}.awardId`)

          return {
            itemType,
            itemId,
            itemCode: requireString(itemObject.productCode ?? itemObject.awardCode ?? itemObject.itemCode, `${itemLabel}.itemCode`),
            nameCn: requirePresentString(itemObject.nameCn, `${itemLabel}.nameCn`),
            nameEn: requirePresentString(itemObject.nameEn, `${itemLabel}.nameEn`),
            incompleteFlag: typeof itemObject.incompleteFlag === "boolean" ? itemObject.incompleteFlag : false,
            issuer: readOptionalString(itemObject.issuer, `${itemLabel}.issuer`),
            awardDateText: readOptionalString(itemObject.awardDateText, `${itemLabel}.awardDateText`),
            previewImage: mapReleaseAssetRef(itemObject.previewImage, `${itemLabel}.previewImage`),
            layout: mapProductLayout(layoutSource, itemLabel),
            detailDocumentId: requireString(itemObject.detailDocumentId, `${itemLabel}.detailDocumentId`)
          }
        })
      }
    })
  }
}

const resolveWebsiteIndexShowroomItems = (showroomObject, showroomLabel) => {
  if (Array.isArray(showroomObject.items)) {
    return showroomObject.items.map((item) => ({
      ...requireObject(item, `${showroomLabel}.items[]`),
      collectionName: "items",
      defaultItemType: ""
    }))
  }

  if (Array.isArray(showroomObject.products)) {
    return showroomObject.products.map((product) => ({
      ...requireObject(product, `${showroomLabel}.products[]`),
      collectionName: "products",
      defaultItemType: "PRODUCT"
    }))
  }

  throw new Error(`${showroomLabel}.items or ${showroomLabel}.products is required.`)
}

const createSequentialProductLayout = (index, total) => {
  const columns = Math.min(6, Math.max(1, Math.ceil(Math.sqrt(total))))
  const rows = Math.max(1, Math.ceil(total / columns))
  const column = index % columns
  const row = Math.floor(index / columns)

  return {
    layoutX: column / columns,
    layoutY: row / rows,
    layoutWidth: 1 / columns,
    layoutHeight: 1 / rows
  }
}

const normalizeWebsiteIndexProductLayoutSource = (productObject, productIndex, productCount) => {
  const hasAnyLayoutField = PRODUCT_LAYOUT_SOURCE_FIELDS.some((field) => hasLayoutValue(productObject[field]))
  if (hasAnyLayoutField) {
    return productObject
  }

  return {
    ...productObject,
    ...createSequentialProductLayout(productIndex, productCount)
  }
}

const mapProductDetailDocument = (payload) => {
  const document = requireObject(payload, "product detail payload")

  return {
    documentId: requireString(document.documentId, "documentId"),
    kind: requireString(document.kind, "kind"),
    releaseId: requireString(document.releaseId, "releaseId"),
    contentHash: requireString(document.contentHash, "contentHash"),
    productId: requirePositiveId(document.productId, "productId"),
    subtitleZh: requireString(document.subtitleZh, "subtitleZh"),
    subtitleEn: requireString(document.subtitleEn, "subtitleEn"),
    audioZh: mapReleaseAssetRef(document.audioZh, "audioZh"),
    audioEn: mapReleaseAssetRef(document.audioEn, "audioEn"),
    bilingualPublicFields: requireArray(document.bilingualPublicFields, "bilingualPublicFields").map((field, index) =>
      mapProductBilingualPublicField(field, `bilingualPublicFields[${index}]`)
    ),
    attachments: mapOptionalProductAttachments(document.attachments, "attachments")
  }
}

const mapAwardDetailDocument = (payload) => {
  const document = requireObject(payload, "award detail payload")

  return {
    documentId: requireString(document.documentId, "documentId"),
    kind: requireString(document.kind, "kind"),
    releaseId: requireString(document.releaseId, "releaseId"),
    contentHash: requireString(document.contentHash, "contentHash"),
    awardId: requirePositiveId(document.awardId, "awardId"),
    nameCn: requirePresentString(document.nameCn, "nameCn"),
    nameEn: requirePresentString(document.nameEn, "nameEn"),
    descriptionZh: requirePresentString(document.descriptionZh, "descriptionZh"),
    descriptionEn: requirePresentString(document.descriptionEn, "descriptionEn"),
    issuer: requirePresentString(document.issuer, "issuer"),
    awardDateText: requirePresentString(document.awardDateText, "awardDateText"),
    audioZh: mapOptionalReleaseAssetRef(document.audioZh, "audioZh"),
    audioEn: mapOptionalReleaseAssetRef(document.audioEn, "audioEn")
  }
}

export const mapReleaseDocumentPayload = (payload) => {
  const document = requireObject(payload, "release document payload")
  const kind = requireString(document.kind, "kind")

  if (kind === "website-index") {
    return mapWebsiteIndexDocument(payload)
  }

  if (kind === "product-detail") {
    return mapProductDetailDocument(payload)
  }

  if (kind === "award-detail") {
    return mapAwardDetailDocument(payload)
  }

  throw new Error(`kind ${kind} is not supported.`)
}

const resolveAssetUrl = async (asset, assetUrlResolver, label) => {
  const assetRef = mapReleaseAssetRef(asset, label)
  const resolved = await assetUrlResolver(assetRef)
  return requireString(resolved, `asset url for ${assetRef.assetId}`)
}

const resolveOptionalAssetUrl = async (asset, assetUrlResolver, label) =>
  asset == null ? "" : resolveAssetUrl(asset, assetUrlResolver, label)

const resolveProductAttachment = async (attachment, assetUrlResolver, label, attachmentUrlResolver) => {
  const mapped = mapProductAttachment(attachment, label)
  if (attachmentUrlResolver) return { ...mapped, url: await attachmentUrlResolver(mapped) }
  if (mapped.url) {
    return mapped
  }

  return {
    ...mapped,
    url: await resolveAssetUrl(mapped, assetUrlResolver, label)
  }
}

const resolveOptionalProductAttachments = async (attachments, assetUrlResolver, label, attachmentUrlResolver) => {
  if (attachments == null) {
    return []
  }

  const mapped = []
  for (const [attachmentIndex, attachment] of requireArray(attachments, label).entries()) {
    mapped.push(await resolveProductAttachment(attachment, assetUrlResolver, `${label}[${attachmentIndex}]`, attachmentUrlResolver))
  }

  return mapped
}

export const mapInstalledReleaseDocumentsToShowroomConfig = async ({
  websiteIndex,
  productDetails,
  assetUrlResolver,
  attachmentUrlResolver
}) => {
  if (typeof assetUrlResolver !== "function") {
    throw new Error("assetUrlResolver is required.")
  }

  const company = {
    id: websiteIndex.company.companyId,
    name: websiteIndex.company.name,
    nameEn: websiteIndex.company.nameEn,
    homeImage: await resolveAssetUrl(websiteIndex.company.homeImage, assetUrlResolver, "company.homeImage"),
    subtitleZh: websiteIndex.company.subtitleZh,
    subtitleEn: websiteIndex.company.subtitleEn,
    audioZh: await resolveAssetUrl(websiteIndex.company.audioZh, assetUrlResolver, "company.audioZh"),
    audioEn: await resolveAssetUrl(websiteIndex.company.audioEn, assetUrlResolver, "company.audioEn"),
    bilingualPublicFields: websiteIndex.company.bilingualPublicFields
  }

  const showrooms = []

  for (const showroom of websiteIndex.showrooms) {
    const mappedItems = []
    const showroomItems = requireArray(showroom.items, `showrooms[${showrooms.length}].items`)

    for (const item of showroomItems) {
      const detail = productDetails[item.detailDocumentId]
      if (!detail) {
        throw new Error(`${item.itemType.toLowerCase()} detail ${item.detailDocumentId} is required.`)
      }

      if (item.itemType === "PRODUCT") {
        mappedItems.push({
          itemType: "PRODUCT",
          id: item.itemId,
          code: item.itemCode,
          nameCn: item.nameCn,
          nameEn: item.nameEn,
          incompleteFlag: item.incompleteFlag,
          previewImageUrl: await resolveAssetUrl(item.previewImage, assetUrlResolver, `${item.detailDocumentId}.previewImage`),
          layout: item.layout,
          subtitleZh: detail.subtitleZh,
          subtitleEn: detail.subtitleEn,
          audioZh: await resolveAssetUrl(detail.audioZh, assetUrlResolver, `${item.detailDocumentId}.audioZh`),
          audioEn: await resolveAssetUrl(detail.audioEn, assetUrlResolver, `${item.detailDocumentId}.audioEn`),
          issuer: "",
          awardDateText: "",
          bilingualPublicFields: requireArray(
            detail.bilingualPublicFields,
            `${item.detailDocumentId}.bilingualPublicFields`
          ).map((field, fieldIndex) =>
            mapProductBilingualPublicField(field, `${item.detailDocumentId}.bilingualPublicFields[${fieldIndex}]`)
          ),
          attachments: await resolveOptionalProductAttachments(
            detail.attachments,
            assetUrlResolver,
            `${item.detailDocumentId}.attachments`,
            attachmentUrlResolver
          )
        })
        continue
      }

      mappedItems.push({
        itemType: "AWARD",
        id: item.itemId,
        code: item.itemCode,
        nameCn: item.nameCn,
        nameEn: item.nameEn,
        incompleteFlag: item.incompleteFlag,
        previewImageUrl: await resolveAssetUrl(item.previewImage, assetUrlResolver, `${item.detailDocumentId}.previewImage`),
        layout: item.layout,
        subtitleZh: detail.descriptionZh,
        subtitleEn: detail.descriptionEn,
        audioZh: await resolveOptionalAssetUrl(detail.audioZh, assetUrlResolver, `${item.detailDocumentId}.audioZh`),
        audioEn: await resolveOptionalAssetUrl(detail.audioEn, assetUrlResolver, `${item.detailDocumentId}.audioEn`),
        issuer: detail.issuer,
        awardDateText: detail.awardDateText,
        bilingualPublicFields: [],
        attachments: []
      })
    }

    showrooms.push({
      id: showroom.hallId,
      code: showroom.hallCode,
      name: showroom.name,
      nameEn: showroom.nameEn,
      description: showroom.description,
      descriptionEn: showroom.descriptionEn,
      previewImageUrl: await resolveAssetUrl(showroom.previewImage, assetUrlResolver, `${showroom.hallCode}.previewImage`),
      audioZh: await resolveOptionalAssetUrl(showroom.audioZh, assetUrlResolver, `${showroom.hallCode}.audioZh`),
      audioEn: await resolveOptionalAssetUrl(showroom.audioEn, assetUrlResolver, `${showroom.hallCode}.audioEn`),
      products: mappedItems
    })
  }

  return {
    company,
    showrooms
  }
}

const mapShowroomConfigToWebsiteConfigPayload = (config) => ({
  company: {
    companyId: config.company.id,
    name: config.company.name,
    nameEn: config.company.nameEn,
    homeImageUrl: config.company.homeImage,
    subtitleZh: config.company.subtitleZh,
    subtitleEn: config.company.subtitleEn,
    audioZhUrl: config.company.audioZh,
    audioEnUrl: config.company.audioEn,
    bilingualPublicFields: config.company.bilingualPublicFields
  },
  showrooms: config.showrooms.map((showroom, showroomIndex) => ({
    hallId: showroom.id,
    hallCode: showroom.code,
    name: showroom.name,
    nameEn: showroom.nameEn,
    description: showroom.description,
    descriptionEn: showroom.descriptionEn,
    previewImageUrl: showroom.previewImageUrl,
    audioZhUrl: showroom.audioZh,
    audioEnUrl: showroom.audioEn,
    items: showroom.products.map((product, productIndex) => {
      const layout = normalizeInternalProductLayout(
        product.layout,
        `showrooms[${showroomIndex}].products[${productIndex}]`
      )
      return {
        itemType: product.itemType ?? "PRODUCT",
        itemId: product.id,
        itemCode: product.code,
        productId: product.id,
        productCode: product.code,
        nameCn: product.nameCn,
        nameEn: product.nameEn,
        incompleteFlag: product.incompleteFlag,
        previewImageUrl: product.previewImageUrl,
        layoutX: layout.x,
        layoutY: layout.y,
        layoutWidth: layout.width,
        layoutHeight: layout.height,
        subtitleZh: product.subtitleZh,
        subtitleEn: product.subtitleEn,
        audioZhUrl: product.audioZh,
        audioEnUrl: product.audioEn,
        issuer: product.issuer ?? "",
        awardDateText: product.awardDateText ?? "",
        bilingualPublicFields: product.bilingualPublicFields,
        attachments: product.attachments
      }
    })
  }))
})

export const createManifestIntegrityPayload = (manifest) =>
  JSON.stringify({
    releaseId: manifest.releaseId,
    schemaVersion: manifest.schemaVersion,
    publishedAt: manifest.publishedAt,
    rootDocumentId: manifest.rootDocumentId,
    documents: manifest.documents,
    assets: manifest.assets
  })

export const createDocumentIntegrityPayload = (document) => {
  if (document.kind === "website-index") {
    return JSON.stringify({
      documentId: document.documentId,
      kind: document.kind,
      releaseId: document.releaseId,
      company: document.company,
      showrooms: document.showrooms
    })
  }

  if (document.kind === "product-detail") {
    return JSON.stringify({
      documentId: document.documentId,
      kind: document.kind,
      releaseId: document.releaseId,
      productId: document.productId,
      subtitleZh: document.subtitleZh,
      subtitleEn: document.subtitleEn,
      audioZh: document.audioZh,
      audioEn: document.audioEn,
      bilingualPublicFields: document.bilingualPublicFields,
      attachments: document.attachments
    })
  }

  if (document.kind === "award-detail") {
    return JSON.stringify({
      documentId: document.documentId,
      kind: document.kind,
      releaseId: document.releaseId,
      awardId: document.awardId,
      nameCn: document.nameCn,
      nameEn: document.nameEn,
      descriptionZh: document.descriptionZh,
      descriptionEn: document.descriptionEn,
      issuer: document.issuer,
      awardDateText: document.awardDateText,
      audioZh: document.audioZh,
      audioEn: document.audioEn
    })
  }

  throw new Error(`kind ${document.kind} is not supported.`)
}

export const buildReleaseManifestUrl = (releaseId, { manifestBaseUrl = RELEASE_MANIFEST_BASE } = {}) =>
  `${manifestBaseUrl.replace(/\/+$/, "")}/${encodeURIComponent(releaseId)}/manifest`

export const buildReleaseDocumentUrl = (releaseId, documentId, { manifestBaseUrl = RELEASE_MANIFEST_BASE } = {}) =>
  `${manifestBaseUrl.replace(/\/+$/, "")}/${encodeURIComponent(releaseId)}/documents/${encodeURIComponent(documentId)}.json`

export const buildReleaseAssetUrl = (assetId, contentHash, { assetBaseUrl = ASSET_BASE_URL } = {}) =>
  `${assetBaseUrl.replace(/\/+$/, "")}/${encodeURIComponent(assetId)}/${encodeURIComponent(contentHash)}`

const textEncoder = new TextEncoder()

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4,
  0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe,
  0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f,
  0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7,
  0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc,
  0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116,
  0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7,
  0xc67178f2
])

const rotateRight32 = (value, bits) => (value >>> bits) | (value << (32 - bits))

const createSha256HexPortable = (bytes) => {
  const bitLength = bytes.length * 8
  const paddedLength = Math.ceil((bytes.length + 9) / 64) * 64
  const padded = new Uint8Array(paddedLength)
  padded.set(bytes)
  padded[bytes.length] = 0x80

  const view = new DataView(padded.buffer)
  view.setUint32(paddedLength - 8, Math.floor(bitLength / 0x100000000), false)
  view.setUint32(paddedLength - 4, bitLength >>> 0, false)

  let h0 = 0x6a09e667
  let h1 = 0xbb67ae85
  let h2 = 0x3c6ef372
  let h3 = 0xa54ff53a
  let h4 = 0x510e527f
  let h5 = 0x9b05688c
  let h6 = 0x1f83d9ab
  let h7 = 0x5be0cd19
  const words = new Uint32Array(64)

  for (let offset = 0; offset < paddedLength; offset += 64) {
    for (let index = 0; index < 16; index += 1) {
      words[index] = view.getUint32(offset + index * 4, false)
    }
    for (let index = 16; index < 64; index += 1) {
      const s0 =
        rotateRight32(words[index - 15], 7) ^
        rotateRight32(words[index - 15], 18) ^
        (words[index - 15] >>> 3)
      const s1 =
        rotateRight32(words[index - 2], 17) ^
        rotateRight32(words[index - 2], 19) ^
        (words[index - 2] >>> 10)
      words[index] = (words[index - 16] + s0 + words[index - 7] + s1) >>> 0
    }

    let a = h0
    let b = h1
    let c = h2
    let d = h3
    let e = h4
    let f = h5
    let g = h6
    let h = h7

    for (let index = 0; index < 64; index += 1) {
      const s1 = rotateRight32(e, 6) ^ rotateRight32(e, 11) ^ rotateRight32(e, 25)
      const ch = (e & f) ^ (~e & g)
      const temp1 = (h + s1 + ch + SHA256_K[index] + words[index]) >>> 0
      const s0 = rotateRight32(a, 2) ^ rotateRight32(a, 13) ^ rotateRight32(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const temp2 = (s0 + maj) >>> 0

      h = g
      g = f
      f = e
      e = (d + temp1) >>> 0
      d = c
      c = b
      b = a
      a = (temp1 + temp2) >>> 0
    }

    h0 = (h0 + a) >>> 0
    h1 = (h1 + b) >>> 0
    h2 = (h2 + c) >>> 0
    h3 = (h3 + d) >>> 0
    h4 = (h4 + e) >>> 0
    h5 = (h5 + f) >>> 0
    h6 = (h6 + g) >>> 0
    h7 = (h7 + h) >>> 0
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((value) => value.toString(16).padStart(8, "0"))
    .join("")
}

const normalizeHashInput = (input) => {
  if (typeof input === "string") {
    return textEncoder.encode(input)
  }

  if (input instanceof Uint8Array) {
    return input
  }

  if (input instanceof ArrayBuffer) {
    return new Uint8Array(input)
  }

  if (ArrayBuffer.isView(input)) {
    return new Uint8Array(input.buffer, input.byteOffset, input.byteLength)
  }

  throw new Error("Hash input must be a string, ArrayBuffer, or Uint8Array.")
}

export const createSha256Hex = async (input) => {
  const bytes = normalizeHashInput(input)

  if (globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes)
    return Array.from(new Uint8Array(digest), (value) => value.toString(16).padStart(2, "0")).join("")
  }

  return createSha256HexPortable(bytes)
}

export const fetchShowroomWebsiteConfigPayload = async ({
  siteKey = SHOWROOM_SITE_KEY,
  stage = SHOWROOM_STAGE,
  endpoint,
  currentEndpoint,
  manifestBaseUrl,
  assetBaseUrl,
  fetchImpl = globalThis.fetch
} = {}) => {
  if (typeof fetchImpl !== "function") {
    throw new Error("SHOWROOM_WEBSITE_CONFIG_UNAVAILABLE: fetch implementation is required.")
  }

  const scope = resolveShowroomPublicScope({ siteKey, stage })
  const routeOptions = createScopedShowroomRouteOptions(scope)
  const resolvedCurrentEndpoint = currentEndpoint ?? endpoint ?? routeOptions.currentEndpoint
  const resolvedManifestBaseUrl = manifestBaseUrl ?? routeOptions.manifestBaseUrl
  const resolvedAssetBaseUrl = assetBaseUrl ?? routeOptions.assetBaseUrl
  assertEndpointMatchesScope(resolvedCurrentEndpoint, scope, "release/current")
  assertEndpointMatchesScope(resolvedManifestBaseUrl, scope, "release manifest")
  assertEndpointMatchesScope(resolvedAssetBaseUrl, scope, "release asset")

  const fetchJsonPayload = async (url, errorPrefix) => {
    const response = await fetchImpl(url, {
      headers: {
        Accept: "application/json"
      }
    })

    const payload =
      typeof response.text === "function"
        ? parseJsonMaybe(await response.text())
        : typeof response.json === "function"
          ? await response.json()
          : null

    if (response.ok === false) {
      if (payload) {
        const inspected = inspectShowroomBackendPayload(payload)
        if (inspected.kind === "error") {
          throw createBackendResponseError(errorPrefix, url, inspected, response.status)
        }
      }

      throw new Error(`${errorPrefix}: request failed with ${response.status}.`)
    }

    if (!payload) {
      throw new Error(`${errorPrefix}: response is not valid JSON.`)
    }

    return unwrapShowroomBackendPayload(payload, {
      endpoint: url,
      errorPrefix
    })
  }

  const currentPayload = await fetchJsonPayload(resolvedCurrentEndpoint, "SHOWROOM_RELEASE_CURRENT_UNAVAILABLE")
  assertPayloadScopeMatches(currentPayload, scope, "release current payload")
  const current = mapReleaseCurrentProbe(currentPayload)

  const manifestUrl = buildReleaseManifestUrl(current.releaseId, {
    manifestBaseUrl: resolvedManifestBaseUrl
  })
  const manifestPayload = await fetchJsonPayload(manifestUrl, "SHOWROOM_RELEASE_MANIFEST_UNAVAILABLE")
  assertPayloadScopeMatches(manifestPayload, scope, "release manifest payload")
  const manifest = mapReleaseManifest(manifestPayload)

  if (manifest.releaseId !== current.releaseId) {
    throw createShowroomApiError(
      "SHOWROOM_RELEASE_SCOPE_MISMATCH",
      `SHOWROOM_RELEASE_SCOPE_MISMATCH: manifest returned release ${manifest.releaseId} for ${current.releaseId}.`,
      {
        releaseId: current.releaseId,
        actualReleaseId: manifest.releaseId,
        siteKey: scope.siteKey,
        stage: scope.stage
      }
    )
  }

  if (manifest.manifestHash !== current.manifestHash) {
    throw createShowroomApiError(
      "SHOWROOM_RELEASE_MANIFEST_HASH_MISMATCH",
      "SHOWROOM_RELEASE_MANIFEST_HASH_MISMATCH: manifest hash does not match current release.",
      {
        releaseId: current.releaseId,
        expectedHash: current.manifestHash,
        actualHash: manifest.manifestHash,
        siteKey: scope.siteKey,
        stage: scope.stage
      }
    )
  }

  const documents = {}
  for (const documentEntry of manifest.documents) {
    const documentUrl = buildReleaseDocumentUrl(current.releaseId, documentEntry.documentId, {
      manifestBaseUrl: resolvedManifestBaseUrl
    })
    const documentPayload = await fetchJsonPayload(documentUrl, "SHOWROOM_RELEASE_DOCUMENT_UNAVAILABLE")
    assertPayloadScopeMatches(documentPayload, scope, "release document payload")
    const documentHash = await createSha256Hex(createDocumentIntegrityPayload(documentPayload))
    if (documentHash !== documentEntry.contentHash) {
      throw createShowroomApiError(
        "SHOWROOM_RELEASE_DOCUMENT_HASH_MISMATCH",
        `SHOWROOM_RELEASE_DOCUMENT_HASH_MISMATCH: ${documentEntry.documentId} content hash does not match manifest.`,
        {
          releaseId: current.releaseId,
          documentId: documentEntry.documentId,
          expectedHash: documentEntry.contentHash,
          actualHash: documentHash,
          siteKey: scope.siteKey,
          stage: scope.stage
        }
      )
    }

    documents[documentEntry.documentId] = mapReleaseDocumentPayload(documentPayload)
  }

  const websiteIndex = documents[manifest.rootDocumentId]
  const productDetails = Object.fromEntries(
    Object.entries(documents).filter(([, document]) => ["product-detail", "award-detail"].includes(document.kind))
  )

  const config = await mapInstalledReleaseDocumentsToShowroomConfig({
    websiteIndex,
    productDetails,
    assetUrlResolver: (asset) => buildReleaseAssetUrl(asset.assetId, asset.contentHash, {
      assetBaseUrl: resolvedAssetBaseUrl
    })
  })

  return mapShowroomConfigToWebsiteConfigPayload(config)
}

export const fetchShowroomWebsiteConfig = async (options) =>
  mapShowroomWebsiteConfig(await fetchShowroomWebsiteConfigPayload(options))

const buildRuntimeClientSettingsUrl = (endpoint, scope) => {
  const query = new URLSearchParams({
    siteKey: scope.siteKey,
    stage: scope.stage
  }).toString()
  return `${endpoint}${String(endpoint).includes("?") ? "&" : "?"}${query}`
}

const mapRuntimeClientSettingsPayload = (payload) => {
  const data = requireObject(payload, "runtime client settings payload")
  const companyDetailSettings = requireObject(data.companyDetailSettings, "companyDetailSettings")
  return {
    companyDetailSettings: {
      productItemHorizontalGap: requireInteger(
        companyDetailSettings.productItemHorizontalGap,
        "companyDetailSettings.productItemHorizontalGap"
      ),
      productItemVerticalGap: requireInteger(
        companyDetailSettings.productItemVerticalGap,
        "companyDetailSettings.productItemVerticalGap"
      )
    }
  }
}

const toRuntimeClientSettingsRequestPayload = ({ siteKey, stage, settings }) => ({
  siteKey,
  stage,
  companyDetailSettings: {
    productItemHorizontalGap: settings?.productItemHorizontalGap,
    productItemVerticalGap: settings?.productItemVerticalGap
  }
})

export const fetchShowroomRuntimeClientSettings = async ({
  siteKey = SHOWROOM_SITE_KEY,
  stage = SHOWROOM_STAGE,
  endpoint = SHOWROOM_RUNTIME_CLIENT_SETTINGS_ENDPOINT,
  fetchImpl = globalThis.fetch
} = {}) => {
  const scope = resolveShowroomPublicScope({ siteKey, stage })
  const payload = await fetchShowroomBackendData({
    url: buildRuntimeClientSettingsUrl(endpoint, scope),
    fetchImpl,
    errorPrefix: "SHOWROOM_RUNTIME_CLIENT_SETTINGS_UNAVAILABLE"
  })
  return mapRuntimeClientSettingsPayload(payload)
}

export const saveShowroomRuntimeClientSettings = async ({
  siteKey = SHOWROOM_SITE_KEY,
  stage = SHOWROOM_STAGE,
  endpoint = SHOWROOM_RUNTIME_CLIENT_SETTINGS_ENDPOINT,
  settings,
  fetchImpl = globalThis.fetch
} = {}) => {
  const scope = resolveShowroomPublicScope({ siteKey, stage })
  const payload = await fetchShowroomBackendData({
    url: endpoint,
    fetchImpl,
    errorPrefix: "SHOWROOM_RUNTIME_CLIENT_SETTINGS_SAVE_FAILED",
    init: {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(
        toRuntimeClientSettingsRequestPayload({
          siteKey: scope.siteKey,
          stage: scope.stage,
          settings
        })
      )
    }
  })
  return mapRuntimeClientSettingsPayload(payload)
}
