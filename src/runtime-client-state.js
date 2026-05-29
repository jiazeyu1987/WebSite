export const SHOWROOM_RUNTIME_CLIENT_STATE_VERSION = "20260529-stale-browser-reset-v1"
export const SHOWROOM_RUNTIME_CLIENT_STATE_VERSION_KEY = "showroom-runtime-client-state-version"

export const SHOWROOM_RUNTIME_RESETTABLE_LOCAL_STORAGE_KEYS = [
  "showroom-language",
  "medical-kiosk-language",
  "medical-kiosk-company-detail-settings"
]

export const SHOWROOM_RUNTIME_RESETTABLE_DATABASE_NAMES = ["showroom-release-delivery-v1"]
export const SHOWROOM_RUNTIME_RESETTABLE_CACHE_NAMES = ["showroom-release-assets-v1"]

const safeGetStorageItem = (storage, key) => {
  if (!storage || typeof storage.getItem !== "function") {
    return null
  }

  try {
    return storage.getItem(key)
  } catch {
    return null
  }
}

const safeRemoveStorageItem = (storage, key) => {
  if (!storage || typeof storage.removeItem !== "function") {
    return
  }

  try {
    storage.removeItem(key)
  } catch {
    // Ignore storage removal failures so the runtime can still boot.
  }
}

const safeSetStorageItem = (storage, key, value) => {
  if (!storage || typeof storage.setItem !== "function") {
    return
  }

  try {
    storage.setItem(key, value)
  } catch {
    // Ignore storage write failures so the runtime can still boot.
  }
}

const deleteDatabaseByName = (indexedDb, databaseName) =>
  new Promise((resolve) => {
    if (!indexedDb || typeof indexedDb.deleteDatabase !== "function") {
      resolve(false)
      return
    }

    try {
      const request = indexedDb.deleteDatabase(databaseName)

      if (!request || typeof request.addEventListener !== "function") {
        resolve(true)
        return
      }

      const finish = () => resolve(true)
      request.addEventListener("success", finish, { once: true })
      request.addEventListener("error", finish, { once: true })
      request.addEventListener("blocked", finish, { once: true })
    } catch {
      resolve(false)
    }
  })

const deleteNamedCaches = async (cachesApi, cacheNames) => {
  if (!cachesApi || typeof cachesApi.keys !== "function" || typeof cachesApi.delete !== "function") {
    return
  }

  try {
    const existingCaches = await cachesApi.keys()
    for (const cacheName of cacheNames) {
      if (existingCaches.includes(cacheName)) {
        await cachesApi.delete(cacheName)
      }
    }
  } catch {
    // Ignore cache cleanup failures so the runtime can still boot.
  }
}

export const reconcileRuntimeClientState = async ({
  storage = globalThis.localStorage ?? null,
  indexedDb = globalThis.indexedDB ?? null,
  cachesApi = globalThis.caches ?? null,
  expectedVersion = SHOWROOM_RUNTIME_CLIENT_STATE_VERSION
} = {}) => {
  const currentVersion = safeGetStorageItem(storage, SHOWROOM_RUNTIME_CLIENT_STATE_VERSION_KEY)

  if (currentVersion === expectedVersion) {
    return {
      resetApplied: false,
      version: expectedVersion
    }
  }

  for (const key of SHOWROOM_RUNTIME_RESETTABLE_LOCAL_STORAGE_KEYS) {
    safeRemoveStorageItem(storage, key)
  }

  for (const databaseName of SHOWROOM_RUNTIME_RESETTABLE_DATABASE_NAMES) {
    await deleteDatabaseByName(indexedDb, databaseName)
  }

  await deleteNamedCaches(cachesApi, SHOWROOM_RUNTIME_RESETTABLE_CACHE_NAMES)
  safeSetStorageItem(storage, SHOWROOM_RUNTIME_CLIENT_STATE_VERSION_KEY, expectedVersion)

  return {
    resetApplied: true,
    version: expectedVersion,
    previousVersion: currentVersion
  }
}
