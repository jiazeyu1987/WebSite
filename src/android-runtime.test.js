import { describe, expect, it } from "vitest"
import { createMemoryReleaseStorage, createShowroomReleaseRuntime } from "./showroom-release-runtime.js"
import { createMockShowroomReleaseFixture } from "./showroom-release-fixture.js"
import { createMockShowroomWebsiteConfig } from "./showroom-website-config.mock.js"

// Unit-level release fixture only; this is not real-data or device E2E evidence.
describe("strict offline runtime", () => {
  const setup = async () => {
    const websiteConfig = createMockShowroomWebsiteConfig()
    websiteConfig.showrooms = websiteConfig.showrooms.slice(0, 1)
    websiteConfig.showrooms[0].products = websiteConfig.showrooms[0].items.filter((item) => item.itemType === "PRODUCT").map((item) => ({ ...item, productId: item.itemId, productCode: item.itemCode, attachments: item.attachments ?? [] }))
    const fixture = await createMockShowroomReleaseFixture({ websiteConfig })
    const scope = { siteKey: "yingtai-showroom", stage: "TEST" }
    const routes = fixture.buildRoutes({ scope, currentEndpoint: "/showroom/sites/yingtai-showroom/stages/TEST/release/current", manifestBaseUrl: "/showroom/sites/yingtai-showroom/stages/TEST/release", assetBaseUrl: "/showroom/sites/yingtai-showroom/stages/TEST/assets" })
    const storage = createMemoryReleaseStorage()
    for (const payload of [fixture.probe, fixture.manifest, ...fixture.documents.values()]) Object.assign(payload, scope)
    const fetchImpl = async (url) => {
      if (url === routes.currentEndpoint) return new Response(JSON.stringify(fixture.probe))
      if (url === routes.manifestUrl) return new Response(JSON.stringify(fixture.manifest))
      for (const [id, route] of routes.documentUrls) if (url === route) return new Response(JSON.stringify(fixture.documents.get(id)))
      for (const [key, route] of routes.assetUrls) if (url === route) return new Response(fixture.assets.get(key.split("::")[0]).body)
      throw Error(`Unexpected URL ${url}`)
    }
    return { fixture, storage, scope, fetchImpl }
  }
  it("renders installed content immediately before a stalled network probe", async () => {
    const { storage, scope, fetchImpl } = await setup()
    const runtime = createShowroomReleaseRuntime({ ...scope, storage, fetchImpl, pollIntervalMs: 0, requireCompleteAssets: true })
    await runtime.start()
    runtime.dispose()
    let renderCount = 0
    let releaseProbe
    const reboot = createShowroomReleaseRuntime({ ...scope, storage, pollIntervalMs: 0, requireCompleteAssets: true, fetchImpl: () => new Promise((resolve) => { releaseProbe = resolve }) })
    const started = reboot.start({ onActiveConfig: () => { renderCount++ } })
    for (let i = 0; i < 200; i++) await Promise.resolve()
    expect(renderCount).toBe(1)
    releaseProbe(new Response("{}", { status: 503 }))
    await expect(started).resolves.toBeUndefined()
    reboot.dispose()
  })
  it("reports completed document and media counts during a full installation", async () => {
    const { storage, scope, fetchImpl, fixture } = await setup()
    const statuses = []
    const runtime = createShowroomReleaseRuntime({ ...scope, storage, fetchImpl, pollIntervalMs: 0, requireCompleteAssets: true, reportInstallProgress: true })
    try { await runtime.start({ onStatus: (status) => statuses.push(status) }) }
    finally { runtime.dispose() }
    expect(statuses.some((s) => s.message.includes(`文档 ${fixture.manifest.documents.length} / ${fixture.manifest.documents.length}`))).toBe(true)
    expect(statuses.some((s) => s.message.includes(`媒体 ${fixture.manifest.assets.length} / ${fixture.manifest.assets.length}`))).toBe(true)
  })
  it("reuses verified media when the user retries an interrupted Android install", async () => {
    const { storage, scope, fetchImpl } = await setup()
    const requests = []
    const runtime = createShowroomReleaseRuntime({ ...scope, storage, requireCompleteAssets: true, syncConcurrency: 1, pollIntervalMs: 0,
      fetchImpl: async (url) => {
        if (url.includes('/assets/')) {
          requests.push(url)
          if (requests.length === 2) throw Error('short file')
        }
        return fetchImpl(url)
      } })
    try {
      await expect(runtime.start()).rejects.toThrow('short file')
      expect(await storage.withScope('yingtai-showroom::TEST').getMeta('active-release-id')).toBeFalsy()
      await runtime.start()
      expect(requests.filter((url) => url === requests[0])).toHaveLength(1)
      expect(requests.filter((url) => url === requests[1])).toHaveLength(2)
    } finally { runtime.dispose() }
  })
  it("does not activate a release if native attachment preparation fails", async () => {
    const { storage, scope, fetchImpl } = await setup()
    const scoped = storage.withScope("yingtai-showroom::TEST")
    const originalWithScope = storage.withScope
    storage.withScope = (...args) => ({ ...originalWithScope(...args), prepareRelease: async () => { throw Error("ATTACHMENT_DOWNLOAD_FAILED") } })
    const runtime = createShowroomReleaseRuntime({ ...scope, storage, fetchImpl, pollIntervalMs: 0, requireCompleteAssets: true })
    await expect(runtime.start()).rejects.toThrow("ATTACHMENT_DOWNLOAD_FAILED")
    expect(await scoped.getMeta("active-release-id")).toBeUndefined()
    runtime.dispose()
  })
  it("keeps reporting offline failures and schedules another check", async () => {
    const { storage, scope, fetchImpl } = await setup()
    const first = createShowroomReleaseRuntime({ ...scope, storage, fetchImpl, pollIntervalMs: 0 })
    await first.start()
    first.dispose()
    const scheduled = []
    const statuses = []
    const reboot = createShowroomReleaseRuntime({ ...scope, storage, requireCompleteAssets: true,
      fetchImpl: async () => { throw Error("offline") },
      scheduleSync: (callback) => { scheduled.push(callback); return scheduled.length }, cancelScheduledSync() {} })
    await reboot.start({ onStatus: (s) => statuses.push(s) })
    expect(scheduled).toHaveLength(1)
    await expect(scheduled[0]()).resolves.toBeUndefined()
    expect(scheduled).toHaveLength(2)
    expect(statuses.filter((s) => s.phase === "update-failed").length).toBeGreaterThanOrEqual(2)
    reboot.dispose()
  })
})
