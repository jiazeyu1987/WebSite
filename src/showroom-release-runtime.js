import {
  ASSET_BASE_URL,
  MAX_LOCAL_CACHE_BYTES,
  MAX_LOCAL_RELEASES,
  RELEASE_POLL_INTERVAL_MS,
  RELEASE_CURRENT_ENDPOINT,
  RELEASE_MANIFEST_BASE,
  STAGING_TTL_HOURS,
  SYNC_CONCURRENCY,
  buildReleaseAssetUrl,
  buildReleaseDocumentUrl,
  buildReleaseManifestUrl,
  createSha256Hex,
  createDocumentIntegrityPayload,
  inspectShowroomBackendPayload,
  mapInstalledReleaseDocumentsToShowroomConfig,
  mapReleaseCurrentProbe,
  mapReleaseDocumentPayload,
  mapReleaseManifest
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
  revokeObjectUrl = (url) => URL.revokeObjectURL(url)
} = {}) => {
  if (!globalThis.indexedDB) {
    return null
  }

  let databasePromise = null
  const resolvedAssetUrls = new Set()
  const hasCacheStorage = Boolean(globalThis.caches?.open)

  const getDatabase = () => {
    databasePromise ??= openReleaseDatabase()
    return databasePromise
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

  const getCache = async () => (hasCacheStorage ? globalThis.caches.open(RELEASE_CACHE_NAME) : null)

  const getAssetRecord = async (assetId, contentHash) =>
    runReadonly([RELEASE_ASSET_STORE], async (transaction) =>
      requestToPromise(transaction.objectStore(RELEASE_ASSET_STORE).get(toAssetKey(assetId, contentHash)))
    )

  return {
    type: "browser",
    async getMeta(key) {
      return runReadonly([RELEASE_META_STORE], async (transaction) =>
        requestToPromise(transaction.objectStore(RELEASE_META_STORE).get(key))
      )
    },
    async setMeta(key, value) {
      await runReadwrite([RELEASE_META_STORE], async (transaction) =>
        requestToPromise(transaction.objectStore(RELEASE_META_STORE).put(value, key))
      )
    },
    async deleteMeta(key) {
      await runReadwrite([RELEASE_META_STORE], async (transaction) =>
        requestToPromise(transaction.objectStore(RELEASE_META_STORE).delete(key))
      )
    },
    async getRelease(releaseId) {
      return runReadonly([RELEASE_RECORD_STORE], async (transaction) =>
        requestToPromise(transaction.objectStore(RELEASE_RECORD_STORE).get(releaseId))
      )
    },
    async listReleases() {
      return runReadonly([RELEASE_RECORD_STORE], async (transaction) =>
        requestToPromise(transaction.objectStore(RELEASE_RECORD_STORE).getAll())
      )
    },
    async putRelease(record) {
      await runReadwrite([RELEASE_RECORD_STORE], async (transaction) =>
        requestToPromise(transaction.objectStore(RELEASE_RECORD_STORE).put(record))
      )
    },
    async deleteRelease(releaseId) {
      await runReadwrite([RELEASE_RECORD_STORE, RELEASE_DOCUMENT_STORE], async (transaction) => {
        await requestToPromise(transaction.objectStore(RELEASE_RECORD_STORE).delete(releaseId))
        const index = transaction.objectStore(RELEASE_DOCUMENT_STORE).index("byReleaseId")
        const documents = await requestToPromise(index.getAll(IDBKeyRange.only(releaseId)))
        for (const record of documents) {
          await requestToPromise(transaction.objectStore(RELEASE_DOCUMENT_STORE).delete(record.key))
        }
      })
    },
    async putDocument(releaseId, document) {
      await runReadwrite([RELEASE_DOCUMENT_STORE], async (transaction) =>
        requestToPromise(
          transaction.objectStore(RELEASE_DOCUMENT_STORE).put({
            key: toDocumentKey(releaseId, document.documentId),
            releaseId,
            documentId: document.documentId,
            document
          })
        )
      )
    },
    async getDocument(releaseId, documentId) {
      return runReadonly([RELEASE_DOCUMENT_STORE], async (transaction) =>
        fromDocumentRecord(
          await requestToPromise(transaction.objectStore(RELEASE_DOCUMENT_STORE).get(toDocumentKey(releaseId, documentId)))
        )
      )
    },
    async listDocumentsByRelease(releaseId) {
      return runReadonly([RELEASE_DOCUMENT_STORE], async (transaction) => {
        const records = await requestToPromise(
          transaction.objectStore(RELEASE_DOCUMENT_STORE).index("byReleaseId").getAll(IDBKeyRange.only(releaseId))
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
            key: toAssetKey(asset.assetId, asset.contentHash),
            assetId: asset.assetId,
            contentHash: asset.contentHash,
            mimeType: asset.mimeType,
            bytes: bytes.slice(0)
          })
        )
      )
    },
    async deleteAsset(assetId, contentHash) {
      const cache = await getCache()
      if (cache) {
        await cache.delete(buildReleaseAssetUrl(assetId, contentHash, { assetBaseUrl }))
        return
      }

      await runReadwrite([RELEASE_ASSET_STORE], async (transaction) =>
        requestToPromise(transaction.objectStore(RELEASE_ASSET_STORE).delete(toAssetKey(assetId, contentHash)))
      )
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
        resolvedAssetUrls.add(url)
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
      resolvedAssetUrls.add(url)
      return url
    },
    revokeResolvedAssetUrls() {
      for (const url of resolvedAssetUrls) {
        revokeObjectUrl(url)
      }
      resolvedAssetUrls.clear()
    }
  }
}

export const createMemoryReleaseStorage = ({
  assetBaseUrl = ASSET_BASE_URL
} = {}) => {
  const meta = new Map()
  const releases = new Map()
  const documents = new Map()
  const assets = new Map()

  return {
    type: "memory",
    async getMeta(key) {
      return meta.has(key) ? structuredClone(meta.get(key)) : undefined
    },
    async setMeta(key, value) {
      meta.set(key, structuredClone(value))
    },
    async deleteMeta(key) {
      meta.delete(key)
    },
    async getRelease(releaseId) {
      return releases.has(releaseId) ? structuredClone(releases.get(releaseId)) : undefined
    },
    async listReleases() {
      return Array.from(releases.values(), (record) => structuredClone(record))
    },
    async putRelease(record) {
      releases.set(record.releaseId, structuredClone(record))
    },
    async deleteRelease(releaseId) {
      releases.delete(releaseId)
      for (const key of Array.from(documents.keys())) {
        if (key.startsWith(`${releaseId}::`)) {
          documents.delete(key)
        }
      }
    },
    async putDocument(releaseId, document) {
      documents.set(toDocumentKey(releaseId, document.documentId), structuredClone(document))
    },
    async getDocument(releaseId, documentId) {
      const key = toDocumentKey(releaseId, documentId)
      return documents.has(key) ? structuredClone(documents.get(key)) : undefined
    },
    async listDocumentsByRelease(releaseId) {
      const prefix = `${releaseId}::`
      return Array.from(documents.entries())
        .filter(([key]) => key.startsWith(prefix))
        .map(([, document]) => structuredClone(document))
    },
    async hasAsset(assetId, contentHash) {
      return assets.has(`${assetId}::${contentHash}`)
    },
    async putAsset(asset, bytes) {
      assets.set(`${asset.assetId}::${asset.contentHash}`, {
        asset: structuredClone(asset),
        bytes: bytes.slice(0)
      })
    },
    async deleteAsset(assetId, contentHash) {
      assets.delete(`${assetId}::${contentHash}`)
    },
    async resolveAssetUrl(assetId, contentHash) {
      return buildReleaseAssetUrl(assetId, contentHash, { assetBaseUrl })
    },
    revokeResolvedAssetUrls() {},
    async inspectAssetKeys() {
      return Array.from(assets.keys()).sort()
    }
  }
}

const normalizeFailure = (error, fallbackCode, fallbackStep) => ({
  failureCode:
    typeof error?.code === "string" && error.code.trim() !== "" ? error.code.trim() : fallbackCode,
  failedStep:
    typeof error?.details?.failedStep === "string" && error.details.failedStep.trim() !== ""
      ? error.details.failedStep.trim()
      : fallbackStep
})

const createBackendPayloadRuntimeError = ({ payloadInfo, fallbackCode, fallbackStep, endpoint, status }) => {
  const code = payloadInfo.code || (typeof status === "number" ? String(status) : fallbackCode)
  const message =
    payloadInfo.message || (typeof status === "number" ? `request failed with ${status}.` : "unknown error")
  return createRuntimeError(
    code,
    `${fallbackCode}: backend returned code ${code} (${message}) from ${endpoint}.`,
    { failedStep: fallbackStep, status, backendCode: payloadInfo.code || "" }
  )
}

const verifyTextHash = async (text, expectedHash, fallbackCode, fallbackStep) => {
  const actualHash = await createSha256Hex(text)
  if (actualHash !== expectedHash) {
    throw createRuntimeError(
      fallbackCode,
      `${fallbackCode}: expected ${expectedHash} but received ${actualHash}.`,
      { failedStep: fallbackStep }
    )
  }
}

const verifyDeclaredHash = (actualHash, expectedHash, fallbackCode, fallbackStep) => {
  if (actualHash !== expectedHash) {
    throw createRuntimeError(
      fallbackCode,
      `${fallbackCode}: expected ${expectedHash} but received ${actualHash}.`,
      { failedStep: fallbackStep }
    )
  }
}

const verifyBytesHash = async (bytes, expectedHash, fallbackCode, fallbackStep) => {
  const actualHash = await createSha256Hex(bytes)
  if (actualHash !== expectedHash) {
    throw createRuntimeError(
      fallbackCode,
      `${fallbackCode}: expected ${expectedHash} but received ${actualHash}.`,
      { failedStep: fallbackStep }
    )
  }
}

const createStatus = ({ phase, message, tone = "info", activeReleaseId = "", targetReleaseId = "", failureCode = "" }) => ({
  phase,
  message,
  tone,
  activeReleaseId,
  targetReleaseId,
  failureCode
})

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

  const runWorker = async () => {
    while (cursor < items.length) {
      const index = cursor
      cursor += 1
      results[index] = await iteratee(items[index], index)
    }
  }

  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, () => runWorker()))
  return results
}

export const createShowroomReleaseRuntime = ({
  fetchImpl = globalThis.fetch,
  storage = createBrowserReleaseStorage(),
  currentEndpoint = RELEASE_CURRENT_ENDPOINT,
  manifestBaseUrl = RELEASE_MANIFEST_BASE,
  assetBaseUrl = ASSET_BASE_URL,
  syncConcurrency = SYNC_CONCURRENCY,
  maxLocalReleases = MAX_LOCAL_RELEASES,
  maxLocalCacheBytes = MAX_LOCAL_CACHE_BYTES,
  stagingTtlHours = STAGING_TTL_HOURS,
  pollIntervalMs = RELEASE_POLL_INTERVAL_MS,
  scheduleSync = (callback, delayMs) => globalThis.setTimeout(callback, delayMs),
  cancelScheduledSync = (handle) => globalThis.clearTimeout(handle),
  now = () => Date.now()
} = {}) => {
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
      if (documentEntry.kind !== "product-detail") {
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

    return mapInstalledReleaseDocumentsToShowroomConfig({
      websiteIndex,
      productDetails,
      assetUrlResolver: (asset) => storage.resolveAssetUrl(asset.assetId, asset.contentHash, assetMode)
    })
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
        referenced.add(`${asset.assetId}::${asset.contentHash}`)
      }
    }

    return referenced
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

  const removeReleaseAssetsIfUnreferenced = async (releaseIdsToDelete) => {
    const remainingReleases = await listManagedReleases()
    const remainingIds = remainingReleases
      .map((release) => release.releaseId)
      .filter((releaseId) => !releaseIdsToDelete.includes(releaseId))
    const referenced = await collectReferencedAssets(remainingIds)

    for (const releaseId of releaseIdsToDelete) {
      const releaseRecord = await storage.getRelease(releaseId)
      if (!releaseRecord) {
        continue
      }

      for (const asset of releaseRecord.manifest.assets) {
        const key = `${asset.assetId}::${asset.contentHash}`
        if (referenced.has(key)) {
          continue
        }

        await storage.deleteAsset(asset.assetId, asset.contentHash)
      }
    }
  }

  const pruneTransientReleases = async ({ expiredOnly = true, activeReleaseId = "" } = {}) => {
    const releases = await listManagedReleases()
    const expireBefore = now() - stagingTtlHours * 60 * 60 * 1000
    const toDelete = releases
      .filter((release) => release.state === "staging" || release.state === "failed")
      .filter((release) => release.releaseId !== activeReleaseId)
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
      await removeReleaseAssetsIfUnreferenced(toDelete)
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
        const key = `${asset.assetId}::${asset.contentHash}`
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
      await removeReleaseAssetsIfUnreferenced(toDelete)
    }
  }

  const ensureQuotaForInstall = async (requiredBytes, activeReleaseId) => {
    await pruneTransientReleases({ expiredOnly: false, activeReleaseId })
    await enforceRetentionLimits()

    if ((await getManagedBytes()) + requiredBytes <= maxLocalCacheBytes) {
      return true
    }

    const releases = await listManagedReleases()
    const retained = releases
      .filter((release) => release.state === "retained" && release.releaseId !== activeReleaseId)
      .sort((left, right) => Date.parse(left.installedAt ?? left.publishedAt ?? 0) - Date.parse(right.installedAt ?? right.publishedAt ?? 0))

    for (const release of retained) {
      await storage.deleteRelease(release.releaseId)
      await removeReleaseAssetsIfUnreferenced([release.releaseId])

      if ((await getManagedBytes()) + requiredBytes <= maxLocalCacheBytes) {
        return true
      }
    }

    return (await getManagedBytes()) + requiredBytes <= maxLocalCacheBytes
  }

  const fetchCurrentProbe = async () => {
    const response = await fetchImpl(currentEndpoint, {
      headers: REQUEST_ACCEPT_JSON
    })
    const probe = mapReleaseCurrentProbe(
      await readJsonResponsePayload(response, "SHOWROOM_RELEASE_CURRENT_UNAVAILABLE", "probe-current", currentEndpoint)
    )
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
    verifyDeclaredHash(parsed?.manifestHash, manifestHash, "SHOWROOM_RELEASE_MANIFEST_HASH_MISMATCH", "verify-manifest")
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
    await verifyTextHash(
      createDocumentIntegrityPayload(parsed),
      documentEntry.contentHash,
      "SHOWROOM_RELEASE_DOCUMENT_HASH_MISMATCH",
      `verify-${documentEntry.documentId}`
    )
    return mapReleaseDocumentPayload(parsed)
  }

  const fetchAndStoreAsset = async (asset) => {
    if (await storage.hasAsset(asset.assetId, asset.contentHash)) {
      return
    }

    const url = buildReleaseAssetUrl(asset.assetId, asset.contentHash, { assetBaseUrl })
    const response = await fetchImpl(url, {
      headers: {
        Accept: asset.mimeType
      }
    })

    if (!response.ok) {
      throw createRuntimeError(
        "SHOWROOM_RELEASE_ASSET_UNAVAILABLE",
        `SHOWROOM_RELEASE_ASSET_UNAVAILABLE: ${asset.assetId}@${asset.contentHash} failed with ${response.status}.`,
        { failedStep: `download-asset-${asset.assetId}`, status: response.status }
      )
    }

    const bytes = arrayBufferToUint8Array(await response.arrayBuffer())
    await verifyBytesHash(
      bytes,
      asset.contentHash,
      "SHOWROOM_RELEASE_ASSET_HASH_MISMATCH",
      `verify-asset-${asset.assetId}`
    )
    await storage.putAsset(asset, bytes)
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
    const requiredBytes = await estimateInstallBytesToAdd(manifest, manifestBytes)
    if (!(await ensureQuotaForInstall(requiredBytes, activeReleaseId))) {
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

    const documents = await mapWithConcurrency(manifest.documents, syncConcurrency, (documentEntry) =>
      fetchDocument(probe.releaseId, documentEntry)
    )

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

    await mapWithConcurrency(manifest.assets, syncConcurrency, (asset) => fetchAndStoreAsset(asset))

    const verifiedRecord = {
      ...stagingRecord,
      state: "verified",
      lastVerifiedAt: nowIso(now)
    }
    await storage.putRelease(verifiedRecord)
    return verifiedRecord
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

    const config = await buildConfigFromRelease(activeReleaseId, "cache-object-url")
    const failure = await readSyncFailure()
    if (failure) {
      onStatus(
        createStatus({
          phase: "update-failed",
          tone: "error",
          message: `更新失败，当前仍运行 release ${activeReleaseId}`,
          activeReleaseId,
          targetReleaseId: failure.targetReleaseId ?? "",
          failureCode: failure.failureCode ?? ""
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
        failureAt: nowIso(now)
      })
      onStatus(
        createStatus({
          phase: "update-failed",
          tone: "error",
          message: `更新失败，当前仍运行 release ${activeReleaseId}`,
          activeReleaseId,
          failureCode: failure.failureCode
        })
      )
      return activeReleaseId
    }

    if (probe.releaseId === activeReleaseId) {
      await clearSyncFailure()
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
        failureAt: nowIso(now)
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
          failureAt: failureRecord.failureAt
        })
      }

      onStatus(
        createStatus({
          phase: "update-failed",
          tone: "error",
          message: `更新失败，当前仍运行 release ${activeReleaseId}`,
          activeReleaseId,
          targetReleaseId: probe.releaseId,
          failureCode: failure.failureCode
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

      const nextActiveReleaseId = await syncFromServer({
        activeReleaseId,
        onActiveConfig: callbacks.onActiveConfig,
        onStatus: callbacks.onStatus
      })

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
      disposed = false
      syncLoopId += 1
      clearScheduledSync()
      const loopId = syncLoopId
      const callbacks = createLoopCallbacks(loopId, onActiveConfig, onStatus)
      const bootState = await loadBootRelease(callbacks.onStatus)
      let activeReleaseId = ""

      if (bootState) {
        callbacks.onActiveConfig(bootState)
        activeReleaseId = await syncFromServer({
          activeReleaseId: bootState.activeReleaseId,
          onActiveConfig: callbacks.onActiveConfig,
          onStatus: callbacks.onStatus
        })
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
      return {
        activeReleaseId: await readActiveReleaseId(),
        releases: await listManagedReleases(),
        syncFailure: await readSyncFailure()
      }
    }
  }
}
