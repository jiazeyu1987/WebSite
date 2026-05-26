// @vitest-environment jsdom

import { readFileSync } from "node:fs"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { createMedicalKioskApp } from "./medical-kiosk.js"

const kioskStylesheet = readFileSync("src/medical-kiosk.css", "utf-8")

const createMappedWebsiteConfig = () => ({
  company: {
    id: "1",
    name: "Yingtai Medical CN",
    nameEn: "Yingtai Medical",
    homeImage: "https://cdn.example.com/company-home.png",
    subtitleZh: "Company narration in Chinese",
    subtitleEn: "English company narration",
    audioZh: "https://cdn.example.com/company-zh.mp3",
    audioEn: "https://cdn.example.com/company-en.mp3",
    publicFields: [
      { label: "发展历程", value: "Yingtai growth timeline" },
      { label: "园区介绍", value: "Three industrial hubs" },
      { label: "孵化平台", value: "Platform incubation model" },
      { label: "子公司概览", value: "Intervention, automation, materials" },
      { label: "上市信息", value: "No formal listing disclosure" },
      { label: "核心制造能力", value: "Precision extrusion and braiding" },
      { label: "荣誉资质", value: "National high-tech enterprise" }
    ],
    bilingualPublicFields: [
      {
        fieldCode: "development_history",
        labelZh: "发展历程",
        labelEn: "Development History",
        valueZh: "Yingtai growth timeline",
        valueEn: "Yingtai growth history"
      },
      {
        fieldCode: "park_introduction",
        labelZh: "园区介绍",
        labelEn: "Park Introduction",
        valueZh: "Three industrial hubs",
        valueEn: "Three industrial hubs"
      },
      {
        fieldCode: "incubation_platform",
        labelZh: "孵化平台",
        labelEn: "Incubation Platform",
        valueZh: "Platform incubation model",
        valueEn: ""
      },
      {
        fieldCode: "subsidiary_overview",
        labelZh: "子公司概览",
        labelEn: "Subsidiary Overview",
        valueZh: "Intervention, automation, materials",
        valueEn: "Intervention, automation, and materials"
      },
      {
        fieldCode: "stock_info",
        labelZh: "上市信息",
        labelEn: "Listing Information",
        valueZh: "No formal listing disclosure",
        valueEn: "No formal listing disclosure"
      },
      {
        fieldCode: "core_manufacturing_capability",
        labelZh: "核心制造能力",
        labelEn: "Core Manufacturing Capability",
        valueZh: "Precision extrusion and braiding",
        valueEn: "Precision extrusion and braiding"
      },
      {
        fieldCode: "honors_awards",
        labelZh: "荣誉资质",
        labelEn: "Honors and Awards",
        valueZh: "National high-tech enterprise",
        valueEn: "National high-tech enterprise"
      }
    ]
  },
  showrooms: [
    {
      id: "10",
      code: "CARDIOLOGY",
      name: "Cardiology Hall CN",
      nameEn: "Cardiology Hall",
      description: "Chinese hall description",
      descriptionEn: "English hall description",
      previewImageUrl: "https://cdn.example.com/hall-cardiology.png",
      products: [
        {
          id: "101",
          code: "P-101",
          incompleteFlag: false,
          nameCn: "Guidewire System CN",
          nameEn: "Guidewire System",
          previewImageUrl: "https://cdn.example.com/product-101.png",
          subtitleZh: "Chinese product narration",
          subtitleEn: "English product narration",
          audioZh: "https://cdn.example.com/product-101-zh.mp3",
          audioEn: "https://cdn.example.com/product-101-en.mp3",
          bilingualPublicFields: [
            {
              fieldCode: "target_market",
              labelZh: "目标市场",
              labelEn: "Target Market",
              valueZh: "心内",
              valueEn: "Cardiology"
            },
            {
              fieldCode: "core_selling_points",
              labelZh: "核心卖点",
              labelEn: "Core Selling Points",
              valueZh: "更顺滑",
              valueEn: "Smoother delivery"
            },
            {
              fieldCode: "product_owner_type",
              labelZh: "持证人",
              labelEn: "License Holder",
              valueZh: "瑛泰医疗",
              valueEn: "Yingtai Medical"
            }
          ]
        }
      ]
    },
    {
      id: "20",
      code: "NEUROLOGY",
      name: "Neurology Hall CN",
      nameEn: "Neurology Hall",
      description: "Neurology hall description",
      descriptionEn: "Neurology hall description in English",
      previewImageUrl: "https://cdn.example.com/hall-neuro.png",
      products: [
        {
          id: "201",
          code: "P-201",
          incompleteFlag: false,
          nameCn: "Catheter System CN",
          nameEn: "Catheter System",
          previewImageUrl: "https://cdn.example.com/product-201.png",
          subtitleZh: "Chinese product narration two",
          subtitleEn: "English product narration two",
          audioZh: "https://cdn.example.com/product-201-zh.mp3",
          audioEn: "https://cdn.example.com/product-201-en.mp3",
          bilingualPublicFields: [
            {
              fieldCode: "target_market",
              labelZh: "目标市场",
              labelEn: "Target Market",
              valueZh: "神内",
              valueEn: "Neurology"
            },
            {
              fieldCode: "core_selling_points",
              labelZh: "核心卖点",
              labelEn: "Core Selling Points",
              valueZh: "更稳定",
              valueEn: "More stable support"
            }
          ]
        }
      ]
    }
  ]
})

const createAudioController = (src = "") => {
  const listeners = new Map()

  return {
    src,
    currentTime: 0,
    muted: false,
    volume: 1,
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

  return { factory, controllers }
}

const flush = async () => {
  await Promise.resolve()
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

const createPointerGestureEvent = (type, init = {}) => {
  const EventCtor = window.PointerEvent ?? window.MouseEvent
  const event = new EventCtor(type, {
    bubbles: true,
    cancelable: true,
    clientX: init.clientX ?? 0,
    clientY: init.clientY ?? 0
  })

  if (!("pointerId" in event)) {
    Object.defineProperty(event, "pointerId", { configurable: true, value: init.pointerId ?? 1 })
  }

  if (!("pointerType" in event)) {
    Object.defineProperty(event, "pointerType", { configurable: true, value: init.pointerType ?? "touch" })
  }

  return event
}

const setRangeValue = (rangeInput, value) => {
  rangeInput.value = String(value)
  rangeInput.dispatchEvent(new Event("input", { bubbles: true }))
}

const mountApp = (options = {}) => {
  document.body.innerHTML = '<div id="app"></div>'
  const root = document.getElementById("app")
  createMedicalKioskApp(root, options)
  return root
}

describe("createMedicalKioskApp", () => {
  beforeEach(() => {
    document.head.innerHTML = ""
    const style = document.createElement("style")
    style.textContent = kioskStylesheet
    document.head.append(style)
    document.body.innerHTML = '<div id="app"></div>'
    localStorage.clear()
  })

  it("renders an icon-only loading state while the kiosk config request is pending", () => {
    const pending = createPendingPromise()
    const loadWebsiteConfig = vi.fn(() => pending.promise)
    const root = mountApp({ loadWebsiteConfig })
    const loadingScreen = root.querySelector('[data-screen="kiosk-loading"]')
    const spinner = loadingScreen?.querySelector("[data-loading-indicator]")

    expect(loadWebsiteConfig).toHaveBeenCalledTimes(1)
    expect(loadingScreen).not.toBeNull()
    expect(spinner).not.toBeNull()
    expect(spinner?.getAttribute("role")).toBe("status")
    expect(spinner?.getAttribute("aria-label")).toBe("正在加载展厅数据")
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

  it("renders backend halls, hides swipe meta, and switches halls by arrows", async () => {
    const loadWebsiteConfig = vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    const root = mountApp({
      loadWebsiteConfig
    })
    await flush()

    expect(loadWebsiteConfig).toHaveBeenCalledTimes(1)
    expect(root.querySelector('[data-reference-layout="medical-kiosk"]')).not.toBeNull()
    expect(root.querySelector("[data-mode-option]")).toBeNull()
    expect(root.querySelector(".kiosk-header [data-language-toggle-button]")).toBeNull()
    expect(root.querySelector(".kiosk-voice__header [data-language-toggle-button]")).not.toBeNull()
    expect(root.querySelector('[data-home-hero-image]')?.getAttribute("src")).toBe("https://cdn.example.com/company-home.png")
    expect(root.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("home")
    expect(root.querySelector("[data-active-category-title]")?.textContent).toContain("\u9996\u9875")
    expect(root.querySelector("[data-swipe-hint]")).toBeNull()
    expect(root.querySelector("[data-swipe-progress]")).toBeNull()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("cardiology")
    expect(root.querySelector("[data-active-category-title]")?.textContent).toContain("Cardiology Hall CN")
    expect(root.querySelector("[data-swipe-hint]")).toBeNull()
    expect(root.querySelector("[data-swipe-progress]")).toBeNull()
    expect(root.querySelectorAll("[data-product-card]")).toHaveLength(1)
    expect(root.querySelector("[data-product-card]")?.getAttribute("aria-label")).toContain("Guidewire System CN")
  })

  it("defaults the narration panel to the first product when switching halls", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    expect(root.querySelector("[data-voice-copy]")?.textContent).toContain("Company narration in Chinese")

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("cardiology")
    expect(root.querySelector("[data-voice-copy]")?.textContent).toContain("Chinese product narration")
    expect(root.querySelector("[data-voice-copy]")?.textContent).not.toContain("Chinese hall description")
    expect(root.querySelector("[data-product-detail-id]")).toBeNull()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("neurology")
    expect(root.querySelector("[data-voice-copy]")?.textContent).toContain("Chinese product narration two")
    expect(root.querySelector("[data-voice-copy]")?.textContent).not.toContain("Neurology hall description")
    expect(root.querySelector("[data-product-detail-id]")).toBeNull()
  })

  it("keeps the home hero unchanged while restoring non-home product cards to the rectangular layout", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    const homeHero = root.querySelector("[data-home-company-entry-card]")
    expect(homeHero).not.toBeNull()
    expect(root.querySelectorAll("[data-product-card]")).toHaveLength(0)

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    const firstProductCard = root.querySelector("[data-product-card]")
    expect(firstProductCard).not.toBeNull()
    expect(getComputedStyle(firstProductCard).minHeight).toBe("132px")
  })

  it("renders product card names in a centered white label on a blue bottom strip", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    const firstProductCard = root.querySelector("[data-product-card]")
    const productArt = firstProductCard?.querySelector(".kiosk-card__art")
    const productLabel = firstProductCard?.querySelector("[data-product-card-label]")

    expect(firstProductCard).not.toBeNull()
    expect(productArt).not.toBeNull()
    expect(productLabel).not.toBeNull()

    const artStyle = getComputedStyle(productArt)
    const labelStyle = getComputedStyle(productLabel)

    expect(artStyle.bottom).toBe("35px")
    expect(labelStyle.left).toBe("0px")
    expect(labelStyle.right).toBe("0px")
    expect(labelStyle.bottom).toBe("0px")
    expect(labelStyle.minHeight).toBe("35px")
    expect(labelStyle.display).toBe("flex")
    expect(labelStyle.alignItems).toBe("center")
    expect(labelStyle.justifyContent).toBe("center")
    expect(labelStyle.textAlign).toBe("center")
    expect(labelStyle.backgroundColor).toBe("rgb(37, 88, 167)")
    expect(labelStyle.color).toBe("rgb(255, 255, 255)")
    expect(labelStyle.fontSize).toBe("12px")
    expect(labelStyle.fontWeight).toBe("700")
    expect(labelStyle.lineHeight).toBe("20px")
    expect(labelStyle.textShadow).toBe("none")
  })

  it("shows drag feedback during a horizontal pointer swipe and clears it on cancel", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    const swipeHeader = root.querySelector("[data-swipe-header]")

    swipeHeader?.dispatchEvent(createPointerGestureEvent("pointerdown", { clientX: 300, clientY: 120 }))
    swipeHeader?.dispatchEvent(createPointerGestureEvent("pointermove", { clientX: 232, clientY: 124 }))

    expect(root.querySelector("[data-swipe-header]")?.getAttribute("data-swipe-dragging")).toBe("true")
    expect(root.querySelector("[data-swipe-header]")?.getAttribute("data-swipe-axis")).toBe("x")
    expect(root.querySelector("[data-swipe-header]")?.style.getPropertyValue("--kiosk-swipe-shift")).not.toBe("0px")

    swipeHeader?.dispatchEvent(createPointerGestureEvent("pointercancel", { clientX: 232, clientY: 124 }))

    expect(root.querySelector("[data-swipe-header]")?.getAttribute("data-swipe-dragging")).toBe("false")
    expect(root.querySelector("[data-swipe-header]")?.getAttribute("data-swipe-axis")).toBe("idle")
    expect(root.querySelector("[data-swipe-header]")?.style.getPropertyValue("--kiosk-swipe-shift")).toBe("0px")
    expect(root.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("home")
  })

  it("does not switch halls for a predominantly vertical pointer drag", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    const swipeHeader = root.querySelector("[data-swipe-header]")

    swipeHeader?.dispatchEvent(createPointerGestureEvent("pointerdown", { clientX: 180, clientY: 100 }))
    swipeHeader?.dispatchEvent(createPointerGestureEvent("pointermove", { clientX: 188, clientY: 184 }))
    swipeHeader?.dispatchEvent(createPointerGestureEvent("pointerup", { clientX: 188, clientY: 184 }))

    expect(root.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("home")
    expect(root.querySelector("[data-swipe-header]")?.getAttribute("data-swipe-dragging")).toBe("false")
    expect(root.querySelector("[data-swipe-header]")?.getAttribute("data-swipe-axis")).toBe("idle")
  })

  it("opens company detail from backend config and plays the backend company audio in English", async () => {
    const audioFactory = createAudioFactoryStub()
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      createAudio: audioFactory.factory
    })
    await flush()

    root.querySelector("[data-language-toggle-button]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector("[data-company-detail-panel]")).not.toBeNull()
    expect(root.querySelector("[data-company-detail-media-card]")).not.toBeNull()
    expect(root.querySelector("[data-company-detail-reference-layout]")).not.toBeNull()
    expect(root.querySelector("[data-company-detail-play-dock]")).not.toBeNull()
    expect(root.querySelector("[data-company-detail-play-dock-copy]")?.hasAttribute("hidden")).toBe(true)
    expect(root.querySelector('[data-company-detail-cards-column="right"]')).not.toBeNull()
    expect(root.querySelector("[data-company-detail-title]")?.textContent).toContain("Yingtai Medical")
    expect(root.querySelector('[data-company-detail-cards-panel="right"]')).not.toBeNull()
    expect(root.textContent).toContain("Development History")
    expect(root.textContent).toContain("Yingtai growth history")
    expect(root.querySelectorAll("[data-company-detail-field]")).toHaveLength(5)
    expect(root.querySelector("[data-company-detail-playback-button]")?.getAttribute("aria-label")).toBe("Play narration")
    expect(root.querySelector("[data-company-detail-playback-button]")?.getAttribute("title")).toBe("Play narration")
    expect(root.querySelector("[data-company-detail-playback-button]")?.classList.contains("runtime-playback-button")).toBe(true)
    expect(root.querySelector("[data-company-detail-playback-label]")).toBeNull()
    expect(root.querySelector("[data-company-detail-playback-button]")?.textContent?.trim()).toBe("")
    expect(root.querySelector("[data-company-detail-playback-button]")?.querySelector("[data-playback-icon]")).not.toBeNull()
    expect(root.querySelector("[data-company-detail-playback-icon]")?.getAttribute("data-icon-state")).toBe("play")
    expect(root.textContent).toContain("Park Introduction")
    expect(root.textContent).toContain("Incubation Platform")
    expect(root.textContent).toContain("Listing Information")
    expect(root.textContent).not.toContain("Honors and Awards")
    expect(root.textContent).not.toContain("Core Manufacturing Capability")
    expect(root.querySelector("[data-company-detail-transcript]")).toBeNull()
    expect(root.querySelector("[data-speaking-state]")).toBeNull()
    expect(root.textContent).not.toContain("点击播放语音讲解")

    root.querySelector("[data-speech-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(audioFactory.controllers).toHaveLength(1)
    expect(audioFactory.controllers[0].src).toBe("https://cdn.example.com/company-en.mp3")
    expect(audioFactory.controllers[0].play).toHaveBeenCalledTimes(1)
    expect(root.querySelector("[data-company-detail-playback-button]")?.getAttribute("aria-label")).toBe("Pause narration")
    expect(root.querySelector("[data-company-detail-playback-button]")?.getAttribute("title")).toBe("Pause narration")
    expect(root.querySelector("[data-company-detail-playback-label]")).toBeNull()
    expect(root.querySelector("[data-company-detail-playback-button]")?.textContent?.trim()).toBe("")
    expect(root.querySelector("[data-company-detail-playback-icon]")?.getAttribute("data-icon-state")).toBe("pause")
    expect(root.querySelector("[data-speaking-state]")).toBeNull()
    expect(root.textContent).not.toContain("正在播放语音讲解")
    expect(root.querySelector("[data-speech-mute-toggle]")?.getAttribute("aria-label")).toBe("Mute audio")
    expect(root.querySelector("[data-speech-mute-toggle]")?.getAttribute("data-audio-state")).toBe("unmuted")

    root.querySelector("[data-speech-mute-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector("[data-speech-mute-toggle]")?.getAttribute("aria-label")).toBe("Unmute audio")
    expect(root.querySelector("[data-speech-mute-toggle]")?.getAttribute("data-audio-state")).toBe("muted")
  })

  it("keeps company detail idle and playing narration status text hidden", async () => {
    const audioFactory = createAudioFactoryStub()
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      createAudio: audioFactory.factory
    })
    await flush()

    root.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector("[data-speaking-state]")).toBeNull()
    expect(root.textContent).not.toContain("点击播放语音讲解")

    root.querySelector("[data-speech-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(audioFactory.controllers).toHaveLength(1)
    expect(root.querySelector("[data-speaking-state]")).toBeNull()
    expect(root.textContent).not.toContain("正在播放语音讲解")
    expect(root.querySelector("[data-speech-toggle]")?.getAttribute("aria-label")).toBe("暂停讲解")
  })

  it("company detail settings opens a slider panel from the detail header", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    const toggle = root.querySelector("[data-company-detail-settings-toggle]")

    expect(toggle).not.toBeNull()
    expect(toggle?.getAttribute("aria-expanded")).toBe("false")
    expect(root.querySelector("[data-company-detail-settings-panel]")?.hasAttribute("hidden")).toBe(true)

    toggle?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    const panel = root.querySelector("[data-company-detail-settings-panel]")
    const sliders = root.querySelectorAll("[data-company-setting-slider]")

    expect(toggle?.getAttribute("aria-expanded")).toBe("true")
    expect(panel).not.toBeNull()
    expect(panel?.hasAttribute("hidden")).toBe(false)
    expect(sliders).toHaveLength(6)
    expect(root.querySelector('[data-company-setting="titleFontSize"]')?.getAttribute("type")).toBe("range")
    expect(root.querySelector('[data-company-setting="titleFontSize"]')?.getAttribute("min")).toBe("1")
    expect(root.querySelector('[data-company-setting="cardTitleFontSize"]')?.getAttribute("type")).toBe("range")
    expect(root.querySelector('[data-company-setting="cardTitleFontSize"]')?.getAttribute("min")).toBe("1")
    expect(root.querySelector('[data-company-setting="detailTextFontSize"]')?.getAttribute("type")).toBe("range")
    expect(root.querySelector('[data-company-setting="detailTextFontSize"]')?.getAttribute("min")).toBe("1")
    expect(root.querySelector('[data-company-setting="imageTextFontSize"]')?.getAttribute("type")).toBe("range")
    expect(root.querySelector('[data-company-setting="imageTextFontSize"]')?.getAttribute("min")).toBe("1")
    expect(root.querySelector('[data-company-setting="voiceTextFontSize"]')?.getAttribute("type")).toBe("range")
    expect(root.querySelector('[data-company-setting="voiceTextFontSize"]')?.getAttribute("min")).toBe("1")
    expect(root.querySelector('[data-company-setting="audioVolume"]')?.getAttribute("type")).toBe("range")
    expect(root.querySelector('[data-company-setting="cardLabelTextColor"]')?.getAttribute("type")).toBe("color")
  })

  it("company detail settings persists text sliders and restores CSS variables", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector("[data-company-detail-settings-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    setRangeValue(root.querySelector('[data-company-setting="titleFontSize"]'), 34)
    setRangeValue(root.querySelector('[data-company-setting="cardTitleFontSize"]'), 18)
    setRangeValue(root.querySelector('[data-company-setting="detailTextFontSize"]'), 22)
    setRangeValue(root.querySelector('[data-company-setting="imageTextFontSize"]'), 36)
    setRangeValue(root.querySelector('[data-company-setting="voiceTextFontSize"]'), 21)
    setRangeValue(root.querySelector('[data-company-setting="audioVolume"]'), 75)
    setRangeValue(root.querySelector('[data-company-setting="cardLabelTextColor"]'), "#ff3344")

    const appRoot = root.querySelector(".kiosk-app")
    const savedSettings = JSON.parse(localStorage.getItem("medical-kiosk-company-detail-settings"))

    expect(appRoot?.style.getPropertyValue("--kiosk-company-detail-title-font-size")).toBe("34px")
    expect(appRoot?.style.getPropertyValue("--kiosk-company-detail-card-title-font-size")).toBe("18px")
    expect(appRoot?.style.getPropertyValue("--kiosk-company-detail-body-font-size")).toBe("22px")
    expect(appRoot?.style.getPropertyValue("--kiosk-title-strip-text-font-size")).toBe("36px")
    expect(appRoot?.style.getPropertyValue("--kiosk-voice-text-font-size")).toBe("21px")
    expect(appRoot?.style.getPropertyValue("--kiosk-product-card-label-color")).toBe("#ff3344")
    expect(savedSettings).toEqual({
      titleFontSize: 34,
      cardTitleFontSize: 18,
      detailTextFontSize: 22,
      imageTextFontSize: 36,
      voiceTextFontSize: 21,
      cardLabelTextColor: "#ff3344",
      audioVolume: 75
    })

    const restoredRoot = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    restoredRoot.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    restoredRoot
      .querySelector("[data-company-detail-settings-toggle]")
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(restoredRoot.querySelector(".kiosk-app")?.style.getPropertyValue("--kiosk-company-detail-title-font-size")).toBe(
      "34px"
    )
    expect(restoredRoot.querySelector('[data-company-setting="titleFontSize"]')?.value).toBe("34")
    expect(restoredRoot.querySelector('[data-company-setting="cardTitleFontSize"]')?.value).toBe("18")
    expect(restoredRoot.querySelector('[data-company-setting="detailTextFontSize"]')?.value).toBe("22")
    expect(restoredRoot.querySelector('[data-company-setting="imageTextFontSize"]')?.value).toBe("36")
    expect(restoredRoot.querySelector('[data-company-setting="voiceTextFontSize"]')?.value).toBe("21")
    expect(restoredRoot.querySelector('[data-company-setting="cardLabelTextColor"]')?.value).toBe("#ff3344")
    expect(restoredRoot.querySelector('[data-company-setting="audioVolume"]')?.value).toBe("75")
  })

  it("company detail settings migrates valid legacy settings by adding current setting defaults", () => {
    for (const legacySettings of [
      {
        titleFontSize: 34,
        cardTitleFontSize: 18,
        detailTextFontSize: 22,
        audioVolume: 75
      },
      {
        titleFontSize: 34,
        cardTitleFontSize: 18,
        detailTextFontSize: 22,
        imageTextFontSize: 36,
        audioVolume: 75
      }
    ]) {
      localStorage.setItem("medical-kiosk-company-detail-settings", JSON.stringify(legacySettings))

      const root = mountApp({
        loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
      })

      const appRoot = root.querySelector(".kiosk-app")
      const persistedSettings = JSON.parse(localStorage.getItem("medical-kiosk-company-detail-settings"))

      expect(appRoot?.style.getPropertyValue("--kiosk-title-strip-text-font-size")).toBe(
        `${persistedSettings.imageTextFontSize}px`
      )
      expect(appRoot?.style.getPropertyValue("--kiosk-voice-text-font-size")).toBe("15px")
      expect(appRoot?.style.getPropertyValue("--kiosk-product-card-label-color")).toBe("#1d59d8")
      expect(persistedSettings).toEqual({
        ...legacySettings,
        imageTextFontSize: legacySettings.imageTextFontSize ?? 44,
        voiceTextFontSize: 15,
        cardLabelTextColor: "#1d59d8"
      })
    }
  })

  it("company detail settings applies audio volume to the current and next audio controller", async () => {
    const audioFactory = createAudioFactoryStub()
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      createAudio: audioFactory.factory
    })
    await flush()

    root.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector("[data-company-detail-settings-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    setRangeValue(root.querySelector('[data-company-setting="audioVolume"]'), 40)
    root.querySelector("[data-speech-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(audioFactory.controllers).toHaveLength(1)
    expect(audioFactory.controllers[0].volume).toBeCloseTo(0.4)

    setRangeValue(root.querySelector('[data-company-setting="audioVolume"]'), 65)

    expect(audioFactory.controllers[0].volume).toBeCloseTo(0.65)

    root.querySelector("[data-speech-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector("[data-speech-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(audioFactory.controllers).toHaveLength(2)
    expect(audioFactory.controllers[1].volume).toBeCloseTo(0.65)
  })

  it("company detail settings fails fast for invalid saved settings", () => {
    for (const savedSettings of [
      { titleFontSize: 999 },
      { unknownSetting: 12 },
      {
        titleFontSize: 34,
        cardTitleFontSize: 18,
        detailTextFontSize: 22,
        imageTextFontSize: 36,
        voiceTextFontSize: 21,
        cardLabelTextColor: "blue",
        audioVolume: 75
      }
    ]) {
      localStorage.setItem("medical-kiosk-company-detail-settings", JSON.stringify(savedSettings))

      expect(() =>
        mountApp({
          loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
        })
      ).toThrow("KIOSK_COMPANY_DETAIL_SETTINGS_INVALID")
    }
  })

  it("company detail settings surfaces an audio volume contract failure", async () => {
    const createAudioWithoutVolume = vi.fn((src) => ({
      src,
      currentTime: 0,
      muted: false,
      play: vi.fn(async () => {}),
      pause: vi.fn()
    }))
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      createAudio: createAudioWithoutVolume
    })
    await flush()

    root.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector("[data-speech-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector("[data-speaking-state]")?.textContent).toContain("KIOSK_AUDIO_VOLUME_UNAVAILABLE")
  })

  it("loads product detail from the backend, renders mapped fields, and plays English product audio", async () => {
    const audioFactory = createAudioFactoryStub()
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      createAudio: audioFactory.factory
    })
    await flush()

    root.querySelector("[data-language-toggle-button]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    expect(root.querySelector("[data-product-detail-id]")).not.toBeNull()
    expect(root.querySelector("[data-product-detail-title]")?.textContent).toContain("Guidewire System")
    expect(root.querySelectorAll("[data-product-description-line]")).toHaveLength(3)
    expect(root.textContent).toContain("Target Market")
    expect(root.textContent).toContain("Cardiology")
    expect(root.textContent).toContain("Core Selling Points")
    expect(root.textContent).toContain("Smoother delivery")
    expect(root.textContent).toContain("License Holder")
    expect(root.textContent).toContain("Yingtai Medical")
    expect(root.textContent).not.toContain("Product Ownership / Type")
    expect(root.querySelector("[data-speech-toggle]")?.classList.contains("runtime-playback-button")).toBe(true)
    expect(root.querySelector("[data-speech-toggle]")?.getAttribute("aria-label")).toBe("Play narration")
    expect(root.querySelector("[data-speech-toggle]")?.getAttribute("title")).toBe("Play narration")
    expect(root.querySelector("[data-speech-toggle]")?.textContent?.trim()).toBe("")
    expect(root.querySelector("[data-speech-toggle]")?.querySelector("[data-playback-icon]")?.getAttribute("data-icon-state")).toBe("play")

    root.querySelector("[data-speech-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(audioFactory.controllers).toHaveLength(1)
    expect(audioFactory.controllers[0].src).toBe("https://cdn.example.com/product-101-en.mp3")
    expect(audioFactory.controllers[0].play).toHaveBeenCalledTimes(1)
    expect(root.querySelector("[data-speech-toggle]")?.getAttribute("aria-label")).toBe("Pause narration")
    expect(root.querySelector("[data-speech-toggle]")?.getAttribute("title")).toBe("Pause narration")
    expect(root.querySelector("[data-speech-toggle]")?.textContent?.trim()).toBe("")
    expect(root.querySelector("[data-speech-toggle]")?.querySelector("[data-playback-icon]")?.getAttribute("data-icon-state")).toBe("pause")
  })

  it("places the product narration panel above the product details panel", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const productDetail = root.querySelector("[data-product-detail-id]")
    const voicePanel = root.querySelector("[data-voice-panel]")
    const descriptionPanel = root.querySelector("[data-product-description-panel]")
    const followingPosition = root.ownerDocument.defaultView.Node.DOCUMENT_POSITION_FOLLOWING

    expect(root.querySelectorAll("[data-voice-panel]")).toHaveLength(1)
    expect(productDetail?.contains(voicePanel)).toBe(true)
    expect(voicePanel?.compareDocumentPosition(descriptionPanel) & followingPosition).toBe(followingPosition)
    expect(voicePanel?.textContent).toContain("Chinese product narration")
  })

  it("places the product narration panel between the back button and hero image without idle prompt text", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const productDetail = root.querySelector("[data-product-detail-id]")
    const detailHeader = root.querySelector(".kiosk-detail__header")
    const voiceSlot = root.querySelector("[data-product-detail-voice-panel]")
    const hero = root.querySelector(".kiosk-detail__hero")
    const followingPosition = root.ownerDocument.defaultView.Node.DOCUMENT_POSITION_FOLLOWING

    expect(productDetail?.contains(voiceSlot)).toBe(true)
    expect(detailHeader?.compareDocumentPosition(voiceSlot) & followingPosition).toBe(followingPosition)
    expect(voiceSlot?.compareDocumentPosition(hero) & followingPosition).toBe(followingPosition)
    expect(root.querySelector("[data-product-detail-id] [data-speaking-state]")).toBeNull()
    expect(productDetail?.textContent).not.toContain("\u70b9\u51fb\u64ad\u653e\u8bed\u97f3\u8bb2\u89e3")
    expect(voiceSlot?.querySelector("[data-speech-toggle]")).not.toBeNull()
  })

  it("renders a compact voice panel state that can expand and collapse on demand", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    const voicePanel = root.querySelector("[data-voice-panel]")
    const voiceToggle = root.querySelector("[data-voice-panel-toggle]")
    const voicePreview = root.querySelector("[data-voice-preview]")

    expect(voicePanel?.getAttribute("data-voice-panel-expanded")).toBe("false")
    expect(voiceToggle?.textContent).toContain("\u5c55\u5f00\u8bb2\u89e3")
    expect(voiceToggle?.getAttribute("aria-expanded")).toBe("false")
    expect(voicePreview?.textContent).toContain("Company narration in Chinese")

    voiceToggle?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector("[data-voice-panel]")?.getAttribute("data-voice-panel-expanded")).toBe("true")
    expect(root.querySelector("[data-voice-panel-toggle]")?.textContent).toContain("\u6536\u8d77\u8bb2\u89e3")
    expect(root.querySelector("[data-voice-panel-toggle]")?.getAttribute("aria-expanded")).toBe("true")

    root.querySelector("[data-voice-panel-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector("[data-voice-panel]")?.getAttribute("data-voice-panel-expanded")).toBe("false")
  })

  it("hides the public narration title text while keeping the voice card controls available", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    expect(root.querySelector(".kiosk-voice__title")).toBeNull()
    expect(root.querySelector(".kiosk-voice__header [data-language-toggle-button]")).not.toBeNull()
    expect(root.querySelector(".kiosk-voice__header [data-speech-mute-toggle]")).not.toBeNull()
    expect(root.querySelector(".kiosk-voice__header [data-voice-panel-toggle]")).not.toBeNull()

    root.querySelector("[data-language-toggle-button]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector(".kiosk-voice__title")).toBeNull()
    expect(root.querySelector("[data-voice-copy]")?.textContent).toContain("English company narration")
  })

  it("applies the desktop bottom gap and keeps the narration copy inside an internal scroll container", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    const shell = root.querySelector(".kiosk-shell")
    const voiceCopy = root.querySelector("[data-voice-copy]")
    const heroImage = root.querySelector("[data-home-hero-image]")

    expect(shell).not.toBeNull()
    expect(voiceCopy).not.toBeNull()
    expect(heroImage).not.toBeNull()
    expect(getComputedStyle(document.documentElement).getPropertyValue("--kiosk-desktop-bottom-gap").trim()).toBe("45px")
    expect(getComputedStyle(voiceCopy).overflowY).toBe("auto")
    expect(getComputedStyle(heroImage).objectFit).toBe("fill")
  })

  it("keeps the public narration card mounted while toggling its local controls", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    const kioskShell = root.querySelector('[data-reference-layout="medical-kiosk"]')
    const voicePanel = root.querySelector("[data-voice-panel]")

    expect(kioskShell).not.toBeNull()
    expect(voicePanel).not.toBeNull()
    expect(root.querySelector("[data-language-toggle-button]")).not.toBeNull()
    expect(root.querySelector("[data-speech-mute-toggle]")).not.toBeNull()

    root.querySelector("[data-language-toggle-button]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector('[data-reference-layout="medical-kiosk"]')).not.toBeNull()
    expect(root.querySelector("[data-voice-panel]")).not.toBeNull()
    expect(root.querySelector("[data-language-toggle-button]")?.getAttribute("data-language-current")).toBe("en")
    expect(root.querySelector("[data-active-category-title]")?.textContent).toContain("Home")
    expect(root.querySelector("[data-voice-copy]")?.textContent).toContain("English company narration")

    root.querySelector("[data-speech-mute-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector('[data-reference-layout="medical-kiosk"]')).not.toBeNull()
    expect(root.querySelector("[data-voice-panel]")).not.toBeNull()
    expect(root.querySelector("[data-speech-mute-toggle]")?.getAttribute("data-audio-state")).toBe("muted")
    expect(root.querySelector("[data-speech-mute-toggle]")?.getAttribute("aria-label")).toBe("Unmute audio")
  })

  it("keeps the public narration playing status hidden outside the icon-only playback button", async () => {
    const audioFactory = createAudioFactoryStub()
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      createAudio: audioFactory.factory
    })
    await flush()

    expect(root.querySelector("[data-voice-playback-state]")).toBeNull()

    root.querySelector("[data-speech-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    const playbackState = root.querySelector("[data-voice-playback-state]")
    const playbackButton = root.querySelector("[data-speech-toggle]")

    expect(audioFactory.controllers).toHaveLength(1)
    expect(playbackState).toBeNull()
    expect(root.textContent).not.toContain("正在播放语音讲解")
    expect(playbackButton?.textContent?.trim()).toBe("")
    expect(playbackButton?.getAttribute("aria-label")).toBe("暂停讲解")
  })

  it("renders the language toggle as a text badge", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    const zhButton = root.querySelector("[data-language-toggle-button]")

    expect(zhButton).not.toBeNull()
    expect(zhButton?.querySelector(".kiosk-icon-button__icon--language")).toBeNull()
    expect(zhButton?.textContent?.replace(/\s+/g, "")).toBe("中")

    zhButton?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    const enButton = root.querySelector("[data-language-toggle-button]")

    expect(enButton?.querySelector(".kiosk-icon-button__icon--language")).toBeNull()
    expect(enButton?.textContent?.replace(/\s+/g, "")).toBe("ENG")
    expect(enButton?.getAttribute("data-language-current")).toBe("en")
  })

  it("renders kiosk voice controls as round blue outline buttons", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    const languageButton = root.querySelector("[data-language-toggle-button]")
    const audioButton = root.querySelector("[data-speech-mute-toggle]")

    expect(languageButton).not.toBeNull()
    expect(audioButton).not.toBeNull()

    for (const button of [languageButton, audioButton]) {
      const style = window.getComputedStyle(button)

      expect(style.width).toBe(style.height)
      expect(style.borderTopWidth).toBe("2px")
      expect(style.borderTopColor).toBe("rgb(37, 88, 167)")
      expect(style.backgroundColor).toBe("rgb(255, 255, 255)")
      expect(style.color).toBe("rgb(37, 88, 167)")
      expect(parseFloat(style.borderTopLeftRadius)).toBeGreaterThanOrEqual(parseFloat(style.width) / 2)
    }
  })

  it("restores the gallery scroll position after returning from product detail", async () => {
    const originalGetComputedStyle = window.getComputedStyle.bind(window)
    const getComputedStyleSpy = vi.spyOn(window, "getComputedStyle").mockImplementation((element) => {
      if (element instanceof Element && element.hasAttribute("data-gallery-scroll-region")) {
        return { overflowY: "auto" }
      }

      return originalGetComputedStyle(element)
    })

    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    const gallery = root.querySelector("[data-gallery-scroll-region]")
    gallery.scrollTop = 180

    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    root.querySelector("[data-back-to-gallery]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector("[data-gallery-scroll-region]")?.scrollTop).toBe(180)
    getComputedStyleSpy.mockRestore()
  })

  it("keeps automatic release checks hidden while the kiosk stays browsable", async () => {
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
    const root = mountApp({ releaseRuntime: runtime })
    await flush()

    expect(runtime.start).toHaveBeenCalledTimes(1)
    expect(root.querySelector('[data-load-state="ready"]')).not.toBeNull()
    expect(root.querySelector('[data-reference-layout="medical-kiosk"]')).not.toBeNull()
    expect(root.querySelector("[data-runtime-status]")).toBeNull()
    expect(root.textContent).not.toContain("正在检查新版本")
    expect(root.textContent).not.toContain("正在下载资源")
    expect(root.textContent).not.toContain("正在校验资源")
    expect(root.textContent).not.toContain("当前运行 release 20260523T101500Z-a1b2")
  })

  it("shows explicit update failures after the kiosk has already entered the ready state", async () => {
    const runtime = {
      start: vi.fn(async ({ onActiveConfig, onStatus }) => {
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
    const root = mountApp({ releaseRuntime: runtime })
    await flush()

    expect(root.querySelector('[data-load-state="ready"]')).not.toBeNull()
    expect(root.querySelector("[data-runtime-status]")?.textContent).toContain(
      "更新失败，当前仍运行 release 20260523T101500Z-a1b2"
    )
    expect(root.querySelector("[data-runtime-status]")?.className).toContain("kiosk-runtime-status--error")
  })

  it("restores the home browse position after returning from company detail", async () => {
    const originalGetComputedStyle = window.getComputedStyle.bind(window)
    const scrollingElement = document.scrollingElement ?? document.documentElement
    const getComputedStyleSpy = vi.spyOn(window, "getComputedStyle").mockImplementation((element) => {
      if (element instanceof Element && element.hasAttribute("data-gallery-scroll-region")) {
        return { overflowY: "visible" }
      }

      return originalGetComputedStyle(element)
    })
    const scrollToSpy = vi.spyOn(window, "scrollTo").mockImplementation((x, y) => {
      scrollingElement.scrollLeft = Number(x)
      scrollingElement.scrollTop = Number(y)
    })

    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    scrollingElement.scrollTop = 240

    root.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    scrollingElement.scrollTop = 0

    root.querySelector("[data-company-back]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(scrollingElement.scrollTop).toBe(240)
    getComputedStyleSpy.mockRestore()
    scrollToSpy.mockRestore()
  })

  it("renders exactly five fixed company detail cards in the right-side column while keeping the left column for image and playback", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector("[data-language-toggle-button]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    const fields = Array.from(root.querySelectorAll("[data-company-detail-field]"))
    const playDock = root.querySelector("[data-company-detail-play-dock]")
    const rightColumnFields = Array.from(root.querySelectorAll('[data-company-detail-field-column="right"]'))
    const mediaCard = root.querySelector("[data-company-detail-media-card]")
    const rightCardsPanel = root.querySelector('[data-company-detail-cards-column="right"]')

    expect(fields).toHaveLength(5)
    expect(rightColumnFields).toHaveLength(5)
    expect(fields.map((field) => field.querySelector("dt")?.textContent?.trim())).toEqual([
      "Development History",
      "Park Introduction",
      "Incubation Platform",
      "Subsidiary Overview",
      "Listing Information"
    ])
    expect(fields[2]?.querySelector("dd")?.textContent).toBe("")
    expect(root.textContent).not.toContain("Honors and Awards")
    expect(root.textContent).not.toContain("Core Manufacturing Capability")
    expect(root.querySelector("[data-company-detail-transcript]")).toBeNull()
    expect(mediaCard?.compareDocumentPosition(playDock ?? null) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(playDock?.compareDocumentPosition(rightCardsPanel ?? null) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it("preserves the company detail cards scroll position when playback rerenders the company screen", async () => {
    const originalGetComputedStyle = window.getComputedStyle.bind(window)
    const getComputedStyleSpy = vi.spyOn(window, "getComputedStyle").mockImplementation((element) => {
      if (element instanceof Element && element.hasAttribute("data-company-detail-fields-panel")) {
        return {
          ...originalGetComputedStyle(element),
          overflowY: "auto"
        }
      }

      if (element instanceof Element && element.hasAttribute("data-company-detail-panel")) {
        return {
          ...originalGetComputedStyle(element),
          overflowY: "hidden"
        }
      }

      return originalGetComputedStyle(element)
    })
    const audioFactory = createAudioFactoryStub()
    const config = createMappedWebsiteConfig()
    config.company.bilingualPublicFields = config.company.bilingualPublicFields.map((field, index) => ({
      ...field,
      valueEn:
        field.valueEn === ""
          ? ""
          : `${field.valueEn} ${Array.from(
              { length: 28 },
              (_, repeatIndex) => `detail-${index + 1}-${repeatIndex + 1}`
            ).join(" ")}`
    }))

    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(config),
      createAudio: audioFactory.factory
    })
    await flush()

    root.querySelector("[data-language-toggle-button]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    const fieldsPanel = root.querySelector("[data-company-detail-fields-panel]")
    expect(fieldsPanel).not.toBeNull()

    fieldsPanel.scrollTop = 168
    expect(fieldsPanel.scrollTop).toBe(168)

    root.querySelector("[data-speech-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector("[data-company-detail-fields-panel]")?.scrollTop).toBe(168)
    getComputedStyleSpy.mockRestore()
  })

  it("fails fast when a fixed company detail field entry is missing", async () => {
    const config = createMappedWebsiteConfig()
    config.company.bilingualPublicFields = config.company.bilingualPublicFields.filter((field) => field.fieldCode !== "stock_info")
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(config)
    })
    await flush()

    root.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector('[data-load-state="error"]')).not.toBeNull()
    expect(root.textContent).toContain("company.bilingualPublicFields.stock_info is required.")
  })

  it("shows an explicit error when the initial app-config load fails", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockRejectedValue(new Error("SHOWROOM_WEBSITE_CONFIG_UNAVAILABLE: request failed with 503."))
    })
    await flush()

    expect(root.querySelector('[data-load-state="error"]')).not.toBeNull()
    expect(root.querySelector('[data-screen="kiosk-error"]')).not.toBeNull()
    expect(root.textContent).toContain("SHOWROOM_WEBSITE_CONFIG_UNAVAILABLE: request failed with 503.")
  })

  it("persists the selected English language across remounts", async () => {
    const loadWebsiteConfig = vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    const root = mountApp({ loadWebsiteConfig })
    await flush()

    root.querySelector("[data-language-toggle-button]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector("[data-language-toggle-button]")?.getAttribute("data-language-current")).toBe("en")
    expect(root.querySelector("[data-active-category-title]")?.textContent).toContain("Home")
    expect(root.querySelector("[data-voice-copy]")?.textContent).toContain("English company narration")

    const remountedRoot = mountApp({ loadWebsiteConfig })
    await flush()

    expect(remountedRoot.querySelector("[data-language-toggle-button]")?.getAttribute("data-language-current")).toBe("en")
    expect(remountedRoot.querySelector("[data-active-category-title]")?.textContent).toContain("Home")
    expect(remountedRoot.querySelector("[data-voice-copy]")?.textContent).toContain("English company narration")
  })
})
