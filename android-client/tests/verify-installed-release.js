// Read-only final verification, executed with playwright-cli run-code --filename.
async (page) => page.evaluate(async () => {
  const call = (method, data) => new Promise((resolve, reject) => {
    const id = `verify-${crypto.randomUUID()}`
    const listener = ({ detail }) => {
      if (detail.id !== id) return
      window.removeEventListener("android-native-result", listener)
      clearTimeout(timer)
      detail.ok ? resolve(detail.value) : reject(Error(detail.error))
    }
    const timer = setTimeout(() => {
      window.removeEventListener("android-native-result", listener)
      reject(Error("Native verification timeout"))
    }, 30000)
    window.addEventListener("android-native-result", listener)
    AndroidOffline.postMessage(JSON.stringify({ id, method, data }))
  })
  const config = await call("config", {})
  if (config.stage !== "TEST") throw Error("Verification requires the TEST APK")
  const scope = `${config.siteKey}::${config.stage}`
  const active = await call("read", { scope, kind: "meta", key: "active-release-id" })
  const snapshot = await call("readRelease", { scope, releaseId: active })
  const urls = Object.values(snapshot.assetUrls)
  if (snapshot.release.assetInstallState !== "complete" || urls.length !== snapshot.release.manifest.assets.length || urls.some((url) => !url?.startsWith("https://appassets.androidplatform.net/offline/"))) throw Error("Installed release is incomplete")
  const attachments = snapshot.documents.flatMap((document) => document.attachments ?? [])
  return {
    config, active, state: snapshot.release.state, assetInstallState: snapshot.release.assetInstallState,
    documents: snapshot.documents.length, assets: urls.length,
    mediaBytes: snapshot.release.manifest.assets.reduce((sum, asset) => sum + asset.bytes, 0),
    attachmentFormats: [...new Set(attachments.map((attachment) => attachment.mimeType))],
    attachments: attachments.length,
    visibleImages: [...document.images].map((image) => ({ loaded: image.complete && image.naturalWidth > 0, local: image.currentSrc.startsWith("https://appassets.androidplatform.net/") }))
  }
})
