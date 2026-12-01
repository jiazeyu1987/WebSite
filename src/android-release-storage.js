export const createAndroidReleaseStorage = (bridge, scope = "") => {
  const documentsByRelease = new Map()
  const assetUrls = new Map()
  const assetKey = (id, hash) => `${id}::${hash}`
  const request = (method, data) => {
    if (!scope) throw Error("ANDROID_STORAGE_SCOPE_REQUIRED")
    return bridge.request(method, { scope, ...data })
  }
  const read = (kind, key) => request("read", { kind, key })
  const write = (kind, key, value) => request("write", { kind, key, value })
  const remove = (kind, key) => request("remove", { kind, key })
  const list = (kind) => request("list", { kind })
  return {
    type: "android-files",
    withScope(nextScope) { return createAndroidReleaseStorage(bridge, nextScope) },
    getMeta: (key) => read("meta", key),
    setMeta: (key, value) => write("meta", key, value),
    deleteMeta: (key) => remove("meta", key),
    async getRelease(releaseId) {
      const snapshot = await request("readRelease", { releaseId })
      if (snapshot.release) {
        documentsByRelease.set(releaseId, new Map(snapshot.documents.map((document) => [document.documentId, document])))
        for (const [key, url] of Object.entries(snapshot.assetUrls)) assetUrls.set(key, url)
      }
      return snapshot.release
    },
    putRelease: (value) => write("releases", value.releaseId, value),
    listReleases: () => list("releases"),
    async deleteRelease(releaseId) {
      for (const record of await list("documents")) {
        if (record.releaseId === releaseId) await remove("documents", JSON.stringify([releaseId, record.document.documentId]))
      }
      await remove("releases", releaseId)
      await request("removeAttachments", { releaseId })
      documentsByRelease.delete(releaseId)
    },
    async putDocument(releaseId, document) {
      await write("documents", JSON.stringify([releaseId, document.documentId]), { releaseId, document })
      documentsByRelease.get(releaseId)?.set(document.documentId, document)
    },
    async getDocument(releaseId, documentId) {
      if (documentsByRelease.has(releaseId)) return documentsByRelease.get(releaseId).get(documentId) ?? null
      return (await read("documents", JSON.stringify([releaseId, documentId])))?.document ?? null
    },
    async listDocumentsByRelease(releaseId) {
      if (documentsByRelease.has(releaseId)) return [...documentsByRelease.get(releaseId).values()]
      return (await list("documents")).filter((r) => r.releaseId === releaseId).map((r) => r.document)
    },
    hasAsset: (assetId, contentHash) => assetUrls.has(assetKey(assetId, contentHash)) ? Promise.resolve(Boolean(assetUrls.get(assetKey(assetId, contentHash)))) : request("hasAsset", { assetId, contentHash }),
    async installAsset(asset, url) {
      await request("installAsset", { asset, url })
      assetUrls.delete(assetKey(asset.assetId, asset.contentHash))
    },
    async deleteAsset(assetId, contentHash) {
      await request("deleteAsset", { assetId, contentHash })
      assetUrls.delete(assetKey(assetId, contentHash))
    },
    async pruneUnreferencedAssets(keys) {
      await request("pruneAssets", { keys: [...keys] })
      for (const key of assetUrls.keys()) if (!keys.has(key)) assetUrls.delete(key)
    },
    resolveAssetUrl: (assetId, contentHash) => {
      const key = assetKey(assetId, contentHash)
      if (!assetUrls.has(key)) return request("assetUrl", { assetId, contentHash })
      if (!assetUrls.get(key)) throw Error(`ANDROID_LOCAL_ASSET_UNAVAILABLE: ${assetId}`)
      return Promise.resolve(assetUrls.get(key))
    },
    revokeResolvedAssetUrls() {},
    async prepareRelease(record, documents) {
      for (const document of documents) {
        for (const attachment of document.attachments ?? []) {
          const inManifest = record.manifest.assets.some((a) => a.assetId === attachment.assetId && a.contentHash === attachment.contentHash)
          if (!inManifest) {
            if (!attachment.url) throw Error(`ANDROID_ATTACHMENT_UNAVAILABLE: ${attachment.fileId}`)
            await request("prepareAttachment", { releaseId: record.releaseId, attachment })
          }
        }
      }
    },
    async resolveAttachmentUrl(attachment, releaseId, manifest) {
      if (manifest.assets.some((a) => a.assetId === attachment.assetId && a.contentHash === attachment.contentHash)) {
        return request("assetUrl", { assetId: attachment.assetId, contentHash: attachment.contentHash })
      }
      return request("attachmentUrl", { releaseId, attachment })
    }
  }
}
