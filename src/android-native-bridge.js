export const createAndroidNativeBridge = (native, target = window, timeoutMs = 900000) => {
  if (typeof native?.postMessage !== "function") throw Error("ANDROID_HOST_REQUIRED: 请从安卓应用启动。")
  let sequence = 0
  const sessionId = crypto.randomUUID()
  const pending = new Map()
  const onResult = ({ detail }) => {
    const entry = pending.get(detail?.id)
    if (!entry) return
    pending.delete(detail.id)
    clearTimeout(entry.timer)
    if (detail.ok) entry.resolve(detail.value)
    else entry.reject(Error(detail.error || "ANDROID_NATIVE_FAILED"))
  }
  target.addEventListener("android-native-result", onResult)
  return {
    request(method, data = {}) {
      return new Promise((resolve, reject) => {
        const id = `${sessionId}:${++sequence}`
        const timer = setTimeout(() => {
          pending.delete(id)
          reject(Error(`ANDROID_NATIVE_TIMEOUT: ${method}`))
        }, timeoutMs)
        pending.set(id, { resolve, reject, timer })
        try { native.postMessage(JSON.stringify({ id, method, data })) }
        catch (error) { clearTimeout(timer); pending.delete(id); reject(error) }
      })
    },
    dispose() {
      target.removeEventListener("android-native-result", onResult)
      for (const entry of pending.values()) {
        clearTimeout(entry.timer)
        entry.reject(Error("ANDROID_NATIVE_DISPOSED"))
      }
      pending.clear()
    }
  }
}
