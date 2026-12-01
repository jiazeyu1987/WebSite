import { describe, expect, it, vi } from "vitest"
import { createAndroidNativeBridge } from "./android-native-bridge.js"

describe("Android native bridge", () => {
  it("does not reuse request IDs after a page recreates the bridge", async () => {
    const target = new EventTarget()
    const messages = []
    const native = { postMessage: (message) => messages.push(JSON.parse(message)) }
    const previous = createAndroidNativeBridge(native, target, 1000)
    const discarded = expect(previous.request("read")).rejects.toThrow("ANDROID_NATIVE_DISPOSED")
    previous.dispose()
    await discarded
    const current = createAndroidNativeBridge(native, target, 1000)
    const value = current.request("read")
    target.dispatchEvent(new CustomEvent("android-native-result", { detail: { id: messages[0].id, ok: true, value: "stale" } }))
    target.dispatchEvent(new CustomEvent("android-native-result", { detail: { id: messages[1].id, ok: true, value: "current" } }))
    await expect(value).resolves.toBe("current")
    current.dispose()
    expect(messages[1].id).not.toBe(messages[0].id)
  })
  it("correlates concurrent responses and surfaces native errors", async () => {
    const target = new EventTarget()
    const messages = []
    const native = { postMessage: (message) => messages.push(JSON.parse(message)) }
    const bridge = createAndroidNativeBridge(native, target, 1000)
    const first = bridge.request("read", { key: "a" })
    const second = bridge.request("read", { key: "b" })
    const dispatch = (detail) => target.dispatchEvent(new CustomEvent("android-native-result", { detail }))
    dispatch({ id: messages[1].id, ok: true, value: 2 })
    dispatch({ id: messages[0].id, ok: false, error: "DISK_FULL" })
    await expect(first).rejects.toThrow("DISK_FULL")
    await expect(second).resolves.toBe(2)
    bridge.dispose()
  })
  it("fails visibly on missing host or timeout", async () => {
    expect(() => createAndroidNativeBridge(null, new EventTarget())).toThrow("ANDROID_HOST_REQUIRED")
    vi.useFakeTimers()
    const bridge = createAndroidNativeBridge({ postMessage() {} }, new EventTarget(), 20)
    const result = expect(bridge.request("read", {})).rejects.toThrow("ANDROID_NATIVE_TIMEOUT")
    await vi.advanceTimersByTimeAsync(21)
    await result
    bridge.dispose()
    vi.useRealTimers()
  })
})
