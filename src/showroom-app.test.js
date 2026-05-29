// @vitest-environment jsdom

import { readFileSync } from "node:fs"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { mapShowroomWebsiteConfig } from "./showroom-api.js"
import { createShowroomConsumerApp } from "./showroom-app.js"

const showroomStylesheet = readFileSync("src/showroom-app.css", "utf-8")

const createWebsiteConfigPayload = () => ({
  company: {
    companyId: 1,
    name: "\u76c8\u6cf0\u533b\u7597",
    nameEn: "Yingtai Medical",
    homeImageUrl: "https://cdn.example.com/company-home.png",
    subtitleZh: "\u516c\u53f8\u4e2d\u6587\u8bb2\u89e3",
    subtitleEn: "English company narration",
    audioZhUrl: "https://cdn.example.com/company-zh.mp3",
    audioEnUrl: "https://cdn.example.com/company-en.mp3",
    publicFields: [
      {
        label: "\u53d1\u5c55\u5386\u7a0b",
        value: "\u76c8\u6cf0\u533b\u7597\u53d1\u5c55\u5386\u7a0b"
      },
      {
        label: "\u56ed\u533a\u4ecb\u7ecd",
        value: "\u4e0a\u6d77\u3001\u5c71\u4e1c\u3001\u73e0\u6d77\u4e09\u5927\u57fa\u5730"
      },
      {
        label: "\u5b75\u5316\u5e73\u53f0",
        value: "\u5e73\u53f0\u5316\u5b75\u5316\u4e0e\u7edd\u5bf9\u63a7\u80a1"
      },
      {
        label: "\u5b50\u516c\u53f8\u6982\u89c8",
        value: "\u8986\u76d6\u4ecb\u5165\u5668\u68b0\u3001\u81ea\u52a8\u5316\u4e0e\u6750\u6599"
      },
      {
        label: "\u4e0a\u5e02\u4fe1\u606f",
        value: "\u5f53\u524d\u6682\u65e0\u6b63\u5f0f\u4e0a\u5e02\u6298\u9732"
      },
      {
        label: "\u6838\u5fc3\u5236\u9020\u80fd\u529b",
        value: "\u7cbe\u5bc6\u6324\u51fa\u4e0e\u7f16\u7ec7"
      },
      {
        label: "\u8363\u8a89\u8d44\u8d28",
        value: "\u56fd\u5bb6\u9ad8\u65b0\u6280\u672f\u4f01\u4e1a"
      }
    ],
    bilingualPublicFields: [
      {
        fieldCode: "development_history",
        labelZh: "\u53d1\u5c55\u5386\u7a0b",
        labelEn: "Development History",
        valueZh: "\u76c8\u6cf0\u533b\u7597\u53d1\u5c55\u5386\u7a0b",
        valueEn: "Yingtai growth history"
      },
      {
        fieldCode: "park_introduction",
        labelZh: "\u56ed\u533a\u4ecb\u7ecd",
        labelEn: "Park Introduction",
        valueZh: "\u4e0a\u6d77\u3001\u5c71\u4e1c\u3001\u73e0\u6d77\u4e09\u5927\u57fa\u5730",
        valueEn: "Three industrial hubs in Shanghai, Shandong, and Zhuhai"
      },
      {
        fieldCode: "incubation_platform",
        labelZh: "\u5b75\u5316\u5e73\u53f0",
        labelEn: "Incubation Platform",
        valueZh: "\u5e73\u53f0\u5316\u5b75\u5316\u4e0e\u7edd\u5bf9\u63a7\u80a1",
        valueEn: ""
      },
      {
        fieldCode: "subsidiary_overview",
        labelZh: "\u5b50\u516c\u53f8\u6982\u89c8",
        labelEn: "Subsidiary Overview",
        valueZh: "\u8986\u76d6\u4ecb\u5165\u5668\u68b0\u3001\u81ea\u52a8\u5316\u4e0e\u6750\u6599",
        valueEn: "Covering intervention devices, automation, and materials"
      },
      {
        fieldCode: "stock_info",
        labelZh: "\u4e0a\u5e02\u4fe1\u606f",
        labelEn: "Listing Information",
        valueZh: "\u5f53\u524d\u6682\u65e0\u6b63\u5f0f\u4e0a\u5e02\u6298\u9732",
        valueEn: "No formal listing disclosure at present"
      },
      {
        fieldCode: "core_manufacturing_capability",
        labelZh: "\u6838\u5fc3\u5236\u9020\u80fd\u529b",
        labelEn: "Core Manufacturing Capability",
        valueZh: "\u7cbe\u5bc6\u6324\u51fa\u4e0e\u7f16\u7ec7",
        valueEn: "Precision extrusion and braiding"
      },
      {
        fieldCode: "honors_awards",
        labelZh: "\u8363\u8a89\u8d44\u8d28",
        labelEn: "Honors and Awards",
        valueZh: "\u56fd\u5bb6\u9ad8\u65b0\u6280\u672f\u4f01\u4e1a",
        valueEn: "National high-tech enterprise"
      }
    ]
  },
  showrooms: []
})

const createMappedWebsiteConfig = () => mapShowroomWebsiteConfig(createWebsiteConfigPayload())

const createAudioController = (src = "") => {
  const listeners = new Map()

  return {
    src,
    currentTime: 0,
    play: vi.fn(async () => {
      listeners.get("play")?.forEach((listener) => listener())
    }),
    pause: vi.fn(() => {
      listeners.get("pause")?.forEach((listener) => listener())
    }),
    addEventListener: vi.fn((eventName, listener) => {
      const nextListeners = listeners.get(eventName) ?? []
      nextListeners.push(listener)
      listeners.set(eventName, nextListeners)
    }),
    removeEventListener: vi.fn((eventName, listener) => {
      const nextListeners = (listeners.get(eventName) ?? []).filter((item) => item !== listener)
      listeners.set(eventName, nextListeners)
    })
  }
}

const createAudioFactoryStub = () => {
  const controllers = []
  const factory = vi.fn((src) => {
    const controller = createAudioController(src)
    controllers.push(controller)
    return controller
  })

  return {
    factory,
    controllers
  }
}

const flush = async () => {
  await Promise.resolve()
  await Promise.resolve()
}

const createPendingPromise = () => {
  let resolve
  let reject
  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })

  return { promise, resolve, reject }
}

const mountApp = (options = {}) => {
  document.body.innerHTML = '<div id="app"></div>'
  const root = document.getElementById("app")
  createShowroomConsumerApp(root, options)
  return root
}

describe("createShowroomConsumerApp", () => {
  beforeEach(() => {
    document.head.innerHTML = ""
    const style = document.createElement("style")
    style.textContent = showroomStylesheet
    document.head.append(style)
    document.body.innerHTML = '<div id="app"></div>'
    localStorage.clear()
  })

  it("renders an icon-only loading state while the showroom config request is pending", () => {
    const pending = createPendingPromise()
    const loadWebsiteConfig = vi.fn(() => pending.promise)
    const root = mountApp({ loadWebsiteConfig })
    const loadingScreen = root.querySelector('[data-screen="showroom-loading"]')
    const spinner = loadingScreen?.querySelector("[data-loading-indicator]")

    expect(loadWebsiteConfig).toHaveBeenCalledTimes(1)
    expect(loadingScreen).not.toBeNull()
    expect(spinner).not.toBeNull()
    expect(spinner?.getAttribute("role")).toBe("status")
    expect(spinner?.getAttribute("aria-label")).toBe("正在加载公司展厅数据")
    expect(loadingScreen?.textContent?.replace(/\s+/g, "")).toBe("")
    expect(window.getComputedStyle(loadingScreen).position).toBe("fixed")
    expect(window.getComputedStyle(loadingScreen).top).toBe("0px")
    expect(window.getComputedStyle(loadingScreen).right).toBe("0px")
    expect(window.getComputedStyle(loadingScreen).bottom).toBe("0px")
    expect(window.getComputedStyle(loadingScreen).left).toBe("0px")
    expect(window.getComputedStyle(loadingScreen).display).toBe("flex")
    expect(window.getComputedStyle(loadingScreen).alignItems).toBe("center")
    expect(window.getComputedStyle(loadingScreen).justifyContent).toBe("center")
  })

  it("loads remote aggregate data and renders exactly one company entry card on /showroom", async () => {
    const root = document.getElementById("app")
    const loadWebsiteConfig = vi.fn().mockResolvedValue(createMappedWebsiteConfig())

    createShowroomConsumerApp(root, { loadWebsiteConfig })
    await flush()

    expect(loadWebsiteConfig).toHaveBeenCalledTimes(1)
    expect(root.querySelector('[data-load-state="ready"]')).not.toBeNull()
    expect(root.querySelector('[data-screen="company-landing"]')).not.toBeNull()
    expect(root.querySelectorAll("[data-company-entry-card]")).toHaveLength(1)
    expect(root.querySelector('[data-company-entry-card]')?.textContent).toContain("\u76c8\u6cf0\u533b\u7597")
    expect(root.querySelector('[data-company-entry-image]')?.getAttribute("src")).toBe("https://cdn.example.com/company-home.png")
    expect(root.querySelector('[data-language-option="zh"]')?.getAttribute("aria-pressed")).toBe("true")
    expect(root.querySelectorAll("[data-view-showroom-id]")).toHaveLength(0)
    expect(root.querySelectorAll("[data-product-id]")).toHaveLength(0)
  })

  it("switches showroom content to English and restores the persisted language on remount", async () => {
    const loadWebsiteConfig = vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    const root = mountApp({ loadWebsiteConfig, createAudio: vi.fn(() => createAudioController()) })
    await flush()

    root.querySelector('[data-language-option="en"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector('[data-language-option="en"]')?.getAttribute("aria-pressed")).toBe("true")
    expect(root.querySelector("[data-company-entry-card]")?.textContent).toContain("Yingtai Medical")
    expect(root.textContent).toContain("View company profile")

    root.querySelector("[data-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector('[data-screen="company-detail"]')).not.toBeNull()
    expect(root.querySelector("[data-company-detail-title]")?.textContent).toContain("Yingtai Medical")
    expect(root.querySelector("[data-company-detail-copy]")?.textContent).toContain("English company narration")
    expect(root.querySelector("[data-company-back]")?.textContent).toContain("Back to home")
    expect(root.textContent).toContain("Development History")
    expect(root.textContent).toContain("Yingtai growth history")
    expect(root.querySelector("[data-company-field]")).toBeNull()
    expect(root.querySelector('[data-company-introduction-section-index="1"] [data-company-introduction-section-title]')?.textContent).toBe("Park Introduction")
    expect(root.querySelector('[data-company-introduction-section-index="1"] [data-company-introduction-section-body]')?.textContent).toBe("Three industrial hubs in Shanghai, Shandong, and Zhuhai")
    expect(root.textContent).toContain("Park Introduction")
    expect(root.textContent).not.toContain("Incubation Platform")
    expect(root.textContent).toContain("Listing Information")
    expect(root.textContent).not.toContain("Honors and Awards")
    expect(root.textContent).not.toContain("Core Manufacturing Capability")

    const remountedRoot = mountApp({ loadWebsiteConfig, createAudio: vi.fn(() => createAudioController()) })
    await flush()

    expect(remountedRoot.querySelector('[data-language-option="en"]')?.getAttribute("aria-pressed")).toBe("true")
    expect(remountedRoot.querySelector("[data-company-entry-card]")?.textContent).toContain("Yingtai Medical")
    expect(remountedRoot.textContent).toContain("View company profile")
  })

  it("switches the active company audio source when the showroom language changes", async () => {
    const audioFactory = createAudioFactoryStub()
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      createAudio: audioFactory.factory
    })
    await flush()

    root.querySelector("[data-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    expect(root.querySelector("[data-company-play]")?.classList.contains("runtime-playback-button")).toBe(true)
    expect(root.querySelector("[data-company-play]")?.getAttribute("aria-label")).toBe("播放讲解")
    expect(root.querySelector("[data-company-play]")?.getAttribute("title")).toBe("播放讲解")
    expect(root.querySelector("[data-company-play]")?.textContent?.trim()).toBe("")
    expect(root.querySelector("[data-company-play]")?.querySelector("[data-playback-icon]")?.getAttribute("data-icon-state")).toBe("play")
    expect(root.querySelector("[data-company-mobile-play]")?.classList.contains("runtime-playback-button")).toBe(true)
    expect(root.querySelector("[data-company-mobile-play]")?.getAttribute("aria-label")).toBe("播放讲解")
    expect(root.querySelector("[data-company-mobile-play]")?.getAttribute("title")).toBe("播放讲解")
    expect(root.querySelector("[data-company-mobile-play]")?.textContent?.trim()).toBe("")
    expect(root.querySelector("[data-company-mobile-play]")?.querySelector("[data-playback-icon]")?.getAttribute("data-icon-state")).toBe("play")
    root.querySelector("[data-company-play]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(audioFactory.controllers).toHaveLength(1)
    expect(audioFactory.controllers[0].src).toBe("https://cdn.example.com/company-zh.mp3")
    expect(audioFactory.controllers[0].play).toHaveBeenCalledTimes(1)

    root.querySelector('[data-language-option="en"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(audioFactory.controllers[0].pause).toHaveBeenCalled()
    expect(audioFactory.controllers).toHaveLength(2)
    expect(audioFactory.controllers[1].src).toBe("https://cdn.example.com/company-en.mp3")
    expect(audioFactory.controllers[1].play).toHaveBeenCalledTimes(1)
    expect(root.querySelector("[data-company-play-state]")?.textContent).toContain("Playing English narration")
    expect(root.querySelector("[data-company-play]")?.getAttribute("aria-label")).toBe("Pause narration")
    expect(root.querySelector("[data-company-play]")?.getAttribute("title")).toBe("Pause narration")
    expect(root.querySelector("[data-company-play]")?.textContent?.trim()).toBe("")
    expect(root.querySelector("[data-company-play]")?.querySelector("[data-playback-icon]")?.getAttribute("data-icon-state")).toBe("pause")
    expect(root.querySelector("[data-company-mobile-play]")?.getAttribute("aria-label")).toBe("Pause narration")
    expect(root.querySelector("[data-company-mobile-play]")?.getAttribute("title")).toBe("Pause narration")
    expect(root.querySelector("[data-company-mobile-play]")?.textContent?.trim()).toBe("")
    expect(root.querySelector("[data-company-mobile-play]")?.querySelector("[data-playback-icon]")?.getAttribute("data-icon-state")).toBe("pause")
  })

  it("renders company introduction before the narration transcript and keeps the play action visible in the hero area", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      createAudio: vi.fn(() => createAudioController())
    })
    await flush()

    root.querySelector("[data-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    const hero = root.querySelector("[data-company-detail-media]")
    const introduction = root.querySelector("[data-company-introduction]")
    const transcript = root.querySelector("[data-company-detail-summary]")

    expect(hero).not.toBeNull()
    expect(introduction).not.toBeNull()
    expect(transcript).not.toBeNull()
    expect(root.querySelector("[data-company-play]")?.classList.contains("runtime-playback-button")).toBe(true)
    expect(root.querySelector("[data-company-play]")?.textContent?.trim()).toBe("")
    expect(root.querySelector("[data-company-detail-copy]")?.textContent).toContain("公司中文讲解")
    expect(introduction?.compareDocumentPosition(transcript) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it("renders a dedicated hero play action and keeps the transcript below the company introduction", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      createAudio: vi.fn(() => createAudioController())
    })
    await flush()

    root.querySelector("[data-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    const actionBar = root.querySelector("[data-company-detail-action-bar]")
    const introduction = root.querySelector("[data-company-introduction]")
    const transcript = root.querySelector("[data-company-detail-summary]")

    expect(actionBar).not.toBeNull()
    expect(root.querySelector("[data-company-play]")?.textContent?.trim()).toBe("")
    expect(root.querySelector("[data-company-play]")?.querySelector("[data-playback-icon]")?.getAttribute("data-icon-state")).toBe("play")
    expect(root.querySelector("[data-company-mobile-play]")?.textContent?.trim()).toBe("")
    expect(root.querySelector("[data-company-mobile-play]")?.querySelector("[data-playback-icon]")?.getAttribute("data-icon-state")).toBe("play")
    expect(introduction?.compareDocumentPosition(transcript) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it("renders a stable company introduction copy marker", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      createAudio: vi.fn(() => createAudioController())
    })
    await flush()

    root.querySelector("[data-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    const introduction = root.querySelector("[data-company-introduction]")
    const sections = Array.from(root.querySelectorAll("[data-company-introduction-section]"))

    expect(root.querySelector("[data-company-field]")).toBeNull()
    expect(introduction).not.toBeNull()
    expect(sections).toHaveLength(5)
    expect(sections[0]?.querySelector("[data-company-introduction-section-title]")?.textContent).toBe("发展历程")
    expect(sections[0]?.querySelector("[data-company-introduction-section-body]")?.textContent).toBe("盈泰医疗发展历程")
    expect(sections[1]?.querySelector("[data-company-introduction-section-title]")?.textContent).toBe("园区介绍")
    expect(sections[1]?.querySelector("[data-company-introduction-section-body]")?.textContent).toBe("上海、山东、珠海三大基地")
  })

  it("renders company introduction as readable sections and skips empty field values", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      createAudio: vi.fn(() => createAudioController())
    })
    await flush()

    root.querySelector('[data-language-option="en"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    const introduction = root.querySelector("[data-company-introduction]")
    const sections = Array.from(root.querySelectorAll("[data-company-introduction-section]"))

    expect(root.querySelector("[data-company-field]")).toBeNull()
    expect(root.querySelector("[data-company-introduction-panel] .showroom-detail__description-title")?.textContent).toBe("Company Profile")
    expect(introduction).not.toBeNull()
    expect(sections).toHaveLength(4)
    expect(sections.map((section) => section.querySelector("[data-company-introduction-section-title]")?.textContent?.trim())).toEqual([
      "Development History",
      "Park Introduction",
      "Subsidiary Overview",
      "Listing Information"
    ])
    expect(sections[0]?.querySelector("[data-company-introduction-section-body]")?.textContent).toBe("Yingtai growth history")
    expect(sections[1]?.querySelector("[data-company-introduction-section-body]")?.textContent).toBe("Three industrial hubs in Shanghai, Shandong, and Zhuhai")
    expect(introduction?.textContent).not.toContain("Incubation Platform")
    expect(root.textContent).not.toContain("Honors and Awards")
    expect(root.textContent).not.toContain("Core Manufacturing Capability")
  })

  it("fails fast when one fixed company detail field entry is missing", async () => {
    const payload = createWebsiteConfigPayload()
    payload.company.bilingualPublicFields = payload.company.bilingualPublicFields.filter((field) => field.fieldCode !== "stock_info")
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(mapShowroomWebsiteConfig(payload)),
      createAudio: vi.fn(() => createAudioController())
    })
    await flush()

    root.querySelector("[data-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector('[data-load-state="error"]')).not.toBeNull()
    expect(root.textContent).toContain("company.bilingualPublicFields.stock_info is required.")
  })

  it("shows an explicit error state when company.bilingualPublicFields is missing", async () => {
    const root = document.getElementById("app")

    createShowroomConsumerApp(root, {
      loadWebsiteConfig: vi.fn().mockRejectedValue(new Error("company.bilingualPublicFields is required."))
    })
    await flush()

    expect(root.querySelector('[data-load-state="error"]')).not.toBeNull()
    expect(root.querySelector('[data-screen="showroom-error"]')).not.toBeNull()
    expect(root.textContent).toContain("company.bilingualPublicFields is required.")
  })

  it("shows release runtime status updates while keeping the verified active release visible", async () => {
    const runtime = {
      start: vi.fn(async ({ onActiveConfig, onStatus }) => {
        onStatus({
          phase: "checking",
          tone: "info",
          message: "正在检查新版本"
        })
        onActiveConfig({
          config: createMappedWebsiteConfig(),
          activeReleaseId: "20260523T101500Z-a1b2"
        })
        onStatus({
          phase: "update-failed",
          tone: "error",
          message: "更新失败，当前仍运行 release 20260523T101500Z-a1b2",
          activeReleaseId: "20260523T101500Z-a1b2",
          failureCode: "SHOWROOM_RELEASE_ASSET_HASH_MISMATCH"
        })
      })
    }
    const root = mountApp({
      releaseRuntime: runtime,
      createAudio: vi.fn(() => createAudioController())
    })
    await flush()

    expect(runtime.start).toHaveBeenCalledTimes(1)
    expect(root.querySelector('[data-load-state="ready"]')).not.toBeNull()
    expect(root.querySelector("[data-runtime-status]")?.textContent).toContain(
      "更新失败，当前仍运行 release 20260523T101500Z-a1b2"
    )
    expect(root.querySelector("[data-runtime-status]")?.className).toContain("showroom-runtime-status--error")
    expect(root.querySelector("[data-company-entry-card]")).not.toBeNull()
  })

  it("keeps automatic release checks hidden while the page stays browsable", async () => {
    const runtime = {
      start: vi.fn(async ({ onActiveConfig, onStatus }) => {
        onStatus({
          phase: "checking",
          tone: "info",
          message: "正在检查新版本"
        })
        onActiveConfig({
          config: createMappedWebsiteConfig(),
          activeReleaseId: "20260523T101500Z-a1b2"
        })
        onStatus({
          phase: "downloading",
          tone: "info",
          message: "正在下载资源"
        })
        onStatus({
          phase: "verifying",
          tone: "info",
          message: "正在校验资源"
        })
        onStatus({
          phase: "ready",
          tone: "info",
          message: "当前运行 release 20260523T101500Z-a1b2",
          activeReleaseId: "20260523T101500Z-a1b2"
        })
      })
    }
    const root = mountApp({
      releaseRuntime: runtime,
      createAudio: vi.fn(() => createAudioController())
    })
    await flush()

    expect(runtime.start).toHaveBeenCalledTimes(1)
    expect(root.querySelector('[data-load-state="ready"]')).not.toBeNull()
    expect(root.querySelector("[data-company-entry-card]")).not.toBeNull()
    expect(root.querySelector("[data-runtime-status]")).toBeNull()
    expect(root.textContent).not.toContain("正在检查新版本")
    expect(root.textContent).not.toContain("正在下载资源")
    expect(root.textContent).not.toContain("正在校验资源")
    expect(root.textContent).not.toContain("当前运行 release 20260523T101500Z-a1b2")
  })

  it("blocks the showroom route when the first release install fails before any active release exists", async () => {
    const root = mountApp({
      releaseRuntime: {
        start: vi.fn(async ({ onStatus }) => {
          onStatus({
            phase: "checking",
            tone: "info",
            message: "正在检查新版本"
          })
          throw new Error("SHOWROOM_RELEASE_QUOTA_EXCEEDED: local cache quota is insufficient for a full release install.")
        })
      }
    })
    await flush()

    expect(root.querySelector('[data-load-state="error"]')).not.toBeNull()
    expect(root.querySelector('[data-screen="showroom-error"]')).not.toBeNull()
    expect(root.textContent).toContain("SHOWROOM_RELEASE_QUOTA_EXCEEDED")
    expect(root.querySelector("[data-company-entry-card]")).toBeNull()
  })
})
