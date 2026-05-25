export const SHOWROOM_WEBSITE_CONFIG_ENDPOINT =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_SHOWROOM_WEBSITE_CONFIG_ENDPOINT) ||
  "/showroom/display/website-config"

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
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_MAX_LOCAL_RELEASES) || 2
)

export const MAX_LOCAL_CACHE_BYTES = Number(
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_MAX_LOCAL_CACHE_BYTES) || 1073741824
)

export const STAGING_TTL_HOURS = Number(
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_STAGING_TTL_HOURS) || 24
)

export const RELEASE_POLL_INTERVAL_MS = Number(
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_RELEASE_POLL_INTERVAL_MS) || 60000
)

const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key)

const isObjectRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value)

const PRODUCT_OWNER_TYPE_FIELD_CODE = "product_owner_type"
const PRODUCT_LICENSE_HOLDER_LABEL_ZH = "持证人"
const PRODUCT_LICENSE_HOLDER_LABEL_EN = "License Holder"
const PRODUCT_LICENSE_HOLDER_VALUE_ZH = "瑛泰医疗"
const PRODUCT_LICENSE_HOLDER_VALUE_EN = "Yingtai Medical"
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

const normalizeBackendEnvelopeCode = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value)
  }

  if (typeof value === "string" && value.trim() !== "") {
    return value.trim()
  }

  return ""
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
        message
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
    message: firstNonBlankString(payload.msg, payload.message)
  }
}

const createBackendResponseError = (errorPrefix, endpoint, payloadInfo, status) => {
  const code = payloadInfo.code || (typeof status === "number" ? String(status) : "unknown")
  const message =
    payloadInfo.message || (typeof status === "number" ? `request failed with ${status}.` : "unknown error")
  return new Error(`${errorPrefix}: backend returned code ${code} (${message}) from ${endpoint}.`)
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
    nameCn: requireString(productObject.nameCn, `${label}.nameCn`),
    nameEn: requireString(productObject.nameEn, `${label}.nameEn`),
    incompleteFlag: typeof productObject.incompleteFlag === "boolean" ? productObject.incompleteFlag : false,
    previewImageUrl: requireString(productObject.previewImageUrl, `${label}.previewImageUrl`),
    subtitleZh: requireString(productObject.subtitleZh, `${label}.subtitleZh`),
    subtitleEn: requireString(productObject.subtitleEn, `${label}.subtitleEn`),
    audioZh: requireString(productObject.audioZhUrl, `${label}.audioZhUrl`),
    audioEn: requireString(productObject.audioEnUrl, `${label}.audioEnUrl`),
    bilingualPublicFields: requireArray(productObject.bilingualPublicFields, `${label}.bilingualPublicFields`).map(
      (field, fieldIndex) => mapProductBilingualPublicField(field, `${label}.bilingualPublicFields[${fieldIndex}]`)
    )
  }
}

const mapShowroomList = (showrooms, label) =>
  showrooms.map((showroom, showroomIndex) => {
    const showroomLabel = `${label}[${showroomIndex}]`
    const showroomObject = requireObject(showroom, showroomLabel)
    const products = Array.isArray(showroomObject.products) ? showroomObject.products : []

    return {
      id: requirePositiveId(showroomObject.hallId, `${showroomLabel}.hallId`),
      code: requireString(showroomObject.hallCode, `${showroomLabel}.hallCode`),
      name: requireString(showroomObject.name, `${showroomLabel}.name`),
      nameEn: requireString(showroomObject.nameEn, `${showroomLabel}.nameEn`),
      description: requirePresentString(showroomObject.description, `${showroomLabel}.description`),
      descriptionEn: requirePresentString(showroomObject.descriptionEn, `${showroomLabel}.descriptionEn`),
      previewImageUrl: requireString(showroomObject.previewImageUrl, `${showroomLabel}.previewImageUrl`),
      products: products.map((product, productIndex) => mapShowroomProduct(product, `${showroomLabel}.products[${productIndex}]`))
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

      return {
        hallId: requirePositiveId(showroomObject.hallId, `${showroomLabel}.hallId`),
        hallCode: requireString(showroomObject.hallCode, `${showroomLabel}.hallCode`),
        name: requireString(showroomObject.name, `${showroomLabel}.name`),
        nameEn: requireString(showroomObject.nameEn, `${showroomLabel}.nameEn`),
        description: requirePresentString(showroomObject.description, `${showroomLabel}.description`),
        descriptionEn: requirePresentString(showroomObject.descriptionEn, `${showroomLabel}.descriptionEn`),
        previewImage: mapReleaseAssetRef(showroomObject.previewImage, `${showroomLabel}.previewImage`),
        products: requireArray(showroomObject.products, `${showroomLabel}.products`).map((product, productIndex) => {
          const productLabel = `${showroomLabel}.products[${productIndex}]`
          const productObject = requireObject(product, productLabel)

          return {
            productId: requirePositiveId(productObject.productId, `${productLabel}.productId`),
            productCode: requireString(productObject.productCode, `${productLabel}.productCode`),
            nameCn: requireString(productObject.nameCn, `${productLabel}.nameCn`),
            nameEn: requireString(productObject.nameEn, `${productLabel}.nameEn`),
            incompleteFlag: typeof productObject.incompleteFlag === "boolean" ? productObject.incompleteFlag : false,
            previewImage: mapReleaseAssetRef(productObject.previewImage, `${productLabel}.previewImage`),
            detailDocumentId: requireString(productObject.detailDocumentId, `${productLabel}.detailDocumentId`)
          }
        })
      }
    })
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
    )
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

  throw new Error(`kind ${kind} is not supported.`)
}

const resolveAssetUrl = async (asset, assetUrlResolver) => {
  const resolved = await assetUrlResolver(asset)
  return requireString(resolved, `asset url for ${asset.assetId}`)
}

export const mapInstalledReleaseDocumentsToShowroomConfig = async ({
  websiteIndex,
  productDetails,
  assetUrlResolver
}) => {
  if (typeof assetUrlResolver !== "function") {
    throw new Error("assetUrlResolver is required.")
  }

  const company = {
    id: websiteIndex.company.companyId,
    name: websiteIndex.company.name,
    nameEn: websiteIndex.company.nameEn,
    homeImage: await resolveAssetUrl(websiteIndex.company.homeImage, assetUrlResolver),
    subtitleZh: websiteIndex.company.subtitleZh,
    subtitleEn: websiteIndex.company.subtitleEn,
    audioZh: await resolveAssetUrl(websiteIndex.company.audioZh, assetUrlResolver),
    audioEn: await resolveAssetUrl(websiteIndex.company.audioEn, assetUrlResolver),
    bilingualPublicFields: websiteIndex.company.bilingualPublicFields
  }

  const showrooms = []

  for (const showroom of websiteIndex.showrooms) {
    const mappedProducts = []

    for (const product of showroom.products) {
      const detail = productDetails[product.detailDocumentId]
      if (!detail) {
        throw new Error(`product detail ${product.detailDocumentId} is required.`)
      }

      mappedProducts.push({
        id: product.productId,
        code: product.productCode,
        nameCn: product.nameCn,
        nameEn: product.nameEn,
        incompleteFlag: product.incompleteFlag,
        previewImageUrl: await resolveAssetUrl(product.previewImage, assetUrlResolver),
        subtitleZh: detail.subtitleZh,
        subtitleEn: detail.subtitleEn,
        audioZh: await resolveAssetUrl(detail.audioZh, assetUrlResolver),
        audioEn: await resolveAssetUrl(detail.audioEn, assetUrlResolver),
        bilingualPublicFields: requireArray(
          detail.bilingualPublicFields,
          `${product.detailDocumentId}.bilingualPublicFields`
        ).map((field, fieldIndex) =>
          mapProductBilingualPublicField(field, `${product.detailDocumentId}.bilingualPublicFields[${fieldIndex}]`)
        )
      })
    }

    showrooms.push({
      id: showroom.hallId,
      code: showroom.hallCode,
      name: showroom.name,
      nameEn: showroom.nameEn,
      description: showroom.description,
      descriptionEn: showroom.descriptionEn,
      previewImageUrl: await resolveAssetUrl(showroom.previewImage, assetUrlResolver),
      products: mappedProducts
    })
  }

  return {
    company,
    showrooms
  }
}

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
      bilingualPublicFields: document.bilingualPublicFields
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

  const cryptoModule = await import("node:crypto")
  return cryptoModule.createHash("sha256").update(bytes).digest("hex")
}

export const fetchShowroomWebsiteConfigPayload = async ({
  endpoint = SHOWROOM_WEBSITE_CONFIG_ENDPOINT,
  fetchImpl = globalThis.fetch
} = {}) => {
  if (typeof fetchImpl !== "function") {
    throw new Error("SHOWROOM_WEBSITE_CONFIG_UNAVAILABLE: fetch implementation is required.")
  }

  const response = await fetchImpl(endpoint, {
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

  if (!response.ok) {
    if (payload) {
      const inspected = inspectShowroomBackendPayload(payload)
      if (inspected.kind === "error") {
        throw createBackendResponseError("SHOWROOM_WEBSITE_CONFIG_UNAVAILABLE", endpoint, inspected, response.status)
      }
    }

    throw new Error(`SHOWROOM_WEBSITE_CONFIG_UNAVAILABLE: request failed with ${response.status}.`)
  }

  if (!payload) {
    throw new Error("SHOWROOM_WEBSITE_CONFIG_UNAVAILABLE: response is not valid JSON.")
  }

  return unwrapShowroomBackendPayload(payload, {
    endpoint,
    errorPrefix: "SHOWROOM_WEBSITE_CONFIG_UNAVAILABLE"
  })
}

export const fetchShowroomWebsiteConfig = async (options) =>
  mapShowroomWebsiteConfig(await fetchShowroomWebsiteConfigPayload(options))
