import {
  ASSET_BASE_URL,
  MAX_LOCAL_CACHE_BYTES,
  MAX_LOCAL_RELEASES,
  RELEASE_POLL_INTERVAL_MS,
  SHOWROOM_SITE_KEY,
  SHOWROOM_STAGE,
  STAGING_TTL_HOURS,
  SYNC_CONCURRENCY,
  assertEndpointMatchesScope,
  assertPayloadScopeMatches,
  buildReleaseAssetUrl,
  buildReleaseDocumentUrl,
  buildReleaseManifestUrl,
  createScopedShowroomRouteOptions,
  createShowroomScopeKey,
  createSha256Hex,
  createDocumentIntegrityPayload,
  inspectShowroomBackendPayload,
  mapInstalledReleaseDocumentsToShowroomConfig,
  mapReleaseCurrentProbe,
  mapReleaseDocumentPayload,
  mapReleaseManifest,
  resolveShowroomPublicScope
} from "./showroom-api.js"

const RELEASE_DB_NAME = "showroom-release-delivery-v1"
const RELEASE_DB_VERSION = 2
const RELEASE_META_STORE = "meta"
const RELEASE_RECORD_STORE = "releases"
const RELEASE_DOCUMENT_STORE = "documents"
const RELEASE_ASSET_STORE = "assets"
const RELEASE_CACHE_NAME = "showroom-release-assets-v1"

const ACTIVE_RELEASE_META_KEY = "active-release-id"
const CURRENT_PROBE_META_KEY = "current-release-probe"
const SYNC_FAILURE_META_KEY = "sync-failure"

const textEncoder = new TextEncoder()

const BROWSER_UNSUPPORTED_ERROR =
  "SHOWROOM_RELEASE_STORAGE_UNAVAILABLE: 当前运行环境不支持离线 release 安装。"

const REQUEST_ACCEPT_JSON = {
  Accept: "application/json"
}

const createRuntimeError = (code, message, details = {}) => {
  const error = new Error(message)
  error.code = code
  error.details = details
  return error
}

const nowIso = (now) => new Date(now()).toISOString()

const normalizeStorageScopeKey = (scopeKey) => (typeof scopeKey === "string" && scopeKey.trim() !== "" ? scopeKey.trim() : "")

const createScopedStorageKey = (scopeKey, key) => {
  const normalizedScopeKey = normalizeStorageScopeKey(scopeKey)
  return normalizedScopeKey ? `${normalizedScopeKey}::${key}` : key
}

const createScopedDocumentKey = (scopeKey, releaseId, documentId) =>
  createScopedStorageKey(scopeKey, toDocumentKey(releaseId, documentId))

const createScopedAssetKey = (scopeKey, assetId, contentHash) =>
  createScopedStorageKey(scopeKey, toAssetKey(assetId, contentHash))

const toAssetReferenceKey = (asset) => toAssetKey(asset.assetId, asset.contentHash)

const toPublicReleaseRecord = (record) => {
  if (!record) {
    return record
  }

  if (typeof record.publicReleaseId === "string" && record.publicReleaseId.trim() !== "") {
    const publicRecord = structuredClone(record)
    publicRecord.releaseId = record.publicReleaseId
    delete publicRecord.publicReleaseId
    return publicRecord
  }

  return structuredClone(record)
}

const toStoredReleaseRecord = (record, scopeKey) => {
  const storedReleaseId = createScopedStorageKey(scopeKey, record.releaseId)
  return {
    ...record,
    releaseId: storedReleaseId,
    publicReleaseId: record.releaseId,
    scopeKey: normalizeStorageScopeKey(scopeKey)
  }
}

const ensureStorageSupport = (storage) => {
  if (!storage) {
    throw createRuntimeError("SHOWROOM_RELEASE_STORAGE_UNAVAILABLE", BROWSER_UNSUPPORTED_ERROR)
  }
}

const toDocumentKey = (releaseId, documentId) => `${releaseId}::${documentId}`

const fromDocumentRecord = (record) => record?.document ?? null

const toAssetKey = (assetId, contentHash) => `${assetId}::${contentHash}`

const requestToPromise = (request) =>
  new Promise((resolve, reject) => {
    request.addEventListener("success", () => resolve(request.result))
    request.addEventListener("error", () => reject(request.error))
  })

const transactionDone = (transaction) =>
  new Promise((resolve, reject) => {
    transaction.addEventListener("complete", () => resolve())
    transaction.addEventListener("abort", () => reject(transaction.error))
    transaction.addEventListener("error", () => reject(transaction.error))
  })

const openReleaseDatabase = () =>
  new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) {
      reject(createRuntimeError("SHOWROOM_RELEASE_STORAGE_UNAVAILABLE", BROWSER_UNSUPPORTED_ERROR))
      return
    }

    const request = globalThis.indexedDB.open(RELEASE_DB_NAME, RELEASE_DB_VERSION)

    request.addEventListener("upgradeneeded", () => {
      const database = request.result

      if (!database.objectStoreNames.contains(RELEASE_META_STORE)) {
        database.createObjectStore(RELEASE_META_STORE)
      }

      if (!database.objectStoreNames.contains(RELEASE_RECORD_STORE)) {
        database.createObjectStore(RELEASE_RECORD_STORE, { keyPath: "releaseId" })
      }

      if (!database.objectStoreNames.contains(RELEASE_DOCUMENT_STORE)) {
        const store = database.createObjectStore(RELEASE_DOCUMENT_STORE, { keyPath: "key" })
        store.createIndex("byReleaseId", "releaseId", { unique: false })
      }

      if (!database.objectStoreNames.contains(RELEASE_ASSET_STORE)) {
        database.createObjectStore(RELEASE_ASSET_STORE, { keyPath: "key" })
      }
    })

    request.addEventListener("success", () => resolve(request.result))
    request.addEventListener("error", () => reject(request.error))
  })

const createBrowserReleaseStorage = ({
  assetBaseUrl = ASSET_BASE_URL,
  createObjectUrl = (blob) => URL.createObjectURL(blob),
  revokeObjectUrl = (url) => URL.revokeObjectURL(url),
  scopeKey = "",
  backing = null
} = {}) => {
  if (!globalThis.indexedDB) {
    return null
  }

  const activeScopeKey = normalizeStorageScopeKey(scopeKey)
  const backingState =
    backing ?? {
      databasePromise: null,
      resolvedAssetUrls: new Set(),
      hasCacheStorage: Boolean(globalThis.caches?.open)
    }

  const getDatabase = () => {
    backingState.databasePromise ??= openReleaseDatabase()
    return backingState.databasePromise
  }

  const runReadonly = async (stores, handler) => {
    const database = await getDatabase()
    const transaction = database.transaction(stores, "readonly")
    const result = await handler(transaction)
    await transactionDone(transaction)
    return result
  }

  const runReadwrite = async (stores, handler) => {
    const database = await getDatabase()
    const transaction = database.transaction(stores, "readwrite")
    const result = await handler(transaction)
    await transactionDone(transaction)
    return result
  }

  const getCache = async () => (backingState.hasCacheStorage ? globalThis.caches.open(RELEASE_CACHE_NAME) : null)

  const getAssetRecord = async (assetId, contentHash) =>
    runReadonly([RELEASE_ASSET_STORE], async (transaction) =>
      requestToPromise(transaction.objectStore(RELEASE_ASSET_STORE).get(createScopedAssetKey(activeScopeKey, assetId, contentHash)))
    )

  const resolveCacheUrl = (url) => {
    const baseUrl = globalThis.location?.href ?? "http://showroom.local/"
    return new URL(url, baseUrl).href
  }

  const scopedAssetUrlPrefix = resolveCacheUrl(`${assetBaseUrl.replace(/\/+$/, "")}/`)

  const isScopedAssetCacheUrl = (url) => resolveCacheUrl(url).startsWith(scopedAssetUrlPrefix)

  return {
    type: "browser",
    withScope(nextScopeKey, overrides = {}) {
      return createBrowserReleaseStorage({
        assetBaseUrl: overrides.assetBaseUrl ?? assetBaseUrl,
        createObjectUrl,
        revokeObjectUrl,
        scopeKey: nextScopeKey,
        backing: backingState
      })
    },
    async getMeta(key) {
      return runReadonly([RELEASE_META_STORE], async (transaction) =>
        requestToPromise(transaction.objectStore(RELEASE_META_STORE).get(createScopedStorageKey(activeScopeKey, key)))
      )
    },
    async setMeta(key, value) {
      await runReadwrite([RELEASE_META_STORE], async (transaction) =>
        requestToPromise(transaction.objectStore(RELEASE_META_STORE).put(value, createScopedStorageKey(activeScopeKey, key)))
      )
    },
    async deleteMeta(key) {
      await runReadwrite([RELEASE_META_STORE], async (transaction) =>
        requestToPromise(transaction.objectStore(RELEASE_META_STORE).delete(createScopedStorageKey(activeScopeKey, key)))
      )
    },
    async getRelease(releaseId) {
      return runReadonly([RELEASE_RECORD_STORE], async (transaction) =>
        toPublicReleaseRecord(
          await requestToPromise(transaction.objectStore(RELEASE_RECORD_STORE).get(createScopedStorageKey(activeScopeKey, releaseId)))
        )
      )
    },
    async listReleases() {
      return runReadonly([RELEASE_RECORD_STORE], async (transaction) =>
        (await requestToPromise(transaction.objectStore(RELEASE_RECORD_STORE).getAll()))
          .filter((record) => normalizeStorageScopeKey(record?.scopeKey) === activeScopeKey)
          .map((record) => toPublicReleaseRecord(record))
      )
    },
    async putRelease(record) {
      await runReadwrite([RELEASE_RECORD_STORE], async (transaction) =>
        requestToPromise(transaction.objectStore(RELEASE_RECORD_STORE).put(toStoredReleaseRecord(record, activeScopeKey)))
      )
    },
    async deleteRelease(releaseId) {
      await runReadwrite([RELEASE_RECORD_STORE, RELEASE_DOCUMENT_STORE], async (transaction) => {
        const scopedReleaseId = createScopedStorageKey(activeScopeKey, releaseId)
        await requestToPromise(transaction.objectStore(RELEASE_RECORD_STORE).delete(scopedReleaseId))
        const index = transaction.objectStore(RELEASE_DOCUMENT_STORE).index("byReleaseId")
        const documents = await requestToPromise(index.getAll(IDBKeyRange.only(scopedReleaseId)))
        for (const record of documents) {
          await requestToPromise(transaction.objectStore(RELEASE_DOCUMENT_STORE).delete(record.key))
        }
      })
    },
    async putDocument(releaseId, document) {
      await runReadwrite([RELEASE_DOCUMENT_STORE], async (transaction) =>
        requestToPromise(
          transaction.objectStore(RELEASE_DOCUMENT_STORE).put({
            key: createScopedDocumentKey(activeScopeKey, releaseId, document.documentId),
            releaseId: createScopedStorageKey(activeScopeKey, releaseId),
            publicReleaseId: releaseId,
            documentId: document.documentId,
            document
          })
        )
      )
    },
    async getDocument(releaseId, documentId) {
      return runReadonly([RELEASE_DOCUMENT_STORE], async (transaction) =>
        fromDocumentRecord(
          await requestToPromise(transaction.objectStore(RELEASE_DOCUMENT_STORE).get(createScopedDocumentKey(activeScopeKey, releaseId, documentId)))
        )
      )
    },
    async listDocumentsByRelease(releaseId) {
      return runReadonly([RELEASE_DOCUMENT_STORE], async (transaction) => {
        const records = await requestToPromise(
          transaction
            .objectStore(RELEASE_DOCUMENT_STORE)
            .index("byReleaseId")
            .getAll(IDBKeyRange.only(createScopedStorageKey(activeScopeKey, releaseId)))
        )
        return records.map((record) => record.document)
      })
    },
    async hasAsset(assetId, contentHash) {
      const cache = await getCache()
      if (cache) {
        return Boolean(await cache.match(buildReleaseAssetUrl(assetId, contentHash, { assetBaseUrl })))
      }
      return Boolean(await getAssetRecord(assetId, contentHash))
    },
    async putAsset(asset, bytes) {
      const cache = await getCache()
      if (cache) {
        const url = buildReleaseAssetUrl(asset.assetId, asset.contentHash, { assetBaseUrl })
        await cache.put(
          url,
          new Response(bytes.slice(0), {
            headers: {
              "Content-Type": asset.mimeType
            }
          })
        )
        return
      }

      await runReadwrite([RELEASE_ASSET_STORE], async (transaction) =>
        requestToPromise(
          transaction.objectStore(RELEASE_ASSET_STORE).put({
            key: createScopedAssetKey(activeScopeKey, asset.assetId, asset.contentHash),
            assetId: asset.assetId,
            contentHash: asset.contentHash,
            mimeType: asset.mimeType,
            bytes: bytes.slice(0)
          })
        )
      )
    },
    async repairAssetStorageAfterWriteFailure(_error, { attempt = 1 } = {}) {
      if (!backingState.hasCacheStorage) {
        return false
      }

      if (globalThis.caches && typeof globalThis.caches.delete === "function") {
        await globalThis.caches.delete(RELEASE_CACHE_NAME)
      }
      if (attempt >= 2) {
        backingState.hasCacheStorage = false
      }
      return true
    },
    async deleteAsset(assetId, contentHash) {
      const cache = await getCache()
      if (cache) {
        await cache.delete(buildReleaseAssetUrl(assetId, contentHash, { assetBaseUrl }))
        return
      }

      await runReadwrite([RELEASE_ASSET_STORE], async (transaction) =>
        requestToPromise(transaction.objectStore(RELEASE_ASSET_STORE).delete(createScopedAssetKey(activeScopeKey, assetId, contentHash)))
      )
    },
    async pruneUnreferencedAssets(referencedAssetKeys) {
      const referencedKeys = new Set(referencedAssetKeys)
      const cache = await getCache()
      if (cache) {
        const referencedUrls = new Set(
          Array.from(referencedKeys, (key) => {
            const [assetId, contentHash] = key.split("::")
            return resolveCacheUrl(buildReleaseAssetUrl(assetId, contentHash, { assetBaseUrl }))
          })
        )
        const requests = await cache.keys()
        for (const request of requests) {
          const requestUrl = resolveCacheUrl(request.url)
          if (isScopedAssetCacheUrl(requestUrl) && !referencedUrls.has(requestUrl)) {
            await cache.delete(request)
          }
        }
        return
      }

      await runReadwrite([RELEASE_ASSET_STORE], async (transaction) => {
        const store = transaction.objectStore(RELEASE_ASSET_STORE)
        const keys = await requestToPromise(store.getAllKeys())
        const scopedPrefix = activeScopeKey ? `${activeScopeKey}::` : ""
        for (const key of keys) {
          const normalizedKey = String(key)
          if (scopedPrefix && !normalizedKey.startsWith(scopedPrefix)) {
            continue
          }
          const publicKey = scopedPrefix ? normalizedKey.slice(scopedPrefix.length) : normalizedKey
          if (!referencedKeys.has(publicKey)) {
            await requestToPromise(store.delete(key))
          }
        }
      })
    },
    async resolveAssetUrl(assetId, contentHash, mode = "network") {
      const networkUrl = buildReleaseAssetUrl(assetId, contentHash, { assetBaseUrl })

      if (mode !== "cache-object-url") {
        return networkUrl
      }

      const cache = await getCache()
      if (cache) {
        const response = await cache.match(networkUrl)
        if (!response) {
          throw createRuntimeError(
            "SHOWROOM_RELEASE_BROKEN",
            `SHOWROOM_RELEASE_BROKEN: cached asset ${assetId}@${contentHash} is missing.`
          )
        }

        const url = createObjectUrl(await response.blob())
        backingState.resolvedAssetUrls.add(url)
        return url
      }

      const record = await getAssetRecord(assetId, contentHash)
      if (!record) {
        throw createRuntimeError(
          "SHOWROOM_RELEASE_BROKEN",
          `SHOWROOM_RELEASE_BROKEN: cached asset ${assetId}@${contentHash} is missing.`
        )
      }

      const url = createObjectUrl(new Blob([record.bytes], { type: record.mimeType }))
      backingState.resolvedAssetUrls.add(url)
      return url
    },
    revokeResolvedAssetUrls() {
      for (const url of backingState.resolvedAssetUrls) {
        revokeObjectUrl(url)
      }
      backingState.resolvedAssetUrls.clear()
    }
  }
}

export const createMemoryReleaseStorage = ({
  assetBaseUrl = ASSET_BASE_URL,
  scopeKey = "",
  backing = null
} = {}) => {
  const activeScopeKey = normalizeStorageScopeKey(scopeKey)
  const backingState =
    backing ?? {
      meta: new Map(),
      releases: new Map(),
      documents: new Map(),
      assets: new Map()
    }

  return {
    type: "memory",
    withScope(nextScopeKey, overrides = {}) {
      return createMemoryReleaseStorage({
        assetBaseUrl: overrides.assetBaseUrl ?? assetBaseUrl,
        scopeKey: nextScopeKey,
        backing: backingState
      })
    },
    async getMeta(key) {
      const scopedKey = createScopedStorageKey(activeScopeKey, key)
      return backingState.meta.has(scopedKey) ? structuredClone(backingState.meta.get(scopedKey)) : undefined
    },
    async setMeta(key, value) {
      backingState.meta.set(createScopedStorageKey(activeScopeKey, key), structuredClone(value))
    },
    async deleteMeta(key) {
      backingState.meta.delete(createScopedStorageKey(activeScopeKey, key))
    },
    async getRelease(releaseId) {
      const scopedKey = createScopedStorageKey(activeScopeKey, releaseId)
      return backingState.releases.has(scopedKey) ? structuredClone(backingState.releases.get(scopedKey)) : undefined
    },
    async listReleases() {
      const scopedPrefix = activeScopeKey ? `${activeScopeKey}::` : ""
      return Array.from(backingState.releases.entries())
        .filter(([key]) => !scopedPrefix || key.startsWith(scopedPrefix))
        .map(([, record]) => structuredClone(record))
    },
    async putRelease(record) {
      backingState.releases.set(createScopedStorageKey(activeScopeKey, record.releaseId), structuredClone(record))
    },
    async deleteRelease(releaseId) {
      backingState.releases.delete(createScopedStorageKey(activeScopeKey, releaseId))
      const documentPrefix = createScopedStorageKey(activeScopeKey, `${releaseId}::`)
      for (const key of Array.from(backingState.documents.keys())) {
        if (key.startsWith(documentPrefix)) {
          backingState.documents.delete(key)
        }
      }
    },
    async putDocument(releaseId, document) {
      backingState.documents.set(createScopedDocumentKey(activeScopeKey, releaseId, document.documentId), structuredClone(document))
    },
    async getDocument(releaseId, documentId) {
      const key = createScopedDocumentKey(activeScopeKey, releaseId, documentId)
      return backingState.documents.has(key) ? structuredClone(backingState.documents.get(key)) : undefined
    },
    async listDocumentsByRelease(releaseId) {
      const prefix = createScopedStorageKey(activeScopeKey, `${releaseId}::`)
      return Array.from(backingState.documents.entries())
        .filter(([key]) => key.startsWith(prefix))
        .map(([, document]) => structuredClone(document))
    },
    async hasAsset(assetId, contentHash) {
      return backingState.assets.has(createScopedAssetKey(activeScopeKey, assetId, contentHash))
    },
    async putAsset(asset, bytes) {
      backingState.assets.set(createScopedAssetKey(activeScopeKey, asset.assetId, asset.contentHash), {
        asset: structuredClone(asset),
        bytes: bytes.slice(0)
      })
    },
    async deleteAsset(assetId, contentHash) {
      backingState.assets.delete(createScopedAssetKey(activeScopeKey, assetId, contentHash))
    },
    async pruneUnreferencedAssets(referencedAssetKeys) {
      const referencedKeys = new Set(referencedAssetKeys)
      const scopedPrefix = activeScopeKey ? `${activeScopeKey}::` : ""
      for (const key of Array.from(backingState.assets.keys())) {
        if (scopedPrefix && !key.startsWith(scopedPrefix)) {
          continue
        }
        const publicKey = scopedPrefix ? key.slice(scopedPrefix.length) : key
        if (!referencedKeys.has(publicKey)) {
          backingState.assets.delete(key)
        }
      }
    },
    async resolveAssetUrl(assetId, contentHash) {
      return buildReleaseAssetUrl(assetId, contentHash, { assetBaseUrl })
    },
    revokeResolvedAssetUrls() {},
    async inspectAssetKeys() {
      return Array.from(backingState.assets.keys())
        .filter((key) => !activeScopeKey || key.startsWith(`${activeScopeKey}::`))
        .map((key) => (activeScopeKey ? key.slice(`${activeScopeKey}::`.length) : key))
        .sort()
    }
  }
}

const normalizeFailure = (error, fallbackCode, fallbackStep) => ({
  failureCode:
    typeof error?.code === "string" && error.code.trim() !== "" ? error.code.trim() : fallbackCode,
  failedStep:
    typeof error?.details?.failedStep === "string" && error.details.failedStep.trim() !== ""
      ? error.details.failedStep.trim()
      : fallbackStep,
  failureDetails: {
    ...(error?.details && typeof error.details === "object" ? error.details : {}),
    errorCode: typeof error?.code === "string" && error.code.trim() !== "" ? error.code.trim() : fallbackCode
  }
})

const createBackendPayloadRuntimeError = ({ payloadInfo, fallbackCode, fallbackStep, endpoint, status }) => {
  const code = payloadInfo.code || (typeof status === "number" ? String(status) : fallbackCode)
  const message =
    payloadInfo.message || (typeof status === "number" ? `request failed with ${status}.` : "unknown error")
  return createRuntimeError(
    code,
    `${fallbackCode}: backend returned code ${code} (${message}) from ${endpoint}.`,
    {
      ...(payloadInfo.details && typeof payloadInfo.details === "object" ? payloadInfo.details : {}),
      failedStep: fallbackStep,
      status,
      backendCode: payloadInfo.code || "",
      endpoint,
      errorCode: code
    }
  )
}

const verifyTextHash = async (text, expectedHash, fallbackCode, fallbackStep, details = {}) => {
  const actualHash = await createSha256Hex(text)
  if (actualHash !== expectedHash) {
    throw createRuntimeError(
      fallbackCode,
      `${fallbackCode}: expected ${expectedHash} but received ${actualHash}.`,
      { ...details, failedStep: fallbackStep, expectedHash, actualHash, errorCode: fallbackCode }
    )
  }
}

const verifyDeclaredHash = (actualHash, expectedHash, fallbackCode, fallbackStep, details = {}) => {
  if (actualHash !== expectedHash) {
    throw createRuntimeError(
      fallbackCode,
      `${fallbackCode}: expected ${expectedHash} but received ${actualHash}.`,
      { ...details, failedStep: fallbackStep, expectedHash, actualHash, errorCode: fallbackCode }
    )
  }
}

const verifyBytesHash = async (bytes, expectedHash, fallbackCode, fallbackStep, details = {}) => {
  const actualHash = await createSha256Hex(bytes)
  if (actualHash !== expectedHash) {
    throw createRuntimeError(
      fallbackCode,
      `${fallbackCode}: expected ${expectedHash} but received ${actualHash}.`,
      { ...details, failedStep: fallbackStep, expectedHash, actualHash, errorCode: fallbackCode }
    )
  }
}

const createStatus = ({
  phase,
  message,
  tone = "info",
  activeReleaseId = "",
  targetReleaseId = "",
  failureCode = "",
  failureDetails = null
}) => ({
  phase,
  message,
  tone,
  activeReleaseId,
  targetReleaseId,
  failureCode,
  failureDetails
})

const createFailureStatusMessage = ({ activeReleaseId, targetReleaseId, failure }) => {
  const parts = [`更新失败，当前仍运行 release ${activeReleaseId}`]
  if (targetReleaseId) {
    parts.push(`目标 release ${targetReleaseId}`)
  }

  const details = failure?.failureDetails ?? {}
  const documentId = details.documentId ?? ""
  const assetId = details.assetId ?? ""
  const contentHash = details.contentHash ?? details.expectedHash ?? ""
  const errorCode = details.errorCode ?? failure?.failureCode ?? ""

  if (documentId) {
    parts.push(`documentId=${documentId}`)
  }
  if (assetId) {
    parts.push(`assetId=${assetId}`)
  }
  if (contentHash) {
    parts.push(`contentHash=${contentHash}`)
  }
  if (errorCode) {
    parts.push(`errorCode=${errorCode}`)
  }

  return parts.join("；")
}

const parseJsonText = (text, fallbackCode, fallbackStep) => {
  try {
    return JSON.parse(text)
  } catch (error) {
    throw createRuntimeError(
      fallbackCode,
      `${fallbackCode}: response is not valid JSON.`,
      { failedStep: fallbackStep, cause: error instanceof Error ? error.message : "unknown error" }
    )
  }
}

const readJsonResponsePayloadWithText = async (response, fallbackCode, fallbackStep, endpoint) => {
  const text = await response.text()
  const parsed = text.trim() === "" ? null : (() => {
    try {
      return JSON.parse(text)
    } catch {
      return null
    }
  })()

  if (!response.ok) {
    if (parsed) {
      const inspected = inspectShowroomBackendPayload(parsed)
      if (inspected.kind === "error") {
        throw createBackendPayloadRuntimeError({
          payloadInfo: inspected,
          fallbackCode,
          fallbackStep,
          endpoint,
          status: response.status
        })
      }
    }

    throw createRuntimeError(
      fallbackCode,
      `${fallbackCode}: request failed with ${response.status}.`,
      { failedStep: fallbackStep, status: response.status }
    )
  }

  const payload = parsed ?? parseJsonText(text, fallbackCode, fallbackStep)
  const inspected = inspectShowroomBackendPayload(payload)
  if (inspected.kind === "error") {
    throw createBackendPayloadRuntimeError({
      payloadInfo: inspected,
      fallbackCode,
      fallbackStep,
      endpoint,
      status: response.status
    })
  }

  return {
    payload: inspected.payload,
    text
  }
}

const readJsonResponsePayload = async (response, fallbackCode, fallbackStep, endpoint) =>
  (await readJsonResponsePayloadWithText(response, fallbackCode, fallbackStep, endpoint)).payload

const arrayBufferToUint8Array = (buffer) => new Uint8Array(buffer)

const mapWithConcurrency = async (items, limit, iteratee) => {
  const results = new Array(items.length)
  let cursor = 0
  let firstError = null

  const runWorker = async () => {
    while (!firstError && cursor < items.length) {
      const index = cursor
      cursor += 1
      try {
        results[index] = await iteratee(items[index], index)
      } catch (error) {
        firstError ??= error
        throw error
      }
    }
  }

  const workers = Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, () => runWorker())
  const settled = await Promise.allSettled(workers)
  const rejected = settled.find((result) => result.status === "rejected")
  if (rejected) {
    throw firstError ?? rejected.reason
  }

  return results
}

export const createShowroomReleaseRuntime = ({
  fetchImpl = globalThis.fetch,
  storage = createBrowserReleaseStorage(),
  siteKey = SHOWROOM_SITE_KEY,
  stage = SHOWROOM_STAGE,
  currentEndpoint,
  manifestBaseUrl,
  assetBaseUrl,
  syncConcurrency = SYNC_CONCURRENCY,
  maxLocalReleases = MAX_LOCAL_RELEASES,
  maxLocalCacheBytes = MAX_LOCAL_CACHE_BYTES,
  stagingTtlHours = STAGING_TTL_HOURS,
  pollIntervalMs = RELEASE_POLL_INTERVAL_MS,
  scheduleSync = (callback, delayMs) => globalThis.setTimeout(callback, delayMs),
  cancelScheduledSync = (handle) => globalThis.clearTimeout(handle),
  deferAssetInstall = false,
  requireCompleteAssets = false,
  reportInstallProgress = false,
  now = () => Date.now()
} = {}) => {
  let runtimeScope = null
  let runtimeSetupError = null

  try {
    runtimeScope = resolveShowroomPublicScope({ siteKey, stage })
    const routeOptions = createScopedShowroomRouteOptions(runtimeScope)
    currentEndpoint = currentEndpoint ?? routeOptions.currentEndpoint
    manifestBaseUrl = manifestBaseUrl ?? routeOptions.manifestBaseUrl
    assetBaseUrl = assetBaseUrl ?? routeOptions.assetBaseUrl
    assertEndpointMatchesScope(currentEndpoint, runtimeScope, "release/current")
    assertEndpointMatchesScope(manifestBaseUrl, runtimeScope, "release manifest")
    assertEndpointMatchesScope(assetBaseUrl, runtimeScope, "release asset")

    if (!storage || typeof storage.withScope !== "function") {
      throw createRuntimeError(
        "SHOWROOM_RELEASE_STORAGE_SCOPE_UNAVAILABLE",
        "SHOWROOM_RELEASE_STORAGE_SCOPE_UNAVAILABLE: release storage must support site/stage scoped caches."
      )
    }

    storage = storage.withScope(createShowroomScopeKey(runtimeScope), { assetBaseUrl })
  } catch (error) {
    runtimeSetupError = error
  }

  const ensureRuntimeSetup = () => {
    if (runtimeSetupError) {
      throw runtimeSetupError
    }
  }

  if (typeof fetchImpl !== "function") {
    throw createRuntimeError(
      "SHOWROOM_RELEASE_FETCH_UNAVAILABLE",
      "SHOWROOM_RELEASE_FETCH_UNAVAILABLE: fetch implementation is required."
    )
  }

  if (!Number.isFinite(pollIntervalMs) || pollIntervalMs < 0) {
    throw createRuntimeError(
      "SHOWROOM_RELEASE_POLL_INTERVAL_INVALID",
      "SHOWROOM_RELEASE_POLL_INTERVAL_INVALID: pollIntervalMs must be a non-negative finite number."
    )
  }

  if (typeof scheduleSync !== "function" || typeof cancelScheduledSync !== "function") {
    throw createRuntimeError(
      "SHOWROOM_RELEASE_SCHEDULER_UNAVAILABLE",
      "SHOWROOM_RELEASE_SCHEDULER_UNAVAILABLE: runtime scheduler functions are required."
    )
  }

  ensureStorageSupport(storage)
  if (typeof storage.pruneUnreferencedAssets !== "function") {
    throw createRuntimeError(
      "SHOWROOM_RELEASE_STORAGE_SCOPE_UNAVAILABLE",
      "SHOWROOM_RELEASE_STORAGE_SCOPE_UNAVAILABLE: release storage must support unreferenced asset pruning."
    )
  }

  let disposed = false
  let scheduledSyncHandle = null
  let syncLoopId = 0

  const revokeResolvedAssetUrls = () => {
    storage.revokeResolvedAssetUrls?.()
  }

  const clearScheduledSync = () => {
    if (scheduledSyncHandle === null) {
      return
    }

    cancelScheduledSync(scheduledSyncHandle)
    scheduledSyncHandle = null
  }

  const shouldRunLoop = (loopId) => !disposed && loopId === syncLoopId

  const createLoopCallbacks = (loopId, onActiveConfig, onStatus) => ({
    onActiveConfig(payload) {
      if (!shouldRunLoop(loopId)) {
        return
      }
      onActiveConfig(payload)
    },
    onStatus(status) {
      if (!shouldRunLoop(loopId)) {
        return
      }
      onStatus(status)
    }
  })

  const readActiveReleaseId = async () => {
    const activeReleaseId = await storage.getMeta(ACTIVE_RELEASE_META_KEY)
    return typeof activeReleaseId === "string" && activeReleaseId.trim() !== "" ? activeReleaseId : ""
  }

  const persistActiveReleaseId = async (releaseId) => {
    if (releaseId) {
      await storage.setMeta(ACTIVE_RELEASE_META_KEY, releaseId)
      return
    }

    await storage.deleteMeta(ACTIVE_RELEASE_META_KEY)
  }

  const readSyncFailure = async () => {
    const failure = await storage.getMeta(SYNC_FAILURE_META_KEY)
    return failure && typeof failure === "object" ? failure : null
  }

  const writeSyncFailure = async (failure) => {
    await storage.setMeta(SYNC_FAILURE_META_KEY, failure)
  }

  const clearSyncFailure = async () => {
    await storage.deleteMeta(SYNC_FAILURE_META_KEY)
  }

  const createBrokenCachedReleaseError = (message, details = {}) =>
    createRuntimeError("SHOWROOM_RELEASE_BROKEN", `SHOWROOM_RELEASE_BROKEN: ${message}`, {
      ...details,
      errorCode: "SHOWROOM_RELEASE_BROKEN"
    })

  const createBrokenCachedReleaseMappingError = (releaseId, error) => {
    if (error?.code === "SHOWROOM_RELEASE_BROKEN") {
      return error
    }

    return createBrokenCachedReleaseError(error?.message || "cached release document mapping failed.", {
      releaseId,
      failedStep: "map-cached-release",
      causeCode: typeof error?.code === "string" ? error.code : "",
      causeMessage: error?.message || ""
    })
  }

  const releaseUsesDeferredAssets = (releaseRecord) =>
    releaseRecord?.assetInstallState === "pending" ||
    releaseRecord?.assetInstallState === "failed"

  const getReleaseAssetMode = (releaseRecord) =>
    releaseUsesDeferredAssets(releaseRecord) ? "network" : "cache-object-url"

  const assertCachedReleaseComplete = async (releaseId) => {
    const releaseRecord = await storage.getRelease(releaseId)
    if (!releaseRecord) {
      throw createBrokenCachedReleaseError(`release ${releaseId} is missing.`, {
        releaseId,
        failedStep: "verify-cached-release"
      })
    }

    const manifest = releaseRecord.manifest
    if (!manifest || !Array.isArray(manifest.documents) || !Array.isArray(manifest.assets)) {
      throw createBrokenCachedReleaseError(`release ${releaseId} manifest is missing or invalid.`, {
        releaseId,
        failedStep: "verify-cached-manifest"
      })
    }

    for (const documentEntry of manifest.documents) {
      const document = await storage.getDocument(releaseId, documentEntry.documentId)
      if (!document) {
        throw createBrokenCachedReleaseError(`cached document ${documentEntry.documentId} is missing for ${releaseId}.`, {
          releaseId,
          documentId: documentEntry.documentId,
          failedStep: `verify-cached-document-${documentEntry.documentId}`
        })
      }
    }

    if (!releaseUsesDeferredAssets(releaseRecord)) {
      for (const asset of manifest.assets) {
        if (!(await storage.hasAsset(asset.assetId, asset.contentHash))) {
          throw createBrokenCachedReleaseError(`cached asset ${asset.assetId}@${asset.contentHash} is missing.`, {
            releaseId,
            assetId: asset.assetId,
            contentHash: asset.contentHash,
            failedStep: `verify-cached-asset-${asset.assetId}`
          })
        }
      }
    }

    return releaseRecord
  }

  const clearBrokenActiveRelease = async (activeReleaseId) => {
    await storage.deleteRelease(activeReleaseId)
    await persistActiveReleaseId("")
    await clearSyncFailure()
    await pruneUnreferencedStoredAssets()
  }

  const createCacheCorruptionStatusMessage = (activeReleaseId, error) => {
    const details = error?.details && typeof error.details === "object" ? error.details : {}
    const failedPart = details.assetId
      ? `assetId=${details.assetId}`
      : details.documentId
        ? `documentId=${details.documentId}`
        : details.failedStep
          ? `failedStep=${details.failedStep}`
          : "unknown"

    return `本地展厅缓存损坏，正在重新安装 release ${activeReleaseId}；${failedPart}。`
  }

  const buildConfigFromRelease = async (releaseId, assetMode) => {
    const releaseRecord = await storage.getRelease(releaseId)
    if (!releaseRecord) {
      throw createRuntimeError("SHOWROOM_RELEASE_BROKEN", `SHOWROOM_RELEASE_BROKEN: release ${releaseId} is missing.`)
    }

    const websiteIndex = await storage.getDocument(releaseId, releaseRecord.rootDocumentId)
    if (!websiteIndex) {
      throw createRuntimeError(
        "SHOWROOM_RELEASE_BROKEN",
        `SHOWROOM_RELEASE_BROKEN: root document ${releaseRecord.rootDocumentId} is missing for ${releaseId}.`
      )
    }

    const productDetails = {}
    for (const documentEntry of releaseRecord.manifest.documents) {
      if (!["product-detail", "award-detail"].includes(documentEntry.kind)) {
        continue
      }

      const detailDocument = await storage.getDocument(releaseId, documentEntry.documentId)
      if (!detailDocument) {
        throw createRuntimeError(
          "SHOWROOM_RELEASE_BROKEN",
          `SHOWROOM_RELEASE_BROKEN: detail document ${documentEntry.documentId} is missing for ${releaseId}.`
        )
      }

      productDetails[documentEntry.documentId] = detailDocument
    }

    try {
      return await mapInstalledReleaseDocumentsToShowroomConfig({
        websiteIndex,
        productDetails,
        assetUrlResolver: (asset) => storage.resolveAssetUrl(asset.assetId, asset.contentHash, assetMode),
        attachmentUrlResolver: storage.resolveAttachmentUrl
          ? (attachment) => storage.resolveAttachmentUrl(attachment, releaseId, releaseRecord.manifest)
          : undefined
      })
    } catch (error) {
      if (assetMode === "network") {
        throw error
      }

      throw createBrokenCachedReleaseMappingError(releaseId, error)
    }
  }

  const listManagedReleases = async () => {
    const records = await storage.listReleases()
    return records.sort((left, right) => {
      const leftTime = Date.parse(left.installedAt ?? left.publishedAt ?? 0)
      const rightTime = Date.parse(right.installedAt ?? right.publishedAt ?? 0)
      return rightTime - leftTime
    })
  }

  const collectReferencedAssets = async (releaseIds) => {
    const referenced = new Set()

    for (const releaseId of releaseIds) {
      const releaseRecord = await storage.getRelease(releaseId)
      if (!releaseRecord) {
        continue
      }

      for (const asset of releaseRecord.manifest.assets) {
        referenced.add(toAssetReferenceKey(asset))
      }
    }

    return referenced
  }

  const pruneUnreferencedStoredAssets = async () => {
    const releases = await listManagedReleases()
    const referenced = await collectReferencedAssets(releases.map((release) => release.releaseId))
    await storage.pruneUnreferencedAssets(referenced)
  }

  const sumDocumentBytes = (manifest) =>
    Array.isArray(manifest?.documents)
      ? manifest.documents.reduce((total, document) => total + (Number.isFinite(document.bytes) ? document.bytes : 0), 0)
      : 0

  const sumAssetBytes = (manifest) =>
    Array.isArray(manifest?.assets)
      ? manifest.assets.reduce((total, asset) => total + (Number.isFinite(asset.bytes) ? asset.bytes : 0), 0)
      : 0

  const getReleaseManifestBytes = (release) => {
    if (Number.isFinite(release?.manifestBytes)) {
      return release.manifestBytes
    }

    if (!release?.manifest || !Number.isFinite(release?.installBytes)) {
      return Number.isFinite(release?.installBytes) ? release.installBytes : 0
    }

    return Math.max(0, release.installBytes - sumDocumentBytes(release.manifest) - sumAssetBytes(release.manifest))
  }

  const estimateInstallBytesToAdd = async (manifest, manifestBytes) => {
    let missingAssetBytes = 0

    for (const asset of manifest.assets) {
      if (!(await storage.hasAsset(asset.assetId, asset.contentHash))) {
        missingAssetBytes += asset.bytes
      }
    }

    return manifestBytes + sumDocumentBytes(manifest) + missingAssetBytes
  }

  const pruneTransientReleases = async ({ expiredOnly = true, activeReleaseId = "", resumeProbe } = {}) => {
    const releases = await listManagedReleases()
    const expireBefore = now() - stagingTtlHours * 60 * 60 * 1000
    const toDelete = releases
      .filter((release) => release.state === "staging" || release.state === "failed")
      .filter((release) => release.releaseId !== activeReleaseId)
      .filter((release) => !(resumeProbe && release.releaseId === resumeProbe.releaseId && release.manifest?.manifestHash === resumeProbe.manifestHash))
      .filter((release) => {
        if (!expiredOnly) {
          return true
        }
        return Date.parse(release.installedAt ?? release.failureAt ?? release.publishedAt ?? 0) < expireBefore
      })
      .map((release) => release.releaseId)

    for (const releaseId of toDelete) {
      await storage.deleteRelease(releaseId)
    }

    if (toDelete.length > 0) {
      await pruneUnreferencedStoredAssets()
    }
  }

  const getManagedBytes = async () => {
    const releases = await listManagedReleases()
    const assetBytesByKey = new Map()
    let releaseBytes = 0

    for (const release of releases) {
      if (!release.manifest) {
        releaseBytes += Number.isFinite(release.installBytes) ? release.installBytes : 0
        continue
      }

      releaseBytes += getReleaseManifestBytes(release) + sumDocumentBytes(release.manifest)

      for (const asset of release.manifest.assets) {
        const key = toAssetReferenceKey(asset)
        if (!assetBytesByKey.has(key)) {
          assetBytesByKey.set(key, asset.bytes)
        }
      }
    }

    return releaseBytes + Array.from(assetBytesByKey.values()).reduce((total, bytes) => total + bytes, 0)
  }

  const enforceRetentionLimits = async () => {
    const releases = await listManagedReleases()
    const verifiedReleases = releases.filter((release) => ["active", "retained", "verified"].includes(release.state))
    const activeRelease = verifiedReleases.find((release) => release.state === "active") ?? null
    const retained = verifiedReleases
      .filter((release) => release.state !== "active")
      .sort((left, right) => Date.parse(right.installedAt ?? right.publishedAt ?? 0) - Date.parse(left.installedAt ?? left.publishedAt ?? 0))

    const keep = new Set()
    if (activeRelease) {
      keep.add(activeRelease.releaseId)
    }

    retained.slice(0, Math.max(0, maxLocalReleases - 1)).forEach((release) => keep.add(release.releaseId))
    const toDelete = verifiedReleases.filter((release) => !keep.has(release.releaseId)).map((release) => release.releaseId)

    for (const releaseId of toDelete) {
      await storage.deleteRelease(releaseId)
    }

    if (toDelete.length > 0) {
      await pruneUnreferencedStoredAssets()
    }
  }

  const ensureQuotaForInstall = async (manifest, manifestBytes, activeReleaseId, probe) => {
    const resumeProbe = requireCompleteAssets ? probe : null
    await pruneTransientReleases({ expiredOnly: false, activeReleaseId, resumeProbe })
    await enforceRetentionLimits()
    await pruneUnreferencedStoredAssets()

    // getManagedBytes already budgets the entire retained staging manifest, including missing files.
    const alreadyBudgeted = resumeProbe && (await listManagedReleases()).some((release) =>
      ["staging", "failed"].includes(release.state) && release.releaseId === probe.releaseId && release.manifest?.manifestHash === probe.manifestHash)
    const hasQuotaForCurrentStorage = async () =>
      (await getManagedBytes()) + (alreadyBudgeted ? 0 : await estimateInstallBytesToAdd(manifest, manifestBytes)) <= maxLocalCacheBytes

    if (await hasQuotaForCurrentStorage()) {
      return true
    }

    const releases = await listManagedReleases()
    const retained = releases
      .filter((release) => release.state === "retained" && release.releaseId !== activeReleaseId)
      .sort((left, right) => Date.parse(left.installedAt ?? left.publishedAt ?? 0) - Date.parse(right.installedAt ?? right.publishedAt ?? 0))

    for (const release of retained) {
      await storage.deleteRelease(release.releaseId)
      await pruneUnreferencedStoredAssets()

      if (await hasQuotaForCurrentStorage()) {
        return true
      }
    }

    return hasQuotaForCurrentStorage()
  }

  const fetchCurrentProbe = async () => {
    const response = await fetchImpl(currentEndpoint, {
      headers: REQUEST_ACCEPT_JSON
    })
    const payload = await readJsonResponsePayload(response, "SHOWROOM_RELEASE_CURRENT_UNAVAILABLE", "probe-current", currentEndpoint)
    assertPayloadScopeMatches(payload, runtimeScope, "release current payload")
    const probe = mapReleaseCurrentProbe(payload)
    await storage.setMeta(CURRENT_PROBE_META_KEY, probe)
    return probe
  }

  const fetchManifest = async (releaseId, manifestHash) => {
    const url = buildReleaseManifestUrl(releaseId, { manifestBaseUrl })
    const response = await fetchImpl(url, {
      headers: REQUEST_ACCEPT_JSON
    })
    const { payload: parsed, text } = await readJsonResponsePayloadWithText(
      response,
      "SHOWROOM_RELEASE_MANIFEST_UNAVAILABLE",
      "download-manifest",
      url
    )
    assertPayloadScopeMatches(parsed, runtimeScope, "release manifest payload")
    if (parsed?.releaseId !== releaseId) {
      throw createRuntimeError(
        "SHOWROOM_RELEASE_SCOPE_MISMATCH",
        `SHOWROOM_RELEASE_SCOPE_MISMATCH: manifest returned release ${parsed?.releaseId ?? "<missing>"} for ${releaseId}.`,
        {
          releaseId,
          actualReleaseId: parsed?.releaseId ?? "",
          siteKey: runtimeScope.siteKey,
          stage: runtimeScope.stage,
          failedStep: "download-manifest",
          errorCode: "SHOWROOM_RELEASE_SCOPE_MISMATCH"
        }
      )
    }
    verifyDeclaredHash(
      parsed?.manifestHash,
      manifestHash,
      "SHOWROOM_RELEASE_MANIFEST_HASH_MISMATCH",
      "verify-manifest",
      {
        releaseId,
        siteKey: runtimeScope.siteKey,
        stage: runtimeScope.stage,
        errorCode: "SHOWROOM_RELEASE_MANIFEST_HASH_MISMATCH"
      }
    )
    return {
      manifest: mapReleaseManifest(parsed),
      manifestBytes: textEncoder.encode(text).byteLength
    }
  }

  const fetchDocument = async (releaseId, documentEntry) => {
    const url = buildReleaseDocumentUrl(releaseId, documentEntry.documentId, { manifestBaseUrl })
    const response = await fetchImpl(url, {
      headers: REQUEST_ACCEPT_JSON
    })
    const parsed = await readJsonResponsePayload(
      response,
      "SHOWROOM_RELEASE_DOCUMENT_UNAVAILABLE",
      `download-${documentEntry.documentId}`,
      url
    )
    assertPayloadScopeMatches(parsed, runtimeScope, "release document payload")
    if (parsed?.releaseId !== releaseId || parsed?.documentId !== documentEntry.documentId) {
      throw createRuntimeError(
        "SHOWROOM_RELEASE_SCOPE_MISMATCH",
        `SHOWROOM_RELEASE_SCOPE_MISMATCH: document ${parsed?.documentId ?? "<missing>"} belongs to release ${parsed?.releaseId ?? "<missing>"} instead of ${releaseId}.`,
        {
          releaseId,
          documentId: documentEntry.documentId,
          actualReleaseId: parsed?.releaseId ?? "",
          actualDocumentId: parsed?.documentId ?? "",
          siteKey: runtimeScope.siteKey,
          stage: runtimeScope.stage,
          failedStep: `download-${documentEntry.documentId}`,
          errorCode: "SHOWROOM_RELEASE_SCOPE_MISMATCH"
        }
      )
    }
    await verifyTextHash(
      createDocumentIntegrityPayload(parsed),
      documentEntry.contentHash,
      "SHOWROOM_RELEASE_DOCUMENT_HASH_MISMATCH",
      `verify-${documentEntry.documentId}`,
      {
        releaseId,
        documentId: documentEntry.documentId,
        contentHash: documentEntry.contentHash,
        siteKey: runtimeScope.siteKey,
        stage: runtimeScope.stage,
        errorCode: "SHOWROOM_RELEASE_DOCUMENT_HASH_MISMATCH"
      }
    )
    return mapReleaseDocumentPayload(parsed)
  }

  const fetchAndStoreAsset = async (releaseId, asset) => {
    if (await storage.hasAsset(asset.assetId, asset.contentHash)) {
      return
    }

    const url = buildReleaseAssetUrl(asset.assetId, asset.contentHash, { assetBaseUrl })
    if (typeof storage.installAsset === "function") {
      await storage.installAsset(asset, url)
      return
    }
    const response = await fetchImpl(url, {
      headers: {
        Accept: asset.mimeType
      }
    })

    if (!response.ok) {
      const errorText = typeof response.text === "function" ? await response.text() : ""
      const parsed = errorText.trim() === "" ? null : (() => {
        try {
          return JSON.parse(errorText)
        } catch {
          return null
        }
      })()

      if (parsed) {
        const inspected = inspectShowroomBackendPayload(parsed)
        if (inspected.kind === "error") {
          throw createBackendPayloadRuntimeError({
            payloadInfo: {
              ...inspected,
              details: {
                ...(inspected.details ?? {}),
                releaseId,
                assetId: asset.assetId,
                contentHash: asset.contentHash,
                siteKey: runtimeScope.siteKey,
                stage: runtimeScope.stage
              }
            },
            fallbackCode: "SHOWROOM_RELEASE_ASSET_UNAVAILABLE",
            fallbackStep: `download-asset-${asset.assetId}`,
            endpoint: url,
            status: response.status
          })
        }
      }

      throw createRuntimeError(
        "SHOWROOM_RELEASE_ASSET_UNAVAILABLE",
        `SHOWROOM_RELEASE_ASSET_UNAVAILABLE: ${asset.assetId}@${asset.contentHash} failed with ${response.status}.`,
        {
          releaseId,
          assetId: asset.assetId,
          contentHash: asset.contentHash,
          siteKey: runtimeScope.siteKey,
          stage: runtimeScope.stage,
          failedStep: `download-asset-${asset.assetId}`,
          status: response.status,
          errorCode: "SHOWROOM_RELEASE_ASSET_UNAVAILABLE"
        }
      )
    }

    const bytes = arrayBufferToUint8Array(await response.arrayBuffer())
    await verifyBytesHash(
      bytes,
      asset.contentHash,
      "SHOWROOM_RELEASE_ASSET_HASH_MISMATCH",
      `verify-asset-${asset.assetId}`,
      {
        releaseId,
        assetId: asset.assetId,
        contentHash: asset.contentHash,
        siteKey: runtimeScope.siteKey,
        stage: runtimeScope.stage,
        errorCode: "SHOWROOM_RELEASE_ASSET_HASH_MISMATCH"
      }
    )
    try {
      await storage.putAsset(asset, bytes)
    } catch (error) {
      throw createRuntimeError(
        "SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED",
        `SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED: failed to store ${asset.assetId}@${asset.contentHash}.`,
        {
          releaseId,
          assetId: asset.assetId,
          contentHash: asset.contentHash,
          siteKey: runtimeScope.siteKey,
          stage: runtimeScope.stage,
          failedStep: `store-asset-${asset.assetId}`,
          cause: error instanceof Error ? error.message : String(error),
          errorCode: "SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED"
        }
      )
    }
  }

  const installRelease = async (probe, activeReleaseId, onStatus) => {
    onStatus(
      createStatus({
        phase: "downloading",
        message: "正在下载资源",
        activeReleaseId,
        targetReleaseId: probe.releaseId
      })
    )

    const { manifest, manifestBytes } = await fetchManifest(probe.releaseId, probe.manifestHash)
    if (!(await ensureQuotaForInstall(manifest, manifestBytes, activeReleaseId, probe))) {
      throw createRuntimeError(
        "SHOWROOM_RELEASE_QUOTA_EXCEEDED",
        "SHOWROOM_RELEASE_QUOTA_EXCEEDED: local cache quota is insufficient for a full release install.",
        { failedStep: "quota-precheck" }
      )
    }

    const stagingRecord = {
      ...probe,
      manifest,
      manifestBytes,
      state: "staging",
      installedAt: nowIso(now),
      lastVerifiedAt: "",
      failureAt: "",
      failureCode: "",
      failedStep: ""
    }
    await storage.putRelease(stagingRecord)

    const reportProgress = (message) => {
      if (reportInstallProgress) onStatus(createStatus({ phase: "downloading", message, activeReleaseId, targetReleaseId: probe.releaseId }))
    }
    let documentCount = 0
    reportProgress(`正在下载文档 0 / ${manifest.documents.length}`)

    const documents = await mapWithConcurrency(manifest.documents, syncConcurrency, async (documentEntry) => {
      const document = await fetchDocument(probe.releaseId, documentEntry)
      reportProgress(`正在下载文档 ${++documentCount} / ${manifest.documents.length}`)
      return document
    })

    for (const document of documents) {
      await storage.putDocument(probe.releaseId, document)
    }

    onStatus(
      createStatus({
        phase: "verifying",
        message: "正在校验资源",
        activeReleaseId,
        targetReleaseId: probe.releaseId
      })
    )

    const totalBytes = manifest.assets.reduce((sum, asset) => sum + asset.bytes, 0)
    const installAssets = async () => {
      let count = 0, bytes = 0
      const progress = () => reportProgress(`正在准备媒体 ${count} / ${manifest.assets.length}（${Math.round(bytes / 1048576)} / ${Math.ceil(totalBytes / 1048576)} MiB）`)
      progress()
      return mapWithConcurrency(manifest.assets, syncConcurrency, async (asset) => {
        await fetchAndStoreAsset(probe.releaseId, asset)
        count++; bytes += asset.bytes
        progress()
      })
    }

    if (!deferAssetInstall || requireCompleteAssets) {
      const maxAssetStorageRepairAttempts = 2
      let assetStorageRepairAttempt = 0
      while (true) {
        try {
          await installAssets()
          break
        } catch (error) {
          if (
            error?.code !== "SHOWROOM_RELEASE_ASSET_STORAGE_WRITE_FAILED" ||
            typeof storage.repairAssetStorageAfterWriteFailure !== "function" ||
            assetStorageRepairAttempt >= maxAssetStorageRepairAttempts
          ) {
            throw error
          }

          assetStorageRepairAttempt += 1
          const repaired = await storage.repairAssetStorageAfterWriteFailure(error, {
            attempt: assetStorageRepairAttempt,
            maxAttempts: maxAssetStorageRepairAttempts,
            activeReleaseId,
            targetReleaseId: probe.releaseId
          })

          if (!repaired) {
            throw error
          }
        }
      }
    }

    reportProgress("媒体校验完成，正在准备附件和本地展厅…")
    if (typeof storage.prepareRelease === "function") await storage.prepareRelease(stagingRecord, documents)

    const verifiedRecord = {
      ...stagingRecord,
      state: "verified",
      lastVerifiedAt: nowIso(now),
      assetInstallState: deferAssetInstall && !requireCompleteAssets ? "pending" : "complete"
    }
    await storage.putRelease(verifiedRecord)
    return verifiedRecord
  }

  const cacheDeferredReleaseAssets = async (releaseRecord, activeReleaseId, onStatus) => {
    if (!deferAssetInstall || releaseRecord?.assetInstallState === "complete" || !releaseRecord?.manifest?.assets?.length) {
      return
    }

    try {
      await mapWithConcurrency(releaseRecord.manifest.assets, syncConcurrency, (asset) =>
        fetchAndStoreAsset(releaseRecord.releaseId, asset)
      )
      const currentRecord = await storage.getRelease(releaseRecord.releaseId)
      if (currentRecord) {
        await storage.putRelease({
          ...currentRecord,
          assetInstallState: "complete",
          lastVerifiedAt: nowIso(now)
        })
      }
      const failure = await readSyncFailure()
      if (failure?.targetReleaseId === releaseRecord.releaseId && failure?.failedStep === "install-release-assets") {
        await clearSyncFailure()
      }
    } catch (error) {
      const failure = normalizeFailure(error, "SHOWROOM_RELEASE_INSTALL_FAILED", "install-release-assets")
      const failureRecord = {
        targetReleaseId: releaseRecord.releaseId,
        activeReleaseId,
        failureCode: failure.failureCode,
        failedStep: failure.failedStep,
        failureAt: nowIso(now),
        failureDetails: {
          releaseId: releaseRecord.releaseId,
          ...failure.failureDetails
        }
      }
      const currentRecord = await storage.getRelease(releaseRecord.releaseId)
      if (currentRecord) {
        await storage.putRelease({
          ...currentRecord,
          assetInstallState: "failed",
          failureCode: failure.failureCode,
          failedStep: failure.failedStep,
          failureAt: failureRecord.failureAt,
          failureDetails: failureRecord.failureDetails
        })
      }
      await writeSyncFailure(failureRecord)
      onStatus(
        createStatus({
          phase: "update-failed",
          tone: "error",
          message: createFailureStatusMessage({
            activeReleaseId,
            targetReleaseId: releaseRecord.releaseId,
            failure: {
              ...failure,
              failureDetails: failureRecord.failureDetails
            }
          }),
          activeReleaseId,
          targetReleaseId: releaseRecord.releaseId,
          failureCode: failure.failureCode,
          failureDetails: failureRecord.failureDetails
        })
      )
    }
  }

  const activateRelease = async (releaseRecord) => {
    const releases = await listManagedReleases()
    for (const release of releases) {
      if (release.releaseId === releaseRecord.releaseId) {
        continue
      }

      if (release.state === "active") {
        await storage.putRelease({
          ...release,
          state: "retained"
        })
      }
    }

    await storage.putRelease({
      ...releaseRecord,
      state: "active",
      installedAt: releaseRecord.installedAt || nowIso(now),
      lastVerifiedAt: nowIso(now)
    })
    await persistActiveReleaseId(releaseRecord.releaseId)
    await clearSyncFailure()
    await enforceRetentionLimits()
  }

  const loadBootRelease = async (onStatus) => {
    revokeResolvedAssetUrls()
    const activeReleaseId = await readActiveReleaseId()
    if (!activeReleaseId) {
      return null
    }

    let config
    try {
      const releaseRecord = await assertCachedReleaseComplete(activeReleaseId)
      config = await buildConfigFromRelease(activeReleaseId, getReleaseAssetMode(releaseRecord))
    } catch (error) {
      if (error?.code !== "SHOWROOM_RELEASE_BROKEN") {
        throw error
      }

      onStatus(
        createStatus({
          phase: "cache-corrupted",
          tone: "error",
          message: createCacheCorruptionStatusMessage(activeReleaseId, error),
          activeReleaseId,
          failureCode: "SHOWROOM_RELEASE_BROKEN",
          failureDetails: error.details ?? null
        })
      )
      await clearBrokenActiveRelease(activeReleaseId)
      return null
    }

    const failure = await readSyncFailure()
    if (failure) {
      onStatus(
        createStatus({
          phase: "update-failed",
          tone: "error",
          message: createFailureStatusMessage({
            activeReleaseId,
            targetReleaseId: failure.targetReleaseId ?? "",
            failure: {
              failureCode: failure.failureCode ?? "",
              failureDetails: failure.failureDetails ?? {}
            }
          }),
          activeReleaseId,
          targetReleaseId: failure.targetReleaseId ?? "",
          failureCode: failure.failureCode ?? "",
          failureDetails: failure.failureDetails ?? null
        })
      )
    } else {
      onStatus(
        createStatus({
          phase: "checking",
          message: "正在检查新版本",
          activeReleaseId
        })
      )
    }

    return {
      config,
      activeReleaseId
    }
  }

  const syncFromServer = async ({ activeReleaseId, onActiveConfig, onStatus }) => {
    let probe
    try {
      probe = await fetchCurrentProbe()
    } catch (error) {
      if (!activeReleaseId) {
        throw error
      }

      const failure = normalizeFailure(error, "SHOWROOM_RELEASE_CURRENT_UNAVAILABLE", "probe-current")
      await writeSyncFailure({
        targetReleaseId: "",
        activeReleaseId,
        failureCode: failure.failureCode,
        failedStep: failure.failedStep,
        failureAt: nowIso(now),
        failureDetails: failure.failureDetails
      })
      onStatus(
        createStatus({
          phase: "update-failed",
          tone: "error",
          message: createFailureStatusMessage({ activeReleaseId, targetReleaseId: "", failure }),
          activeReleaseId,
          failureCode: failure.failureCode,
          failureDetails: failure.failureDetails
        })
      )
      error.reportedSyncFailure = true
      throw error
    }

    if (probe.releaseId === activeReleaseId) {
      let activeConfig
      let activeReleaseRecord
      try {
        activeReleaseRecord = await assertCachedReleaseComplete(activeReleaseId)
        activeConfig = await buildConfigFromRelease(activeReleaseId, getReleaseAssetMode(activeReleaseRecord))
      } catch (error) {
        if (error?.code !== "SHOWROOM_RELEASE_BROKEN") {
          throw error
        }

        onStatus(
          createStatus({
            phase: "cache-corrupted",
            tone: "error",
            message: createCacheCorruptionStatusMessage(activeReleaseId, error),
            activeReleaseId,
            failureCode: "SHOWROOM_RELEASE_BROKEN",
            failureDetails: error.details ?? null
          })
        )
        await clearBrokenActiveRelease(activeReleaseId)
        const installedRelease = await installRelease(probe, "", onStatus)
        await activateRelease(installedRelease)
        revokeResolvedAssetUrls()
        onActiveConfig({
          config: await buildConfigFromRelease(installedRelease.releaseId, "network"),
          activeReleaseId: installedRelease.releaseId
        })
        onStatus(
          createStatus({
            phase: "ready",
            message: `当前运行 release ${installedRelease.releaseId}`,
            activeReleaseId: installedRelease.releaseId
          })
        )
        return installedRelease.releaseId
      }

      await clearSyncFailure()
      onActiveConfig({
        config: activeConfig,
        activeReleaseId
      })
      onStatus(
        createStatus({
          phase: "ready",
          message: `当前运行 release ${activeReleaseId}`,
          activeReleaseId
        })
      )
      return activeReleaseId
    }

    try {
      const installedRelease = await installRelease(probe, activeReleaseId, onStatus)
      await activateRelease(installedRelease)
      revokeResolvedAssetUrls()
      onActiveConfig({
        config: await buildConfigFromRelease(installedRelease.releaseId, "network"),
        activeReleaseId: installedRelease.releaseId
      })
      onStatus(
        createStatus({
          phase: "ready",
          message: `当前运行 release ${installedRelease.releaseId}`,
          activeReleaseId: installedRelease.releaseId
        })
      )
      return installedRelease.releaseId
    } catch (error) {
      const failure = normalizeFailure(error, "SHOWROOM_RELEASE_INSTALL_FAILED", "install-release")
      const failureRecord = {
        targetReleaseId: probe.releaseId,
        activeReleaseId,
        failureCode: failure.failureCode,
        failedStep: failure.failedStep,
        failureAt: nowIso(now),
        failureDetails: {
          releaseId: probe.releaseId,
          ...failure.failureDetails
        }
      }

      await writeSyncFailure(failureRecord)

      if (!activeReleaseId) {
        throw error
      }

      const existing = await storage.getRelease(probe.releaseId)
      if (existing) {
        await storage.putRelease({
          ...existing,
          state: "failed",
          failureCode: failure.failureCode,
          failedStep: failure.failedStep,
          failureAt: failureRecord.failureAt,
          failureDetails: failureRecord.failureDetails
        })
      }

      onActiveConfig({
        config: await buildConfigFromRelease(
          activeReleaseId,
          getReleaseAssetMode(await assertCachedReleaseComplete(activeReleaseId))
        ),
        activeReleaseId
      })
      onStatus(
        createStatus({
          phase: "update-failed",
          tone: "error",
          message: createFailureStatusMessage({
            activeReleaseId,
            targetReleaseId: probe.releaseId,
            failure: {
              ...failure,
              failureDetails: failureRecord.failureDetails
            }
          }),
          activeReleaseId,
          targetReleaseId: probe.releaseId,
          failureCode: failure.failureCode,
          failureDetails: failureRecord.failureDetails
        })
      )

      return activeReleaseId
    }
  }

  const scheduleNextSync = (loopId, activeReleaseId, callbacks) => {
    if (!shouldRunLoop(loopId) || !activeReleaseId) {
      return
    }

    clearScheduledSync()
    scheduledSyncHandle = scheduleSync(async () => {
      scheduledSyncHandle = null
      if (!shouldRunLoop(loopId)) {
        return
      }

      let nextActiveReleaseId
      try {
        nextActiveReleaseId = await syncFromServer({
          activeReleaseId,
          onActiveConfig: callbacks.onActiveConfig,
          onStatus: callbacks.onStatus
        })
      } catch (error) {
        // Strict offline mode reports the failed update and keeps the installed release.
        if (!requireCompleteAssets || error.reportedSyncFailure !== true) throw error
        nextActiveReleaseId = activeReleaseId
      }

      if (!shouldRunLoop(loopId)) {
        return
      }

      scheduleNextSync(loopId, nextActiveReleaseId, callbacks)
    }, pollIntervalMs)
  }

  return {
    dispose() {
      disposed = true
      clearScheduledSync()
      revokeResolvedAssetUrls()
    },
    async start({ onActiveConfig = () => {}, onStatus = () => {} } = {}) {
      ensureRuntimeSetup()
      disposed = false
      syncLoopId += 1
      clearScheduledSync()
      const loopId = syncLoopId
      const callbacks = createLoopCallbacks(loopId, onActiveConfig, onStatus)
      const bootState = await loadBootRelease(callbacks.onStatus)
      let activeReleaseId = ""

      if (bootState) {
        if (requireCompleteAssets) callbacks.onActiveConfig(bootState)
        try {
          activeReleaseId = await syncFromServer({
            activeReleaseId: bootState.activeReleaseId,
            onActiveConfig: callbacks.onActiveConfig,
            onStatus: callbacks.onStatus
          })
        } catch (error) {
          // The probe failure has already been persisted and reported by syncFromServer.
          if (!requireCompleteAssets || error.reportedSyncFailure !== true) throw error
          activeReleaseId = bootState.activeReleaseId
        }
      } else {
        callbacks.onStatus(createStatus({ phase: "checking", message: "正在检查新版本" }))
        activeReleaseId = await syncFromServer({
          activeReleaseId: "",
          onActiveConfig: callbacks.onActiveConfig,
          onStatus: callbacks.onStatus
        })
      }

      scheduleNextSync(loopId, activeReleaseId, callbacks)
    },
    async inspectInstalledState() {
      ensureRuntimeSetup()
      return {
        activeReleaseId: await readActiveReleaseId(),
        releases: await listManagedReleases(),
        syncFailure: await readSyncFailure()
      }
    }
  }
}
