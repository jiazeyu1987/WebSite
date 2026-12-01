import { describe, expect, it, vi } from "vitest"
import { createAndroidReleaseStorage } from "./android-release-storage.js"

const createDiskBridge = () => {
  const records = new Map()
  const request = vi.fn(async (method, data) => {
    const key = `${data.scope}/${data.kind}/${data.key}`
    if (method === "read") return records.get(key) ?? null
    if (method === "readRelease") return { release: records.get(`${data.scope}/releases/${data.releaseId}`) ?? null, documents: [...records.entries()].filter(([k, v]) => k.startsWith(`${data.scope}/documents/`) && v.releaseId === data.releaseId).map(([, v]) => structuredClone(v.document)), assetUrls: {} }
    if (method === "write") { records.set(key, structuredClone(data.value)); return null }
    if (method === "remove") { records.delete(key); return null }
    if (method === "list") return [...records.entries()].filter(([k]) => k.startsWith(`${data.scope}/${data.kind}/`)).map(([, v]) => structuredClone(v))
    if (method === "hasAsset") return true
    if (method === "assetUrl") return `https://appassets.androidplatform.net/offline/${data.assetId}/${data.contentHash}`
    return null
  })
  return { request }
}

describe("Android persistent release adapter (unit contract)", () => {
  it("keeps records across adapter recreation and isolates site/stage", async () => {
    const bridge = createDiskBridge()
    const storage = createAndroidReleaseStorage(bridge).withScope("site::PROD")
    await storage.setMeta("active-release-id", "r1")
    await storage.putRelease({ releaseId: "r1", state: "active" })
    await storage.putDocument("r1", { documentId: "website-index", kind: "website-index" })
    const reboot = createAndroidReleaseStorage(bridge).withScope("site::PROD")
    expect(await reboot.getMeta("active-release-id")).toBe("r1")
    expect(await reboot.getRelease("r1")).toMatchObject({ state: "active" })
    expect(await reboot.getDocument("r1", "website-index")).toMatchObject({ kind: "website-index" })
    expect(await reboot.listDocumentsByRelease("r1")).toHaveLength(1)
    expect(await reboot.listDocumentsByRelease("r2")).toHaveLength(0)
    expect(await createAndroidReleaseStorage(bridge).withScope("site::TEST").getMeta("active-release-id")).toBeNull()
  })

  it("uses persistent local URLs even when runtime asks for network mode", async () => {
    const storage = createAndroidReleaseStorage(createDiskBridge()).withScope("site::PROD")
    expect(await storage.resolveAssetUrl("a1", "hash", "network")).toContain("/offline/a1/hash")
  })

  it("loads an installed release in one native read instead of crossing the bridge for every file", async () => {
    const document = { documentId: "p1", title: "产品" }
    const bridge = { request: vi.fn(async () => ({
      release: { releaseId: "r1", state: "active" }, documents: [document],
      assetUrls: { "a1::hash": "https://appassets.androidplatform.net/offline/a1", "missing::hash": null }
    })) }
    const storage = createAndroidReleaseStorage(bridge).withScope("site::TEST")
    await storage.getRelease("r1")
    expect(await storage.getDocument("r1", "p1")).toEqual(document)
    expect(await storage.listDocumentsByRelease("r1")).toEqual([document])
    expect(await storage.hasAsset("a1", "hash")).toBe(true)
    expect(await storage.hasAsset("missing", "hash")).toBe(false)
    expect(await storage.resolveAssetUrl("a1", "hash")).toContain("/offline/a1")
    expect(bridge.request).toHaveBeenCalledTimes(1)
    expect(bridge.request).toHaveBeenCalledWith("readRelease", { scope: "site::TEST", releaseId: "r1" })
  })

  it("prepares every external attachment before release activation", async () => {
    const bridge = createDiskBridge()
    const storage = createAndroidReleaseStorage(bridge).withScope("site::PROD")
    const attachment = { fileId: "f1", url: "https://content.example/a.pdf", mimeType: "application/pdf", bytes: 20 }
    await storage.prepareRelease({ releaseId: "r1", manifest: { assets: [] } }, [{ documentId: "p1", attachments: [attachment] }])
    expect(bridge.request).toHaveBeenCalledWith("prepareAttachment", expect.objectContaining({ scope: "site::PROD", attachment, releaseId: "r1" }))
  })

  it("propagates native disk and download failures", async () => {
    const storage = createAndroidReleaseStorage({ request: async () => { throw Error("DISK_FULL") } }).withScope("site::PROD")
    await expect(storage.setMeta("active", "r1")).rejects.toThrow("DISK_FULL")
    await expect(storage.installAsset({ assetId: "a", contentHash: "h" }, "/showroom/a")).rejects.toThrow("DISK_FULL")
  })
})
