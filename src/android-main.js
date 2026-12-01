import "./runtime-playback-button.css"
import "./button-control-icons.css"
import "./medical-kiosk.css"
import "./showroom-app.css"
import { createMedicalKioskApp } from "./medical-kiosk.js"
import { createShowroomReleaseRuntime } from "./showroom-release-runtime.js"
import { createAndroidNativeBridge } from "./android-native-bridge.js"
import { createAndroidReleaseStorage } from "./android-release-storage.js"

const root = document.getElementById("app")
const start = async () => {
  if (!globalThis.structuredClone || !globalThis.crypto?.subtle || !CSS.supports("height", "100dvh")) {
    throw Error("ANDROID_WEBVIEW_TOO_OLD: 请更新 Android System WebView（至少 Chromium 108）。")
  }
  const bridge = createAndroidNativeBridge(window.AndroidOffline)
  const config = await bridge.request("config")
  const releaseRuntime = createShowroomReleaseRuntime({
    siteKey: config.siteKey,
    stage: config.stage,
    storage: createAndroidReleaseStorage(bridge),
    fetchImpl: async (url) => {
      const result = await bridge.request("fetchJson", { url })
      return new Response(result.text, { status: result.status, headers: { "Content-Type": "application/json" } })
    },
    requireCompleteAssets: true,
    reportInstallProgress: true,
    deferAssetInstall: false,
    syncConcurrency: 1
  })
  createMedicalKioskApp(root, {
    showLoadingStatus: true,
    releaseRuntime,
    openAttachment: (attachment) => bridge.request("openAttachment", { attachment })
  })
  window.__androidGoBack = () => {
    const back = root.querySelector("[data-back-to-gallery], [data-company-back]")
    if (!back) return false
    back.click()
    return true
  }
}
start().catch((error) => { root.textContent = `安卓展厅启动失败：${error.message}` })
