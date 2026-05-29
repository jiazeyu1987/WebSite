import { describe, expect, it, vi } from "vitest"
import {
  SHOWROOM_RUNTIME_CLIENT_STATE_VERSION,
  SHOWROOM_RUNTIME_CLIENT_STATE_VERSION_KEY,
  SHOWROOM_RUNTIME_RESETTABLE_CACHE_NAMES,
  SHOWROOM_RUNTIME_RESETTABLE_DATABASE_NAMES,
  SHOWROOM_RUNTIME_RESETTABLE_LOCAL_STORAGE_KEYS,
  reconcileRuntimeClientState
} from "./runtime-client-state.js"

class MemoryStorage {
  constructor(initialEntries = []) {
    this.map = new Map(initialEntries)
  }

  getItem(key) {
    return this.map.has(key) ? this.map.get(key) : null
  }

  setItem(key, value) {
    this.map.set(key, String(value))
  }

  removeItem(key) {
    this.map.delete(key)
  }
}

const createSuccessfulRequest = () => ({
  addEventListener(eventName, listener) {
    if (eventName === "success") {
      queueMicrotask(listener)
    }
  }
})

describe("reconcileRuntimeClientState", () => {
  it("purges incompatible Website client state and stores the current runtime version", async () => {
    const storage = new MemoryStorage([
      [SHOWROOM_RUNTIME_CLIENT_STATE_VERSION_KEY, "legacy-v0"],
      ["medical-kiosk-language", "en"],
      [
        "medical-kiosk-company-detail-settings",
        JSON.stringify({
          titleFontSize: 1,
          cardTitleFontSize: 1,
          detailTextFontSize: 1,
          imageTextFontSize: 1,
          voiceTextFontSize: 1,
          cardLabelTextColor: "#ff00ff",
          audioVolume: 1
        })
      ]
    ])
    const deletedDatabases = []
    const deletedCaches = []

    const result = await reconcileRuntimeClientState({
      storage,
      indexedDb: {
        deleteDatabase(name) {
          deletedDatabases.push(name)
          return createSuccessfulRequest()
        }
      },
      cachesApi: {
        keys: vi.fn(async () => [...SHOWROOM_RUNTIME_RESETTABLE_CACHE_NAMES, "unrelated-cache"]),
        delete: vi.fn(async (name) => {
          deletedCaches.push(name)
          return true
        })
      }
    })

    expect(result.resetApplied).toBe(true)
    expect(result.version).toBe(SHOWROOM_RUNTIME_CLIENT_STATE_VERSION)
    expect(storage.getItem(SHOWROOM_RUNTIME_CLIENT_STATE_VERSION_KEY)).toBe(SHOWROOM_RUNTIME_CLIENT_STATE_VERSION)

    for (const key of SHOWROOM_RUNTIME_RESETTABLE_LOCAL_STORAGE_KEYS) {
      expect(storage.getItem(key)).toBeNull()
    }

    expect(deletedDatabases).toEqual(SHOWROOM_RUNTIME_RESETTABLE_DATABASE_NAMES)
    expect(deletedCaches).toEqual(SHOWROOM_RUNTIME_RESETTABLE_CACHE_NAMES)
  })

  it("keeps compatible Website client state untouched", async () => {
    const storage = new MemoryStorage([
      [SHOWROOM_RUNTIME_CLIENT_STATE_VERSION_KEY, SHOWROOM_RUNTIME_CLIENT_STATE_VERSION],
      ["medical-kiosk-language", "zh"]
    ])
    const deletedDatabases = []
    const deletedCaches = []

    const result = await reconcileRuntimeClientState({
      storage,
      indexedDb: {
        deleteDatabase(name) {
          deletedDatabases.push(name)
          return createSuccessfulRequest()
        }
      },
      cachesApi: {
        keys: vi.fn(async () => ["showroom-release-assets-v1"]),
        delete: vi.fn(async (name) => {
          deletedCaches.push(name)
          return true
        })
      }
    })

    expect(result.resetApplied).toBe(false)
    expect(storage.getItem("medical-kiosk-language")).toBe("zh")
    expect(deletedDatabases).toEqual([])
    expect(deletedCaches).toEqual([])
  })
})
