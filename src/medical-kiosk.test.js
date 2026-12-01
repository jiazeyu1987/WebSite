// @vitest-environment jsdom

import { readFileSync } from "node:fs"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { createMedicalKioskApp } from "./medical-kiosk.js"

const kioskStylesheet = readFileSync("src/medical-kiosk.css", "utf-8")
const iconStylesheet = readFileSync("src/button-control-icons.css", "utf-8")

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
      audioZh: "https://cdn.example.com/hall-cardiology-zh.mp3",
      audioEn: "https://cdn.example.com/hall-cardiology-en.mp3",
      products: [
        {
          id: "101",
          code: "P-101",
          incompleteFlag: false,
          nameCn: "Guidewire System CN",
          nameEn: "Guidewire System",
          previewImageUrl: "https://cdn.example.com/product-101.png",
          layout: { x: 0, y: 0, width: 1, height: 1 },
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
              labelZh: "在售国家",
              labelEn: "Countries on Sale",
              valueZh: "中国",
              valueEn: "China"
            },
            {
              fieldCode: "pipeline_layout",
              labelZh: "BU",
              labelEn: "BU",
              valueZh: "心内介入BU",
              valueEn: "Cardiology BU"
            },
            {
              fieldCode: "product_owner_type",
              labelZh: "持证人",
              labelEn: "License Holder",
              valueZh: "瑛泰医疗",
              valueEn: "int-medical"
            }
          ],
          attachments: [
            {
              assetId: "product-101-attachment-image",
              contentHash: "hash-image-101",
              url: "https://cdn.example.com/showroom/assets/product-101-attachment-image/hash-image-101",
              mimeType: "image/png",
              bytes: 153600,
              assetType: "image",
              fileId: "image-101",
              originalName: "guidewire-image.png",
              displayOrder: 0
            },
            {
              assetId: "product-101-attachment-video",
              contentHash: "hash-video-101",
              url: "https://cdn.example.com/showroom/assets/product-101-attachment-video/hash-video-101",
              mimeType: "video/mp4",
              bytes: 5242880,
              assetType: "video",
              fileId: "video-101",
              originalName: "guidewire-demo.mp4",
              displayOrder: 1
            },
            {
              assetId: "product-101-attachment-text",
              contentHash: "hash-text-101",
              url: "https://cdn.example.com/showroom/assets/product-101-attachment-text/hash-text-101",
              mimeType: "application/pdf",
              bytes: 40960,
              assetType: "text",
              fileId: "text-101",
              originalName: "guidewire-brochure.pdf",
              displayOrder: 2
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
      audioZh: "https://cdn.example.com/hall-neuro-zh.mp3",
      audioEn: "https://cdn.example.com/hall-neuro-en.mp3",
      products: [
        {
          id: "201",
          code: "P-201",
          incompleteFlag: false,
          nameCn: "Catheter System CN",
          nameEn: "Catheter System",
          previewImageUrl: "https://cdn.example.com/product-201.png",
          layout: { x: 0, y: 0, width: 1, height: 1 },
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
              labelZh: "在售国家",
              labelEn: "Countries on Sale",
              valueZh: "德国",
              valueEn: "Germany"
            },
            {
              fieldCode: "pipeline_layout",
              labelZh: "BU",
              labelEn: "BU",
              valueZh: "神经介入BU",
              valueEn: "Neurology BU"
            }
          ],
          attachments: []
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

const collectStyleRules = (rules = [], mediaText = "") =>
  Array.from(rules).flatMap((rule) => {
    if ("selectorText" in rule && rule.selectorText) {
      return [{ selectorText: rule.selectorText, style: rule.style, mediaText }]
    }

    if ("cssRules" in rule) {
      return collectStyleRules(rule.cssRules, rule.conditionText ?? mediaText)
    }

    return []
  })

const getLastDeclaration = (selector, property, mediaIncludes = "") => {
  const styleRules = Array.from(document.styleSheets).flatMap((sheet) => collectStyleRules(sheet.cssRules))
  const matchingRules = styleRules.filter((rule) => {
    const selectors = rule.selectorText.split(",").map((item) => item.trim())

    return selectors.includes(selector) && (!mediaIncludes || rule.mediaText.includes(mediaIncludes))
  })

  return matchingRules.at(-1)?.style.getPropertyValue(property).trim() ?? ""
}

const mountApp = (options = {}) => {
  document.body.innerHTML = '<div id="app"></div>'
  const root = document.getElementById("app")
  createMedicalKioskApp(root, options)
  return root
}

describe("createMedicalKioskApp", () => {
  it("shows Android installation status while content is still loading", async () => {
    const root = document.createElement("div")
    document.body.append(root)
    let callbacks
    createMedicalKioskApp(root, { showLoadingStatus: true, releaseRuntime: {
      start: (value) => { callbacks = value; return new Promise(() => {}) }, dispose() {}
    } })
    callbacks.onStatus({ phase: "downloading", message: "正在准备媒体 3 / 618", tone: "info" })
    expect(root.querySelector('[data-screen="kiosk-loading"]').textContent).toContain("正在准备媒体 3 / 618")
    expect(root.textContent).toContain("首次使用需要下载完整内容")
    callbacks.onStatus({ phase: "downloading", message: "<img src=x onerror=alert(1)>", tone: "info" })
    expect(root.querySelector('[data-loading-status] img')).toBeNull()
    expect(root.querySelector('[data-loading-status]').textContent).toContain("<img")
  })
  beforeEach(() => {
    document.head.innerHTML = ""
    const style = document.createElement("style")
    style.textContent = `${iconStylesheet}\n${kioskStylesheet}`
    document.head.append(style)
    document.body.innerHTML = '<div id="app"></div>'
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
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

  it("requests a Win7 shell exit after five consecutive home-title clicks only in the Win7 shell host", async () => {
    const onWin7ExitRequested = vi.fn()
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      hostUserAgent: "YingtaiShowroomClient.Win7.Native/1.0",
      onWin7ExitRequested
    })
    await flush()

    const homeTitle = root.querySelector("[data-active-category-title]")
    expect(homeTitle?.textContent).toContain("首页")

    for (let index = 0; index < 4; index += 1) {
      homeTitle?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    }

    expect(onWin7ExitRequested).not.toHaveBeenCalled()

    homeTitle?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(onWin7ExitRequested).toHaveBeenCalledTimes(1)
  })

  it("does not request a shell exit from five home-title clicks in a normal browser host", async () => {
    const onWin7ExitRequested = vi.fn()
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      hostUserAgent: "Mozilla/5.0",
      onWin7ExitRequested
    })
    await flush()

    const homeTitle = root.querySelector("[data-active-category-title]")
    for (let index = 0; index < 5; index += 1) {
      homeTitle?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    }

    expect(onWin7ExitRequested).not.toHaveBeenCalled()
  })

  it("defaults the narration panel to the hall description when switching halls", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    expect(root.querySelector("[data-voice-copy]")?.textContent).toContain("Company narration in Chinese")

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("cardiology")
    expect(root.querySelector("[data-voice-copy]")?.textContent).toContain("Chinese hall description")
    expect(root.querySelector("[data-voice-copy]")?.textContent).not.toContain("Chinese product narration")
    expect(root.querySelector("[data-product-detail-id]")).toBeNull()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("neurology")
    expect(root.querySelector("[data-voice-copy]")?.textContent).toContain("Neurology hall description")
    expect(root.querySelector("[data-voice-copy]")?.textContent).not.toContain("Chinese product narration two")
    expect(root.querySelector("[data-product-detail-id]")).toBeNull()
  })

  it("keeps the home hero unchanged while rendering product cards at published rectangle coordinates", async () => {
    const config = createMappedWebsiteConfig()
    const guidewire = config.showrooms[0].products[0]
    config.showrooms[0].products = [
      {
        ...guidewire,
        layout: { x: 0, y: 0, width: 0.3, height: 1 }
      },
      {
        ...guidewire,
        id: "102",
        code: "P-102",
        nameCn: "Balloon Catheter CN",
        nameEn: "Balloon Catheter",
        previewImageUrl: "https://cdn.example.com/product-102.png",
        attachments: [],
        layout: { x: 0.3, y: 0, width: 0.7, height: 1 }
      }
    ]
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(config)
    })
    await flush()

    const homeHero = root.querySelector("[data-home-company-entry-card]")
    expect(homeHero).not.toBeNull()
    expect(root.querySelectorAll("[data-product-card]")).toHaveLength(0)

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    const galleryLayout = root.querySelector("[data-gallery-layout='canvas']")
    const cards = root.querySelectorAll("[data-product-card]")
    const firstProductCard = cards[0]
    const secondProductCard = cards[1]
    expect(galleryLayout).not.toBeNull()
    expect(firstProductCard).not.toBeNull()
    expect(secondProductCard).not.toBeNull()
    const firstCardStyle = firstProductCard.getAttribute("style") ?? ""
    const secondCardStyle = secondProductCard.getAttribute("style") ?? ""

    expect(firstCardStyle).toContain("left: calc(0% + (var(--kiosk-product-item-horizontal-gap, 8px) / 2))")
    expect(firstCardStyle).toContain("top: calc(0% + (var(--kiosk-product-item-vertical-gap, 8px) / 2))")
    expect(firstCardStyle).toContain("width: calc(30% - var(--kiosk-product-item-horizontal-gap, 8px))")
    expect(firstCardStyle).toContain("height: calc(100% - var(--kiosk-product-item-vertical-gap, 8px))")
    expect(secondCardStyle).toContain("left: calc(30% + (var(--kiosk-product-item-horizontal-gap, 8px) / 2))")
    expect(secondCardStyle).toContain("top: calc(0% + (var(--kiosk-product-item-vertical-gap, 8px) / 2))")
    expect(secondCardStyle).toContain("width: calc(70% - var(--kiosk-product-item-horizontal-gap, 8px))")
    expect(secondCardStyle).toContain("height: calc(100% - var(--kiosk-product-item-vertical-gap, 8px))")
    expect(getComputedStyle(firstProductCard).minHeight).toBe("132px")
  })

  it("does not show the BU layout button on hall gallery", async () => {
    const config = createMappedWebsiteConfig()
    const guidewire = config.showrooms[0].products[0]
    config.showrooms[0].products = [
      {
        ...guidewire,
        id: "101",
        code: "P-101",
        layout: { x: 0, y: 0, width: 0.33, height: 0.5 }
      },
      {
        ...guidewire,
        id: "103",
        code: "P-103",
        nameCn: "Balloon System CN",
        nameEn: "Balloon System",
        previewImageUrl: "https://cdn.example.com/product-103.png",
        attachments: [],
        layout: { x: 0.33, y: 0, width: 0.33, height: 0.5 },
        bilingualPublicFields: guidewire.bilingualPublicFields.map((field) =>
          field.fieldCode === "pipeline_layout"
            ? { ...field, valueZh: "外周介入BU", valueEn: "Peripheral BU" }
            : field
        )
      },
      {
        ...guidewire,
        id: "102",
        code: "P-102",
        nameCn: "Stent System CN",
        nameEn: "Stent System",
        previewImageUrl: "https://cdn.example.com/product-102.png",
        attachments: [],
        layout: { x: 0.66, y: 0, width: 0.34, height: 0.5 },
        bilingualPublicFields: guidewire.bilingualPublicFields.map((field) =>
          field.fieldCode === "pipeline_layout"
            ? { ...field, valueZh: "", valueEn: "" }
            : field
        )
      },
      {
        itemType: "AWARD",
        id: "301",
        code: "AWARD-301",
        incompleteFlag: false,
        nameCn: "年度创新奖",
        nameEn: "Annual Innovation Award",
        previewImageUrl: "https://cdn.example.com/award-301.png",
        layout: { x: 0.1, y: 0.72, width: 0.24, height: 0.2 },
        subtitleZh: "奖项中文讲解",
        subtitleEn: "Award narration",
        audioZh: "https://cdn.example.com/award-301-zh.mp3",
        audioEn: "https://cdn.example.com/award-301-en.mp3",
        issuer: "上海市科学技术委员会",
        awardDateText: "2026",
        bilingualPublicFields: [],
        attachments: []
      }
    ]
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(config)
    })
    await flush()

    expect(root.querySelector("[data-bu-layout-toggle]")).toBeNull()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector("[data-bu-layout-toggle]")).toBeNull()
    expect(root.textContent).not.toContain("BU重排")
    expect(root.textContent).not.toContain("BU Layout")
    expect(root.querySelector('[data-gallery-layout="canvas"]')).not.toBeNull()
  })

  it("keeps the BU layout button hidden when switching halls or returning from product detail", async () => {
    const config = createMappedWebsiteConfig()
    const guidewire = config.showrooms[0].products[0]
    config.showrooms[0].products = [
      guidewire,
      {
        ...guidewire,
        id: "102",
        code: "P-102",
        nameCn: "Second Product CN",
        nameEn: "Second Product",
        previewImageUrl: "https://cdn.example.com/product-102.png",
        attachments: []
      }
    ]
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(config)
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector("[data-bu-layout-toggle]")).toBeNull()
    expect(root.querySelector('[data-gallery-layout="canvas"]')).not.toBeNull()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector('[data-gallery-layout="canvas"]')).not.toBeNull()
    expect(root.querySelector("[data-bu-layout-toggle]")).toBeNull()

    root.querySelector('[data-shift-category="-1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    expect(root.querySelector("[data-bu-layout-toggle]")).toBeNull()
    expect(root.querySelector("[data-product-detail-id]")).not.toBeNull()

    root.querySelector("[data-back-to-gallery]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector('[data-gallery-layout="canvas"]')).not.toBeNull()
    expect(root.querySelector("[data-bu-layout-toggle]")).toBeNull()
  })

  it("shows an explicit error when runtime config omits product layout", async () => {
    const config = createMappedWebsiteConfig()
    delete config.showrooms[0].products[0].layout
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(config)
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector('[data-load-state="error"]')).not.toBeNull()
    expect(root.querySelector("[data-product-card]")).toBeNull()
    expect(root.textContent).toContain("KIOSK_PRODUCT_LAYOUT_MISSING")
  })

  it("shows an explicit error when runtime config omits layout for multiple products", async () => {
    const config = createMappedWebsiteConfig()
    const guidewire = config.showrooms[0].products[0]
    config.showrooms[0].products = [
      {
        ...guidewire,
        layout: undefined
      },
      {
        ...guidewire,
        id: "102",
        code: "P-102",
        nameCn: "Balloon Catheter CN",
        nameEn: "Balloon Catheter",
        previewImageUrl: "https://cdn.example.com/product-102.png",
        attachments: [],
        layout: undefined
      }
    ]
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(config)
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector('[data-load-state="error"]')).not.toBeNull()
    expect(root.querySelectorAll("[data-product-card]")).toHaveLength(0)
    expect(root.textContent).toContain("KIOSK_PRODUCT_LAYOUT_MISSING")
  })

  it("shows an explicit error when runtime config omits layout for many products", async () => {
    const config = createMappedWebsiteConfig()
    const guidewire = config.showrooms[0].products[0]
    config.showrooms[0].products = Array.from({ length: 6 }, (_, index) => ({
      ...guidewire,
      id: String(101 + index),
      code: `P-${101 + index}`,
      nameCn: `Product ${index + 1} CN`,
      nameEn: `Product ${index + 1}`,
      attachments: [],
      layout: undefined
    }))
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(config)
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector('[data-load-state="error"]')).not.toBeNull()
    expect(root.querySelectorAll("[data-product-card]")).toHaveLength(0)
    expect(root.textContent).toContain("KIOSK_PRODUCT_LAYOUT_MISSING")
  })

  it("renders product card names in a centered white label on a blue bottom strip without a separate control button", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    const firstProductCard = root.querySelector("[data-product-card]")
    const appRoot = root.querySelector(".kiosk-app")
    const productArt = firstProductCard?.querySelector(".kiosk-card__art")
    const productLabel = firstProductCard?.querySelector("[data-product-card-label]")
    const productControlIcon = firstProductCard?.querySelector(".kiosk-card__control-icon, [data-button-control-icon='product-card']")

    expect(firstProductCard).not.toBeNull()
    expect(productArt).not.toBeNull()
    expect(productLabel).not.toBeNull()
    expect(productControlIcon).toBeNull()

    const artStyle = getComputedStyle(productArt)
    const labelStyle = getComputedStyle(productLabel)

    expect(artStyle.bottom).toBe("0px")
    expect(labelStyle.left).toBe("0px")
    expect(labelStyle.right).toBe("0px")
    expect(labelStyle.bottom).toBe("0px")
    expect(labelStyle.minHeight).toBe("35px")
    expect(labelStyle.display).toBe("flex")
    expect(labelStyle.alignItems).toBe("center")
    expect(labelStyle.justifyContent).toBe("center")
    expect(labelStyle.textAlign).toBe("center")
    expect(labelStyle.backgroundColor).toBe("rgb(37, 88, 167)")
    expect(labelStyle.color).toBe("var(--kiosk-product-card-label-effective-color, #ffffff)")
    expect(appRoot?.style.getPropertyValue("--kiosk-product-card-label-effective-color")).toBe("#ffffff")
    expect(labelStyle.fontSize).toBe("12px")
    expect(labelStyle.fontWeight).toBe("700")
    expect(labelStyle.lineHeight).toBe("20px")
    expect(labelStyle.textShadow).toBe("none")

    firstProductCard?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector("[data-product-detail-id]")).not.toBeNull()
  })

  it("marks product cards with a gold border only when the product has attachments", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    const attachedProductCard = root.querySelector("[data-product-card]")
    expect(attachedProductCard?.classList.contains("kiosk-card--has-attachments")).toBe(true)
    expect(attachedProductCard?.getAttribute("data-product-has-attachments")).toBe("true")
    expect(getLastDeclaration(".kiosk-card--has-attachments", "border")).toBe("2px solid #f2b600")

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    const plainProductCard = root.querySelector("[data-product-card]")
    expect(plainProductCard?.classList.contains("kiosk-card--has-attachments")).toBe(false)
    expect(plainProductCard?.hasAttribute("data-product-has-attachments")).toBe(false)
  })

  it("keeps attachment product gold border visible when product item gaps change", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector("[data-company-detail-settings-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    setRangeValue(root.querySelector('[data-company-setting="productItemHorizontalGap"]'), 32)
    setRangeValue(root.querySelector('[data-company-setting="productItemVerticalGap"]'), 24)
    root.querySelector("[data-company-back]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    const attachedProductCard = root.querySelector("[data-product-card]")
    const cardStyle = attachedProductCard?.getAttribute("style") ?? ""

    expect(attachedProductCard?.classList.contains("kiosk-card--has-attachments")).toBe(true)
    expect(getLastDeclaration(".kiosk-card--has-attachments", "border")).toBe("2px solid #f2b600")
    expect(getLastDeclaration(".kiosk-gallery__grid--canvas .kiosk-card", "clip-path")).toBe("")
    expect(cardStyle).toContain("var(--kiosk-product-item-horizontal-gap, 8px)")
    expect(cardStyle).toContain("var(--kiosk-product-item-vertical-gap, 8px)")
    expect(cardStyle).toContain("width: calc(")
    expect(cardStyle).toContain("height: calc(")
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

  it("switches halls when horizontally swiping the main gallery area like the title strip", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    const gallery = root.querySelector("[data-gallery-scroll-region]")

    gallery?.dispatchEvent(createPointerGestureEvent("pointerdown", { clientX: 330, clientY: 360 }))
    gallery?.dispatchEvent(createPointerGestureEvent("pointermove", { clientX: 248, clientY: 364 }))

    expect(root.querySelector("[data-swipe-header]")?.getAttribute("data-swipe-dragging")).toBe("true")
    expect(root.querySelector("[data-swipe-header]")?.getAttribute("data-swipe-axis")).toBe("x")
    expect(root.querySelector("[data-swipe-header]")?.style.getPropertyValue("--kiosk-swipe-shift")).not.toBe("0px")

    gallery?.dispatchEvent(createPointerGestureEvent("pointerup", { clientX: 248, clientY: 364 }))

    expect(root.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("cardiology")
    expect(root.querySelector("[data-active-category-title]")?.textContent).toContain("Cardiology Hall CN")
    expect(root.querySelector("[data-swipe-header]")?.getAttribute("data-swipe-dragging")).toBe("false")
    expect(root.querySelector("[data-swipe-header]")?.getAttribute("data-swipe-axis")).toBe("idle")

    const nextGallery = root.querySelector("[data-gallery-scroll-region]")

    nextGallery?.dispatchEvent(createPointerGestureEvent("pointerdown", { clientX: 92, clientY: 360 }))
    nextGallery?.dispatchEvent(createPointerGestureEvent("pointermove", { clientX: 158, clientY: 364 }))
    nextGallery?.dispatchEvent(createPointerGestureEvent("pointerup", { clientX: 158, clientY: 364 }))

    expect(root.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("home")
    expect(root.querySelector("[data-active-category-title]")?.textContent).toContain("\u9996\u9875")
  })

  it("does not switch halls for a predominantly vertical pointer drag in the main gallery area", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    const gallery = root.querySelector("[data-gallery-scroll-region]")

    gallery?.dispatchEvent(createPointerGestureEvent("pointerdown", { clientX: 180, clientY: 260 }))
    gallery?.dispatchEvent(createPointerGestureEvent("pointermove", { clientX: 188, clientY: 344 }))
    gallery?.dispatchEvent(createPointerGestureEvent("pointerup", { clientX: 188, clientY: 344 }))

    expect(root.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("home")
    expect(root.querySelector("[data-swipe-header]")?.getAttribute("data-swipe-dragging")).toBe("false")
    expect(root.querySelector("[data-swipe-header]")?.getAttribute("data-swipe-axis")).toBe("idle")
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

    const cardsPanel = root.querySelector('[data-company-detail-cards-panel="right"]')
    const voicePanel = root.querySelector("[data-kiosk-voice-region] [data-voice-panel]")
    const voiceToggleSlot = voicePanel?.querySelector("[data-voice-panel-toggle-slot]")

    expect(root.querySelector("[data-company-detail-panel]")).not.toBeNull()
    expect(root.querySelector("[data-company-detail-media-card]")).not.toBeNull()
    expect(root.querySelector("[data-company-detail-reference-layout]")).not.toBeNull()
    expect(root.querySelector("[data-company-detail-play-dock]")).toBeNull()
    expect(root.querySelector("[data-company-detail-introduction-panel]")).not.toBeNull()
    expect(root.querySelector("[data-company-detail-title]")?.textContent).toContain("Yingtai Medical")
    expect(cardsPanel).not.toBeNull()
    expect(root.textContent).toContain("Development History")
    expect(root.textContent).toContain("Yingtai growth history")
    expect(root.querySelector("[data-company-detail-field]")).toBeNull()
    expect(root.querySelector('[data-company-detail-introduction-section-index="1"] [data-company-detail-introduction-section-title]')?.textContent).toBe("Park Introduction")
    expect(root.querySelector('[data-company-detail-introduction-section-index="1"] [data-company-detail-introduction-section-body]')?.textContent).toBe("Three industrial hubs")
    expect(root.querySelector("[data-company-detail-playback-button]")?.getAttribute("aria-label")).toBe("Play narration")
    expect(root.querySelector("[data-company-detail-playback-button]")?.getAttribute("title")).toBe("Play narration")
    expect(root.querySelector("[data-company-detail-playback-button]")?.classList.contains("runtime-playback-button")).toBe(true)
    expect(cardsPanel?.querySelector("[data-company-detail-playback-button]")).toBeNull()
    expect(voiceToggleSlot?.contains(root.querySelector("[data-company-detail-playback-button]"))).toBe(true)
    expect(root.querySelector("[data-company-detail-playback-label]")).toBeNull()
    expect(root.querySelector("[data-company-detail-playback-button]")?.textContent?.trim()).toBe("")
    expect(root.querySelector("[data-company-detail-playback-button]")?.querySelector("[data-playback-icon]")).not.toBeNull()
    expect(root.querySelector("[data-company-detail-playback-icon]")?.getAttribute("data-icon-state")).toBe("play")
    expect(root.textContent).toContain("Park Introduction")
    expect(root.textContent).not.toContain("Incubation Platform")
    expect(root.textContent).toContain("Listing Information")
    expect(root.textContent).not.toContain("Honors and Awards")
    expect(root.textContent).not.toContain("Core Manufacturing Capability")
    expect(root.querySelector("[data-company-detail-transcript]")).toBeNull()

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
    expect(root.querySelector("[data-speech-mute-toggle]")?.getAttribute("aria-label")).toBe("Mute audio")
    expect(root.querySelector("[data-speech-mute-toggle]")?.getAttribute("data-audio-state")).toBe("unmuted")

    root.querySelector("[data-speech-mute-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector("[data-speech-mute-toggle]")?.getAttribute("aria-label")).toBe("Unmute audio")
    expect(root.querySelector("[data-speech-mute-toggle]")?.getAttribute("data-audio-state")).toBe("muted")
  })

  it("places the company detail play button in the right voice panel matching the product detail button", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    const cardsPanel = root.querySelector('[data-company-detail-cards-panel="right"]')
    const voicePanel = root.querySelector("[data-kiosk-voice-region] [data-voice-panel]")
    const toggleSlot = voicePanel?.querySelector("[data-voice-panel-toggle-slot]")
    const playbackButton = root.querySelector("[data-company-detail-playback-button]")
    const voiceCopy = voicePanel?.querySelector("[data-voice-copy]")
    const followingPosition = root.ownerDocument.defaultView.Node.DOCUMENT_POSITION_FOLLOWING

    expect(root.querySelector("[data-company-detail-play-dock]")).toBeNull()
    expect(playbackButton).not.toBeNull()
    expect(cardsPanel?.querySelector("[data-company-detail-playback-button]")).toBeNull()
    expect(toggleSlot?.contains(playbackButton)).toBe(true)
    expect(toggleSlot?.classList.contains("kiosk-voice__toggle-slot--product-playback")).toBe(true)
    expect(playbackButton?.compareDocumentPosition(voiceCopy) & followingPosition).toBe(followingPosition)
    expect(playbackButton?.classList.contains("kiosk-detail__speak")).toBe(true)
    expect(playbackButton?.classList.contains("kiosk-company-detail__panel-play")).toBe(false)
    expect(playbackButton?.getAttribute("aria-label")).toBe("\u64ad\u653e\u8bb2\u89e3")
    expect(playbackButton?.querySelector("[data-company-detail-playback-icon]")?.getAttribute("data-icon-state")).toBe("play")
    expect(window.getComputedStyle(playbackButton).backgroundColor).toBe("rgb(31, 111, 74)")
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
    expect(sliders).toHaveLength(9)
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
    expect(root.querySelector('[data-company-setting="productCardImageScale"]')?.getAttribute("type")).toBe("range")
    expect(root.querySelector('[data-company-setting="productCardImageScale"]')?.getAttribute("min")).toBe("0.1")
    expect(root.querySelector('[data-company-setting="productCardImageScale"]')?.getAttribute("max")).toBe("2")
    expect(root.querySelector('[data-company-setting="productCardImageScale"]')?.getAttribute("step")).toBe("0.1")
    expect(root.querySelector('[data-company-setting="productItemHorizontalGap"]')?.getAttribute("type")).toBe("range")
    expect(root.querySelector('[data-company-setting="productItemHorizontalGap"]')?.getAttribute("min")).toBe("0")
    expect(root.querySelector('[data-company-setting="productItemHorizontalGap"]')?.getAttribute("max")).toBe("48")
    expect(root.querySelector('[data-company-setting="productItemHorizontalGap"]')?.value).toBe("8")
    expect(root.querySelector('[data-company-setting="productItemVerticalGap"]')?.getAttribute("type")).toBe("range")
    expect(root.querySelector('[data-company-setting="productItemVerticalGap"]')?.getAttribute("min")).toBe("0")
    expect(root.querySelector('[data-company-setting="productItemVerticalGap"]')?.getAttribute("max")).toBe("48")
    expect(root.querySelector('[data-company-setting="productItemVerticalGap"]')?.value).toBe("8")
    expect(root.querySelector('[data-company-setting="audioVolume"]')?.getAttribute("type")).toBe("range")
    expect(root.querySelector('[data-company-setting="cardLabelTextColor"]')?.getAttribute("type")).toBe("color")
    expect(getLastDeclaration(".kiosk-card__image", "transform-origin")).toBe("center")
  })

  it("keeps company detail header in one row on portrait layout", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    const header = root.querySelector(".kiosk-detail__header.kiosk-company-detail__headerbar")
    const title = root.querySelector("[data-company-detail-title]")
    const actions = root.querySelector(".kiosk-company-detail__header-actions")
    const settings = root.querySelector("[data-company-detail-settings-toggle]")
    const playbackHint = root.querySelector("[data-speaking-state]")

    expect(header).not.toBeNull()
    expect(title).not.toBeNull()
    expect(actions).not.toBeNull()
    expect(settings).not.toBeNull()
    expect(playbackHint).toBeNull()
    expect(Array.from(header?.children ?? [])).toEqual([root.querySelector("[data-company-back]"), title, actions])
    expect(Array.from(actions?.children ?? [])).toEqual([settings])
    expect(root.textContent).not.toContain("点击播放语音讲解")

    expect(getLastDeclaration(".kiosk-company-detail__headerbar", "flex-wrap")).toBe("nowrap")
    expect(getLastDeclaration(".kiosk-company-detail__header-title", "min-width")).toBe("0")
    expect(getLastDeclaration(".kiosk-company-detail__header-title", "white-space")).toBe("nowrap")
    expect(getLastDeclaration(".kiosk-company-detail__header-actions", "width", "max-width: 640px")).toBe("auto")
    expect(getLastDeclaration(".kiosk-company-detail__playback-hint", "width", "orientation: portrait")).toBe("auto")
    expect(getLastDeclaration(".kiosk-detail__header.kiosk-company-detail__headerbar", "flex-wrap", "orientation: portrait")).toBe(
      "nowrap"
    )
    expect(getLastDeclaration(".kiosk-detail__back.kiosk-company-detail__back", "width", "max-width: 760px")).toBe("46px")
    expect(getLastDeclaration(".kiosk-detail__back.kiosk-company-detail__back", "flex-basis", "max-width: 760px")).toBe("46px")
  })

  it("keeps product item gap CSS fallbacks aligned with the 8px defaults", () => {
    expect(kioskStylesheet).not.toContain(".kiosk-gallery__grid--canvas .kiosk-card {\n  position: absolute;\n  margin: 0;\n  clip-path")
    expect(kioskStylesheet).not.toContain("clip-path: inset(")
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
    setRangeValue(root.querySelector('[data-company-setting="productCardImageScale"]'), 0.8)
    setRangeValue(root.querySelector('[data-company-setting="productItemHorizontalGap"]'), 24)
    setRangeValue(root.querySelector('[data-company-setting="productItemVerticalGap"]'), 18)
    setRangeValue(root.querySelector('[data-company-setting="audioVolume"]'), 75)
    setRangeValue(root.querySelector('[data-company-setting="cardLabelTextColor"]'), "#ff3344")

    const appRoot = root.querySelector(".kiosk-app")
    const savedSettings = JSON.parse(localStorage.getItem("medical-kiosk-company-detail-settings"))

    expect(appRoot?.style.getPropertyValue("--kiosk-company-detail-title-font-size")).toBe("34px")
    expect(appRoot?.style.getPropertyValue("--kiosk-company-detail-card-title-font-size")).toBe("18px")
    expect(appRoot?.style.getPropertyValue("--kiosk-company-detail-body-font-size")).toBe("22px")
    expect(appRoot?.style.getPropertyValue("--kiosk-title-strip-text-font-size")).toBe("36px")
    expect(appRoot?.style.getPropertyValue("--kiosk-voice-text-font-size")).toBe("21px")
    expect(appRoot?.style.getPropertyValue("--kiosk-product-card-image-scale")).toBe("0.8")
    expect(appRoot?.style.getPropertyValue("--kiosk-product-item-horizontal-gap")).toBe("24px")
    expect(appRoot?.style.getPropertyValue("--kiosk-product-item-vertical-gap")).toBe("18px")
    expect(appRoot?.style.getPropertyValue("--kiosk-product-card-label-color")).toBe("#ff3344")
    expect(savedSettings).toEqual({
      titleFontSize: 34,
      cardTitleFontSize: 18,
      detailTextFontSize: 22,
      imageTextFontSize: 36,
      voiceTextFontSize: 21,
      productCardImageScale: 0.8,
      productItemHorizontalGap: 24,
      productItemVerticalGap: 18,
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
    expect(restoredRoot.querySelector('[data-company-setting="productCardImageScale"]')?.value).toBe("0.8")
    expect(restoredRoot.querySelector('[data-company-setting="productItemHorizontalGap"]')?.value).toBe("24")
    expect(restoredRoot.querySelector('[data-company-setting="productItemVerticalGap"]')?.value).toBe("18")
    expect(restoredRoot.querySelector('[data-company-setting="cardLabelTextColor"]')?.value).toBe("#ff3344")
    expect(restoredRoot.querySelector('[data-company-setting="audioVolume"]')?.value).toBe("75")
  })

  it("loads product item gap settings from the backend and applies them before rendering gallery cards", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      loadCompanyDetailSettings: vi.fn().mockResolvedValue({
        companyDetailSettings: {
          productItemHorizontalGap: 28,
          productItemVerticalGap: 16
        }
      })
    })
    await flush()

    const appRoot = root.querySelector(".kiosk-app")
    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(appRoot?.style.getPropertyValue("--kiosk-product-item-horizontal-gap")).toBe("28px")
    expect(appRoot?.style.getPropertyValue("--kiosk-product-item-vertical-gap")).toBe("16px")
    const firstProductCard = root.querySelector("[data-product-card]")
    const cardStyle = firstProductCard?.getAttribute("style") ?? ""

    expect(getLastDeclaration(".kiosk-gallery__grid--canvas .kiosk-card", "clip-path")).toBe("")
    expect(cardStyle).toContain("var(--kiosk-product-item-horizontal-gap, 8px)")
    expect(cardStyle).toContain("var(--kiosk-product-item-vertical-gap, 8px)")
    expect(cardStyle).toContain("width: calc(")
    expect(cardStyle).toContain("height: calc(")
  })

  it("keeps changed product item gaps locally when backend save fails", async () => {
    const saveCompanyDetailSettings = vi.fn().mockRejectedValue(new Error("backend offline"))
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      saveCompanyDetailSettings
    })
    const consoleInfo = vi.spyOn(root.ownerDocument.defaultView.console, "info").mockImplementation(() => {})
    await flush()

    root.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector("[data-company-detail-settings-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    setRangeValue(root.querySelector('[data-company-setting="productItemHorizontalGap"]'), 32)
    await flush()

    const savedSettings = JSON.parse(localStorage.getItem("medical-kiosk-company-detail-settings"))
    expect(saveCompanyDetailSettings).toHaveBeenCalled()
    expect(root.querySelector(".kiosk-app")?.style.getPropertyValue("--kiosk-product-item-horizontal-gap")).toBe("32px")
    expect(savedSettings.productItemHorizontalGap).toBe(32)
    expect(root.querySelector("[data-speaking-state]")?.textContent ?? "").not.toContain("backend offline")
    expect(consoleInfo).toHaveBeenCalledWith(
      expect.stringContaining("SHOWROOM_RUNTIME_CLIENT_SETTINGS_SAVE_LOCAL_ONLY"),
      expect.any(Error)
    )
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
      expect(appRoot?.style.getPropertyValue("--kiosk-product-card-image-scale")).toBe("1.4")
      expect(appRoot?.style.getPropertyValue("--kiosk-product-item-horizontal-gap")).toBe("8px")
      expect(appRoot?.style.getPropertyValue("--kiosk-product-item-vertical-gap")).toBe("8px")
      expect(appRoot?.style.getPropertyValue("--kiosk-product-card-label-color")).toBe("#1d59d8")
      expect(persistedSettings).toEqual({
        ...legacySettings,
        imageTextFontSize: legacySettings.imageTextFontSize ?? 44,
        voiceTextFontSize: 15,
        productCardImageScale: 1.4,
        productItemHorizontalGap: 8,
        productItemVerticalGap: 8,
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
        productCardImageScale: 0.05,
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
    expect(root.querySelector("[data-voice-copy]")?.textContent).toContain("English product narration")
    expect(root.querySelector("[data-voice-copy]")?.textContent).not.toContain("English hall description")
    expect(root.querySelectorAll("[data-product-description-line]")).toHaveLength(3)
    expect(root.textContent).toContain("Target Market")
    expect(root.textContent).toContain("Cardiology")
    expect(root.textContent).not.toContain("Countries on Sale")
    expect(root.textContent).toContain("BU")
    expect(root.textContent).toContain("Cardiology BU")
    expect(root.textContent).toContain("License Holder")
    expect(root.textContent).toContain("int-medical")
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

  it("hides selling points and model specification from Chinese and English product details", async () => {
    const config = createMappedWebsiteConfig()
    config.showrooms[0].products[0].bilingualPublicFields = [
      ...config.showrooms[0].products[0].bilingualPublicFields,
      {
        fieldCode: "core_selling_points",
        labelZh: "卖点文案",
        labelEn: "Selling Points",
        valueZh: "安全无菌",
        valueEn: "Sterile and safe"
      },
      {
        fieldCode: "model_specification",
        labelZh: "型号规格",
        labelEn: "Model Specification",
        valueZh: "19",
        valueEn: "19"
      }
    ]
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(config)
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    expect(root.textContent).not.toContain("卖点文案")
    expect(root.textContent).not.toContain("安全无菌")
    expect(root.textContent).not.toContain("型号规格")

    root.querySelector("[data-language-toggle-button]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.textContent).not.toContain("Selling Points")
    expect(root.textContent).not.toContain("Sterile and safe")
    expect(root.textContent).not.toContain("Model Specification")
  })

  it("renders English product details from the same field set as Chinese details", async () => {
    const config = createMappedWebsiteConfig()
    config.showrooms[0].products[0].bilingualPublicFields = [
      ...config.showrooms[0].products[0].bilingualPublicFields,
      {
        fieldCode: "indication_content",
        labelZh: "适应症",
        labelEn: "Indication",
        valueZh: "冠脉扩张",
        valueEn: "Coronary dilation"
      },
      {
        fieldCode: "english_only_note",
        labelZh: "英文独有说明",
        labelEn: "English-only Note",
        valueZh: "",
        valueEn: "This field should not be displayed"
      }
    ]
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(config)
    })
    await flush()

    root.querySelector("[data-language-toggle-button]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const lines = Array.from(root.querySelectorAll("[data-product-description-line]")).map((line) =>
      line.textContent?.replace(/\s+/g, " ").trim()
    )

    expect(lines).toEqual([
      "Target Market: Cardiology",
      "BU: Cardiology BU",
      "License Holder: int-medical",
      "Indication: Coronary dilation"
    ])
    expect(root.textContent).not.toContain("English-only Note")
    expect(root.textContent).not.toContain("This field should not be displayed")
  })

  it("renders an award item from the canvas layout and opens the award detail", async () => {
    const audioFactory = createAudioFactoryStub()
    const config = createMappedWebsiteConfig()
    config.showrooms[0].products = [
      {
        itemType: "AWARD",
        id: "88",
        code: "AWARD-088",
        incompleteFlag: false,
        nameCn: "年度创新奖",
        nameEn: "Annual Innovation Award",
        previewImageUrl: "https://cdn.example.com/award-088.png",
        layout: { x: 0.25, y: 0.125, width: 0.5, height: 0.625 },
        subtitleZh: "奖项中文讲解",
        subtitleEn: "Award narration",
        audioZh: "https://cdn.example.com/award-088-zh.mp3",
        audioEn: "https://cdn.example.com/award-088-en.mp3",
        issuer: "上海市科学技术委员会",
        awardDateText: "2026",
        bilingualPublicFields: [],
        attachments: []
      }
    ]
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(config),
      createAudio: audioFactory.factory
    })
    await flush()

    root.querySelector("[data-language-toggle-button]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    const awardCard = root.querySelector('[data-product-card][data-item-type="AWARD"]')
    awardCard?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(awardCard).not.toBeNull()
    expect(awardCard?.getAttribute("data-product-layout")).toBe("canvas-rect")
    const awardCardStyle = awardCard?.getAttribute("style") ?? ""
    expect(awardCardStyle).toContain("left: calc(25% + (var(--kiosk-product-item-horizontal-gap, 8px) / 2))")
    expect(awardCardStyle).toContain("top: calc(12.5% + (var(--kiosk-product-item-vertical-gap, 8px) / 2))")
    expect(awardCardStyle).toContain("width: calc(50% - var(--kiosk-product-item-horizontal-gap, 8px))")
    expect(awardCardStyle).toContain("height: calc(62.5% - var(--kiosk-product-item-vertical-gap, 8px))")
    expect(root.querySelector('[data-product-detail-id="88"][data-item-type="AWARD"]')).not.toBeNull()
    expect(root.querySelector("[data-product-detail-title]")?.textContent).toContain("Annual Innovation Award")
    expect(root.textContent).toContain("Award code: AWARD-088")
    expect(root.textContent).toContain("Issuer")
    expect(root.textContent).toContain("上海市科学技术委员会")
    expect(root.textContent).toContain("Date / Term")
    expect(root.textContent).toContain("2026")
    expect(root.querySelector("[data-voice-copy]")?.textContent).toContain("Award narration")

    root.querySelector("[data-speech-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(audioFactory.controllers).toHaveLength(1)
    expect(audioFactory.controllers[0].src).toBe("https://cdn.example.com/award-088-en.mp3")
  })

  it("renders awards with release layout on the hall canvas gallery", async () => {
    const config = createMappedWebsiteConfig()
    config.showrooms[0].products = [
      {
        id: "101",
        code: "P-101",
        incompleteFlag: false,
        itemType: "PRODUCT",
        nameCn: "Guidewire System CN",
        nameEn: "Guidewire System",
        previewImageUrl: "https://cdn.example.com/product-101.png",
        layout: { x: 0, y: 0, width: 0.5, height: 1 },
        subtitleZh: "Chinese product narration",
        subtitleEn: "English product narration",
        audioZh: "https://cdn.example.com/product-101-zh.mp3",
        audioEn: "https://cdn.example.com/product-101-en.mp3",
        bilingualPublicFields: [
          {
            fieldCode: "pipeline_layout",
            labelZh: "BU",
            labelEn: "BU",
            valueZh: "心内介入BU",
            valueEn: "Cardiology BU"
          }
        ],
        attachments: []
      },
      {
        itemType: "AWARD",
        id: "88",
        code: "AWARD-088",
        incompleteFlag: false,
        nameCn: "年度创新奖",
        nameEn: "Annual Innovation Award",
        previewImageUrl: "https://cdn.example.com/award-088.png",
        layout: { x: 0.5, y: 0, width: 0.5, height: 1 },
        subtitleZh: "奖项中文讲解",
        subtitleEn: "Award narration",
        audioZh: "https://cdn.example.com/award-088-zh.mp3",
        audioEn: "https://cdn.example.com/award-088-en.mp3",
        issuer: "上海市科学技术委员会",
        awardDateText: "2026",
        bilingualPublicFields: [],
        attachments: []
      }
    ]

    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(config)
    })
    await flush()
    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    const awardsWall = root.querySelector("[data-awards-wall]")
    const awardCard = root.querySelector('[data-product-card][data-item-type="AWARD"]')
    const productCard = root.querySelector('[data-product-card][data-item-type="PRODUCT"]')
    const legacyAwardCard = root.querySelector('[data-award-card][data-item-type="AWARD"]')

    expect(awardsWall).toBeNull()
    expect(awardCard).not.toBeNull()
    expect(awardCard?.classList.contains("kiosk-card")).toBe(true)
    expect(awardCard?.getAttribute("data-product-layout")).toBe("canvas-rect")
    const awardCardStyle = awardCard?.getAttribute("style") ?? ""
    expect(awardCardStyle).toContain("left: calc(50% + (var(--kiosk-product-item-horizontal-gap, 8px) / 2))")
    expect(awardCardStyle).toContain("top: calc(0% + (var(--kiosk-product-item-vertical-gap, 8px) / 2))")
    expect(awardCardStyle).toContain("width: calc(50% - var(--kiosk-product-item-horizontal-gap, 8px))")
    expect(awardCardStyle).toContain("height: calc(100% - var(--kiosk-product-item-vertical-gap, 8px))")
    expect(productCard).not.toBeNull()
    expect(legacyAwardCard).toBeNull()
  })

  it("renders product attachments inside the product summary area below the title tags", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    const summaryContent = root.querySelector("[data-product-summary-content]")
    const attachmentsSection = root.querySelector("[data-product-attachments-section]")

    expect(summaryContent?.contains(attachmentsSection)).toBe(true)
    expect(root.querySelector("[data-product-detail-main] > [data-product-attachments-section]")).toBeNull()
    expect(root.querySelector("[data-product-attachments-section]")).not.toBeNull()
    expect(root.querySelector("[data-product-attachments-title]")?.textContent).toBe("附件资料")
    expect(root.querySelector('[data-product-attachment-group="image"]')?.textContent).toContain("guidewire-image.png")
    expect(root.querySelector('[data-product-attachment-group="video"]')?.textContent).toContain("guidewire-demo.mp4")
    expect(root.querySelector('[data-product-attachment-group="text"]')?.textContent).toContain("guidewire-brochure.pdf")
    expect(root.querySelectorAll("[data-product-attachment-index]")).toHaveLength(3)
    expect(root.querySelector('[data-product-attachment-index="1"]')?.textContent).toContain("5.0 MB")
  })

  it("does not render product attachments copy when the product has no attachments", async () => {
    const config = createMappedWebsiteConfig()
    config.showrooms[0].products[0].attachments = []
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(config)
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector("[data-product-attachments-section]")).toBeNull()
    expect(root.querySelector("[data-product-attachments-title]")).toBeNull()
    expect(root.querySelector("[data-product-attachments-empty]")).toBeNull()
    expect(root.textContent).not.toContain("当前产品未发布附件资料")
  })

  it("sends a structured Win7 native command when opening a product attachment in the shell host", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      hostUserAgent: "Mozilla/5.0 YingtaiShowroomClient.Win7.Native/1.0"
    })
    const consoleLog = vi.spyOn(root.ownerDocument.defaultView.console, "log").mockImplementation(() => {})
    const fetchSpy = vi.spyOn(root.ownerDocument.defaultView, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      arrayBuffer: vi.fn(async () => new ArrayBuffer(8))
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector('[data-product-attachment-index="2"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const commandLine = consoleLog.mock.calls.map(([value]) => value).find((value) => value.startsWith("win7_native_command "))
    const command = JSON.parse(commandLine.replace("win7_native_command ", ""))
    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(fetchSpy).toHaveBeenCalledWith(
      "https://cdn.example.com/showroom/assets/product-101-attachment-text/hash-text-101",
      { cache: "reload" }
    )
    expect(command).toMatchObject({
      command: "openReleaseAsset",
      assetId: "product-101-attachment-text",
      contentHash: "hash-text-101",
      assetUrl: "https://cdn.example.com/showroom/assets/product-101-attachment-text/hash-text-101",
      originalName: "guidewire-brochure.pdf",
      mimeType: "application/pdf",
      assetType: "text",
      bytes: 40960
    })
    expect(root.querySelector("[data-product-attachment-error]")).toBeNull()
    fetchSpy.mockRestore()
    consoleLog.mockRestore()
  })

  it("opens a Win7 attachment that only has fileId and an infra file URL", async () => {
    const config = createMappedWebsiteConfig()
    config.showrooms[0].products[0].attachments[2] = {
      assetType: "text",
      fileId: "9198354889902",
      originalName: "guidewire-brochure.pdf",
      mimeType: "application/pdf",
      bytes: 40960,
      displayOrder: 2,
      url: "/admin-api/infra/file/28/get/showroom/product-attachments/20260708/guidewire-brochure.pdf"
    }
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(config),
      hostUserAgent: "Mozilla/5.0 YingtaiShowroomClient.Win7.Native/1.0"
    })
    const consoleLog = vi.spyOn(root.ownerDocument.defaultView.console, "log").mockImplementation(() => {})
    const fetchSpy = vi.spyOn(root.ownerDocument.defaultView, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      arrayBuffer: vi.fn(async () => new ArrayBuffer(8))
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector('[data-product-attachment-index="2"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const commandLine = consoleLog.mock.calls.map(([value]) => value).find((value) => value.startsWith("win7_native_command "))
    const command = JSON.parse(commandLine.replace("win7_native_command ", ""))
    expect(fetchSpy).toHaveBeenCalledWith(
      "/admin-api/infra/file/28/get/showroom/product-attachments/20260708/guidewire-brochure.pdf",
      { cache: "reload" }
    )
    expect(command).toMatchObject({
      command: "openReleaseAsset",
      assetId: "28",
      contentHash: "admin-api-infra-file-28-showroom-product-attachments-20260708-guidewire-brochure.pdf",
      assetUrl: "/admin-api/infra/file/28/get/showroom/product-attachments/20260708/guidewire-brochure.pdf",
      originalName: "guidewire-brochure.pdf",
      mimeType: "application/pdf",
      assetType: "text",
      bytes: 40960
    })
    expect(root.querySelector("[data-product-attachment-error]")).toBeNull()
    fetchSpy.mockRestore()
    consoleLog.mockRestore()
  })

  it("normalizes a long Win7 infra file descriptor before sending the native open command", async () => {
    const config = createMappedWebsiteConfig()
    const longPath = [
      "showroom",
      "product-attachments",
      "20260717",
      "history-error-retry",
      "very-long-product-resource-folder-name-for-win7-native-descriptor",
      "another-long-segment-kept-by-the-admin-api-file-url",
      "guidewire-brochure-with-a-very-long-original-path-name.pdf"
    ].join("/")
    config.showrooms[0].products[0].attachments[2] = {
      assetType: "text",
      fileId: "9198354889902",
      originalName: "guidewire-brochure.pdf",
      mimeType: "application/pdf",
      bytes: 40960,
      displayOrder: 2,
      url: `/admin-api/infra/file/28/get/${longPath}`
    }
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(config),
      hostUserAgent: "Mozilla/5.0 YingtaiShowroomClient.Win7.Native/1.0"
    })
    const consoleLog = vi.spyOn(root.ownerDocument.defaultView.console, "log").mockImplementation(() => {})
    const fetchSpy = vi.spyOn(root.ownerDocument.defaultView, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      arrayBuffer: vi.fn(async () => new ArrayBuffer(8))
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector('[data-product-attachment-index="2"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const commandLine = consoleLog.mock.calls.map(([value]) => value).find((value) => value.startsWith("win7_native_command "))
    const command = JSON.parse(commandLine.replace("win7_native_command ", ""))

    expect(command.assetId).toBe("28")
    expect(command.contentHash).toMatch(/^[A-Za-z0-9._-]+$/)
    expect(command.contentHash.length).toBeLessThanOrEqual(160)
    expect(command.assetUrl).toBe(`/admin-api/infra/file/28/get/${longPath}`)
    expect(fetchSpy).toHaveBeenCalledWith(`/admin-api/infra/file/28/get/${longPath}`, { cache: "reload" })
    fetchSpy.mockRestore()
    consoleLog.mockRestore()
  })

  it("keeps the newest Win7 attachment click active while a previous download is still pending", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      hostUserAgent: "Mozilla/5.0 YingtaiShowroomClient.Win7.Native/1.0"
    })
    const consoleLog = vi.spyOn(root.ownerDocument.defaultView.console, "log").mockImplementation(() => {})
    let resolveFirstDownload
    const fetchSpy = vi.spyOn(root.ownerDocument.defaultView, "fetch").mockImplementation((url) => {
      if (String(url).includes("product-101-attachment-image")) {
        return Promise.resolve({
          ok: true,
          status: 200,
          arrayBuffer: vi.fn(
            () =>
              new Promise((resolve) => {
                resolveFirstDownload = () => resolve(new ArrayBuffer(8))
              })
          )
        })
      }

      return Promise.resolve({
        ok: true,
        status: 200,
        arrayBuffer: vi.fn(async () => new ArrayBuffer(8))
      })
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector('[data-product-attachment-index="0"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector('[data-product-attachment-index="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    let commands = consoleLog.mock.calls
      .map(([value]) => value)
      .filter((value) => String(value).startsWith("win7_native_command "))
      .map((value) => JSON.parse(String(value).replace("win7_native_command ", "")))

    expect(commands).toHaveLength(1)
    expect(commands[0]).toMatchObject({
      assetId: "product-101-attachment-video",
      contentHash: "hash-video-101"
    })

    resolveFirstDownload()
    await flush()
    await flush()

    commands = consoleLog.mock.calls
      .map(([value]) => value)
      .filter((value) => String(value).startsWith("win7_native_command "))
      .map((value) => JSON.parse(String(value).replace("win7_native_command ", "")))

    expect(commands).toHaveLength(1)
    expect(root.querySelector("[data-product-attachment-error]")).toBeNull()
    fetchSpy.mockRestore()
    consoleLog.mockRestore()
  })

  it("ignores a stale Win7 attachment open failure after the user clicks another resource", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      hostUserAgent: "Mozilla/5.0 YingtaiShowroomClient.Win7.Native/1.0"
    })
    const consoleLog = vi.spyOn(root.ownerDocument.defaultView.console, "log").mockImplementation(() => {})
    const fetchSpy = vi.spyOn(root.ownerDocument.defaultView, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      arrayBuffer: vi.fn(async () => new ArrayBuffer(8))
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector('[data-product-attachment-index="0"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()
    root.querySelector('[data-product-attachment-index="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const commands = consoleLog.mock.calls
      .map(([value]) => value)
      .filter((value) => String(value).startsWith("win7_native_command "))
      .map((value) => JSON.parse(String(value).replace("win7_native_command ", "")))

    expect(commands).toHaveLength(2)
    window.dispatchEvent(
      new CustomEvent("win7_native_open_result", {
        detail: {
          command: "openReleaseAsset",
          requestId: commands[0].requestId,
          success: false,
          message: "OPEN_RELEASE_ASSET_DESCRIPTOR_INVALID: assetId or contentHash is invalid."
        }
      })
    )
    await flush()

    expect(root.querySelector("[data-product-attachment-error]")).toBeNull()
    fetchSpy.mockRestore()
    consoleLog.mockRestore()
  })

  it("ignores a stale Win7 attachment open failure after the same resource is clicked again", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      hostUserAgent: "Mozilla/5.0 YingtaiShowroomClient.Win7.Native/1.0"
    })
    const consoleLog = vi.spyOn(root.ownerDocument.defaultView.console, "log").mockImplementation(() => {})
    const fetchSpy = vi.spyOn(root.ownerDocument.defaultView, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      arrayBuffer: vi.fn(async () => new ArrayBuffer(8))
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector('[data-product-attachment-index="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()
    root.querySelector('[data-product-attachment-index="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const commands = consoleLog.mock.calls
      .map(([value]) => value)
      .filter((value) => String(value).startsWith("win7_native_command "))
      .map((value) => JSON.parse(String(value).replace("win7_native_command ", "")))

    expect(commands).toHaveLength(2)
    window.dispatchEvent(
      new CustomEvent("win7_native_open_result", {
        detail: {
          command: "openReleaseAsset",
          requestId: commands[0].requestId,
          success: false,
          message: "OPEN_RELEASE_ASSET_DESCRIPTOR_INVALID: assetId or contentHash is invalid."
        }
      })
    )
    await flush()

    expect(root.querySelector("[data-product-attachment-error]")).toBeNull()
    fetchSpy.mockRestore()
    consoleLog.mockRestore()
  })

  it("downloads a Win7 attachment only once before opening the cached asset again", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      hostUserAgent: "Mozilla/5.0 YingtaiShowroomClient.Win7.Native/1.0"
    })
    const consoleLog = vi.spyOn(root.ownerDocument.defaultView.console, "log").mockImplementation(() => {})
    const fetchSpy = vi.spyOn(root.ownerDocument.defaultView, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      arrayBuffer: vi.fn(async () => new ArrayBuffer(8))
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector('[data-product-attachment-index="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector('[data-product-attachment-index="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(
      consoleLog.mock.calls.filter(([value]) => String(value).startsWith("win7_native_command "))
    ).toHaveLength(2)
    expect(root.querySelector("[data-product-attachment-error]")).toBeNull()
    fetchSpy.mockRestore()
    consoleLog.mockRestore()
  })

  it("shows Win7 attachment download progress while caching an uncached attachment", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      hostUserAgent: "Mozilla/5.0 YingtaiShowroomClient.Win7.Native/1.0"
    })
    const consoleLog = vi.spyOn(root.ownerDocument.defaultView.console, "log").mockImplementation(() => {})
    let resolveDownload
    const fetchSpy = vi.spyOn(root.ownerDocument.defaultView, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      arrayBuffer: vi.fn(
        () =>
          new Promise((resolve) => {
            resolveDownload = () => resolve(new ArrayBuffer(8))
          })
      )
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector('[data-product-attachment-index="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    const progress = root.querySelector("[data-product-attachment-progress]")

    expect(progress).not.toBeNull()
    expect(progress?.textContent).toContain("正在下载附件")

    resolveDownload()
    await flush()

    expect(consoleLog.mock.calls.some(([value]) => String(value).startsWith("win7_native_command "))).toBe(true)
    fetchSpy.mockRestore()
    consoleLog.mockRestore()
  })

  it("records a Win7 localPath and reuses it before downloading the attachment again", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      hostUserAgent: "Mozilla/5.0 YingtaiShowroomClient.Win7.Native/1.0"
    })
    const localPath =
      "C:\\Users\\BJB110\\AppData\\Local\\YingtaiShowroomClientWin7Native\\release-asset-open\\product-101-attachment-video-hash-video-101-guidewire-demo.mp4"
    const consoleLog = vi.spyOn(root.ownerDocument.defaultView.console, "log").mockImplementation(() => {})
    const fetchSpy = vi.spyOn(root.ownerDocument.defaultView, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      arrayBuffer: vi.fn(async () => new ArrayBuffer(8))
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector('[data-product-attachment-index="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const firstCommandLine = consoleLog.mock.calls
      .map(([value]) => value)
      .find((value) => String(value).startsWith("win7_native_command "))
    const firstCommand = JSON.parse(firstCommandLine.replace("win7_native_command ", ""))
    window.dispatchEvent(
      new CustomEvent("win7_native_open_result", {
        detail: {
          command: "openReleaseAsset",
          requestId: firstCommand.requestId,
          success: true,
          localPath
        }
      })
    )
    await flush()

    root.querySelector('[data-product-attachment-index="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const commandLines = consoleLog.mock.calls
      .map(([value]) => value)
      .filter((value) => String(value).startsWith("win7_native_command "))
    const secondCommand = JSON.parse(commandLines[1].replace("win7_native_command ", ""))

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    expect(secondCommand.localPath).toBe(localPath)
    fetchSpy.mockRestore()
    consoleLog.mockRestore()
  })

  it("retries a Win7 attachment download after the native shell reports a missing local asset", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      hostUserAgent: "Mozilla/5.0 YingtaiShowroomClient.Win7.Native/1.0"
    })
    const consoleLog = vi.spyOn(root.ownerDocument.defaultView.console, "log").mockImplementation(() => {})
    const fetchSpy = vi.spyOn(root.ownerDocument.defaultView, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      arrayBuffer: vi.fn(async () => new ArrayBuffer(8))
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector('[data-product-attachment-index="2"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const firstCommandLine = consoleLog.mock.calls
      .map(([value]) => value)
      .find((value) => String(value).startsWith("win7_native_command "))
    const firstCommand = JSON.parse(firstCommandLine.replace("win7_native_command ", ""))
    window.dispatchEvent(
      new CustomEvent("win7_native_open_result", {
        detail: {
          command: "openReleaseAsset",
          requestId: firstCommand.requestId,
          success: false,
          message: "LOCAL_RELEASE_ASSET_MISSING: local mirrored release asset is missing."
        }
      })
    )
    await flush()

    root.querySelector('[data-product-attachment-index="2"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    expect(fetchSpy).toHaveBeenCalledTimes(2)
    expect(
      consoleLog.mock.calls.filter(([value]) => String(value).startsWith("win7_native_command "))
    ).toHaveLength(2)
    fetchSpy.mockRestore()
    consoleLog.mockRestore()
  })

  it("coalesces concurrent Win7 clicks for the same uncached attachment into one download", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      hostUserAgent: "Mozilla/5.0 YingtaiShowroomClient.Win7.Native/1.0"
    })
    const consoleLog = vi.spyOn(root.ownerDocument.defaultView.console, "log").mockImplementation(() => {})
    let resolveFetch
    const fetchSpy = vi.spyOn(root.ownerDocument.defaultView, "fetch").mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFetch = () =>
            resolve({
              ok: true,
              status: 200,
              arrayBuffer: vi.fn(async () => new ArrayBuffer(8))
            })
        })
    )
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector('[data-product-attachment-index="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector('[data-product-attachment-index="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    expect(fetchSpy).toHaveBeenCalledTimes(1)

    resolveFetch()
    await flush()
    await flush()

    expect(
      consoleLog.mock.calls.filter(([value]) => String(value).startsWith("win7_native_command "))
    ).toHaveLength(2)
    expect(root.querySelector("[data-product-attachment-error]")).toBeNull()
    fetchSpy.mockRestore()
    consoleLog.mockRestore()
  })

  it("opens Android attachments through the provided host and ignores a stale failed open", async () => {
    let rejectFirst
    const opener = vi.fn().mockImplementationOnce(() => new Promise((resolve, reject) => { rejectFirst = reject })).mockResolvedValueOnce(undefined)
    const root = mountApp({ loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()), openAttachment: opener })
    await flush()
    root.querySelector('[data-shift-category="1"]')?.click()
    root.querySelector("[data-product-card]")?.click()
    await flush()
    root.querySelector('[data-product-attachment-index="0"]')?.click()
    await flush()
    root.querySelector('[data-product-attachment-index="2"]')?.click()
    await flush()
    rejectFirst(Error("OLD_OPEN_FAILED"))
    await flush()
    expect(opener).toHaveBeenCalledTimes(2)
    expect(opener.mock.calls[1][0].mimeType).toBe("application/pdf")
    expect(root.querySelector("[data-product-attachment-error]")).toBeNull()
  })

  it("shows an explicit error instead of opening or downloading attachments outside the Win7 shell", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      hostUserAgent: "Mozilla/5.0 Chrome/120"
    })
    const consoleLog = vi.spyOn(root.ownerDocument.defaultView.console, "log").mockImplementation(() => {})
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector('[data-product-attachment-index="0"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector("[data-product-attachment-error]")?.textContent).toContain("只能在 Win7 展厅客户端")
    expect(consoleLog.mock.calls.some(([value]) => String(value).startsWith("win7_native_command "))).toBe(false)
    consoleLog.mockRestore()
  })

  it("surfaces Win7 native attachment open failures returned by the shell", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      hostUserAgent: "Mozilla/5.0 YingtaiShowroomClient.Win7.Native/1.0"
    })
    const consoleLog = vi.spyOn(root.ownerDocument.defaultView.console, "log").mockImplementation(() => {})
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector('[data-product-attachment-index="0"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    window.dispatchEvent(
      new CustomEvent("win7_native_open_result", {
        detail: {
          command: "openReleaseAsset",
          success: false,
          message: "系统无默认关联程序。"
        }
      })
    )

    expect(root.querySelector("[data-product-attachment-error]")?.textContent).toContain("系统无默认关联程序")
    consoleLog.mockRestore()
  })

  it("places the product narration panel in the right-side detail column", async () => {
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
    const detailMain = root.querySelector("[data-product-detail-main]")
    const narrationPanel = root.querySelector("[data-product-detail-narration-panel]")
    const descriptionPanel = root.querySelector("[data-product-description-panel]")
    const followingPosition = root.ownerDocument.defaultView.Node.DOCUMENT_POSITION_FOLLOWING

    expect(root.querySelectorAll("[data-voice-panel]")).toHaveLength(1)
    expect(productDetail?.contains(voicePanel)).toBe(true)
    expect(detailMain?.contains(descriptionPanel)).toBe(true)
    expect(detailMain?.contains(voicePanel)).toBe(false)
    expect(narrationPanel?.contains(voicePanel)).toBe(true)
    expect(detailMain?.compareDocumentPosition(narrationPanel) & followingPosition).toBe(followingPosition)
    expect(voicePanel?.textContent).toContain("Chinese product narration")
  })

  it("places the product narration panel after the left-side product detail without idle prompt text", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const productDetail = root.querySelector("[data-product-detail-id]")
    const layout = root.querySelector("[data-product-detail-layout]")
    const detailMain = root.querySelector("[data-product-detail-main]")
    const narrationPanel = root.querySelector("[data-product-detail-narration-panel]")
    const voiceSlot = root.querySelector("[data-product-detail-voice-panel]")
    const hero = root.querySelector(".kiosk-detail__hero")
    const followingPosition = root.ownerDocument.defaultView.Node.DOCUMENT_POSITION_FOLLOWING

    expect(productDetail?.contains(voiceSlot)).toBe(true)
    expect(productDetail?.firstElementChild).toBe(layout)
    expect(productDetail?.querySelector(".kiosk-detail__header [data-back-to-gallery]")).toBeNull()
    expect(detailMain?.contains(hero)).toBe(true)
    expect(narrationPanel?.contains(voiceSlot)).toBe(true)
    expect(detailMain?.contains(voiceSlot)).toBe(false)
    expect(detailMain?.compareDocumentPosition(narrationPanel) & followingPosition).toBe(followingPosition)
    expect(root.querySelector("[data-product-detail-id] [data-speaking-state]")).toBeNull()
    expect(productDetail?.textContent).not.toContain("\u70b9\u51fb\u64ad\u653e\u8bed\u97f3\u8bb2\u89e3")
    expect(voiceSlot?.querySelector("[data-speech-toggle]")).not.toBeNull()
  })

  it("hides the title-strip next button on product detail while keeping back navigation", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const titleStrip = root.querySelector("[data-swipe-header]")
    const titleStripBack = titleStrip?.querySelector("[data-back-to-gallery]")
    const titleStripNext = titleStrip?.querySelector('[data-shift-category="1"]')
    const detailBodyBack = root.querySelector("[data-product-detail-id] > .kiosk-detail__header [data-back-to-gallery]")
    const previousHallButton = titleStrip?.querySelector('[data-shift-category="-1"]')

    expect(titleStripBack).not.toBeNull()
    expect(titleStripBack?.classList.contains("kiosk-title-strip__nav")).toBe(true)
    expect(titleStripBack?.classList.contains("kiosk-title-strip__nav--left")).toBe(true)
    expect(titleStripBack?.getAttribute("aria-label")).toBe("返回展厅")
    expect(titleStripNext).toBeNull()
    expect(detailBodyBack).toBeNull()
    expect(previousHallButton).toBeNull()
  })

  it("keeps the title-strip product back button out of swipe capture so browser clicks return to the active hall", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const titleStrip = root.querySelector("[data-swipe-header]")
    const titleStripBack = titleStrip?.querySelector("[data-back-to-gallery]")

    titleStripBack?.dispatchEvent(createPointerGestureEvent("pointerdown", { clientX: 44, clientY: 44 }))
    titleStrip?.dispatchEvent(createPointerGestureEvent("pointermove", { clientX: 112, clientY: 44 }))

    expect(root.querySelector("[data-swipe-header]")?.getAttribute("data-swipe-dragging")).toBe("false")
    expect(root.querySelector("[data-swipe-header]")?.getAttribute("data-swipe-axis")).toBe("idle")

    titleStripBack?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector("[data-product-detail-id]")).toBeNull()
    expect(root.querySelector("[data-product-card]")).not.toBeNull()
    expect(root.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("cardiology")
    expect(root.querySelector("[data-active-category-title]")?.textContent).toContain("Cardiology Hall CN")
  })

  it("places product details on the left and narration in the right-side panel", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const productDetail = root.querySelector("[data-product-detail-id]")
    const layout = root.querySelector("[data-product-detail-layout]")
    const detailMain = root.querySelector("[data-product-detail-main]")
    const narrationPanel = root.querySelector("[data-product-detail-narration-panel]")
    const voicePanel = root.querySelector("[data-voice-panel]")
    const descriptionPanel = root.querySelector("[data-product-description-panel]")
    const followingPosition = root.ownerDocument.defaultView.Node.DOCUMENT_POSITION_FOLLOWING

    expect(productDetail?.contains(layout)).toBe(true)
    expect(layout?.contains(detailMain)).toBe(true)
    expect(layout?.contains(narrationPanel)).toBe(true)
    expect(detailMain?.contains(voicePanel)).toBe(false)
    expect(detailMain?.querySelector("[data-speech-toggle]")).toBeNull()
    expect(detailMain?.textContent).not.toContain("Chinese product narration")
    expect(narrationPanel?.contains(voicePanel)).toBe(true)
    expect(narrationPanel?.querySelector("[data-speech-toggle]")).not.toBeNull()
    expect(narrationPanel?.textContent).toContain("Chinese product narration")
    expect(detailMain?.compareDocumentPosition(narrationPanel) & followingPosition).toBe(followingPosition)
    expect(detailMain?.contains(descriptionPanel)).toBe(true)
  })

  it("places the product narration play button at the top-left of the narration panel with green panel styling", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    await flush()

    const narrationPanel = root.querySelector("[data-product-detail-narration-panel]")
    const toggleSlot = narrationPanel?.querySelector("[data-voice-panel-toggle-slot]")
    const playbackButton = narrationPanel?.querySelector("[data-speech-toggle]")
    const voiceCopy = narrationPanel?.querySelector("[data-voice-copy]")
    const followingPosition = root.ownerDocument.defaultView.Node.DOCUMENT_POSITION_FOLLOWING

    expect(playbackButton).not.toBeNull()
    expect(toggleSlot?.contains(playbackButton)).toBe(true)
    expect(playbackButton?.compareDocumentPosition(voiceCopy) & followingPosition).toBe(followingPosition)
    expect(playbackButton?.classList.contains("kiosk-detail__speak")).toBe(true)
    expect(playbackButton?.getAttribute("aria-label")).toBe("\u64ad\u653e\u8bb2\u89e3")
    expect(playbackButton?.querySelector("[data-playback-icon]")?.getAttribute("data-icon-state")).toBe("play")
    expect(window.getComputedStyle(playbackButton).backgroundColor).toBe("rgb(31, 111, 74)")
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

  it("places the voice panel toggle inside the left side of the voice card", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    const voicePanel = root.querySelector("[data-voice-panel]")
    const toggleSlot = root.querySelector("[data-voice-panel-toggle-slot]")
    const controlsSlot = root.querySelector("[data-voice-panel-controls]")
    const voiceToggle = root.querySelector("[data-voice-panel-toggle]")
    const languageToggle = root.querySelector("[data-language-toggle-button]")
    const muteToggle = root.querySelector("[data-speech-mute-toggle]")
    const followingPosition = root.ownerDocument.defaultView.Node.DOCUMENT_POSITION_FOLLOWING

    expect(voicePanel?.contains(toggleSlot)).toBe(true)
    expect(voicePanel?.contains(controlsSlot)).toBe(true)
    expect(toggleSlot?.contains(voiceToggle)).toBe(true)
    expect(controlsSlot?.contains(languageToggle)).toBe(true)
    expect(controlsSlot?.contains(muteToggle)).toBe(true)
    expect(toggleSlot?.compareDocumentPosition(controlsSlot ?? null) & followingPosition).toBeTruthy()
    expect(voiceToggle?.getAttribute("aria-expanded")).toBe("false")
  })

  it("places the public voice panel play button in the header slot matching detail playback", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    const voicePanel = root.querySelector("[data-voice-panel]")
    const toggleSlot = root.querySelector("[data-voice-panel-toggle-slot]")
    const controlsSlot = root.querySelector("[data-voice-panel-controls]")
    const voiceCopy = root.querySelector("[data-voice-copy]")
    const playbackButton = root.querySelector("[data-speech-toggle]")
    const followingPosition = root.ownerDocument.defaultView.Node.DOCUMENT_POSITION_FOLLOWING

    expect(voicePanel?.contains(toggleSlot)).toBe(true)
    expect(playbackButton).not.toBeNull()
    expect(toggleSlot?.contains(playbackButton)).toBe(true)
    expect(toggleSlot?.classList.contains("kiosk-voice__toggle-slot--product-playback")).toBe(true)
    expect(Boolean(voiceCopy?.nextElementSibling?.matches("[data-speech-toggle]"))).toBe(false)
    expect(playbackButton?.compareDocumentPosition(controlsSlot ?? null) & followingPosition).toBeTruthy()
    expect(playbackButton?.classList.contains("kiosk-detail__speak")).toBe(true)
    expect(playbackButton?.getAttribute("aria-label")).toBe("\u64ad\u653e\u8bb2\u89e3")
    expect(playbackButton?.querySelector("[data-playback-icon]")?.getAttribute("data-icon-state")).toBe("play")
    expect(window.getComputedStyle(playbackButton).backgroundColor).toBe("rgb(31, 111, 74)")
  })

  it("plays the active showroom audio and continues with the matching language when switching language or showroom", async () => {
    const audioFactory = createAudioFactoryStub()
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig()),
      createAudio: audioFactory.factory
    })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()
    root.querySelector("[data-speech-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(audioFactory.controllers).toHaveLength(1)
    expect(audioFactory.controllers[0].src).toBe("https://cdn.example.com/hall-cardiology-zh.mp3")
    expect(audioFactory.controllers[0].play).toHaveBeenCalledTimes(1)

    root.querySelector("[data-language-toggle-button]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(audioFactory.controllers).toHaveLength(2)
    expect(audioFactory.controllers[1].src).toBe("https://cdn.example.com/hall-cardiology-en.mp3")
    expect(audioFactory.controllers[1].play).toHaveBeenCalledTimes(1)

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(audioFactory.controllers).toHaveLength(3)
    expect(audioFactory.controllers[2].src).toBe("https://cdn.example.com/hall-neuro-en.mp3")
    expect(audioFactory.controllers[2].play).toHaveBeenCalledTimes(1)
    expect(root.querySelector("[data-active-category-title]")?.textContent).toContain("Neurology Hall")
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

  it("renders the language toggle with the sliced language icon", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    const zhButton = root.querySelector("[data-language-toggle-button]")

    expect(zhButton).not.toBeNull()
    expect(zhButton?.querySelector(".kiosk-icon-button__icon--language")).toBeNull()
    expect(zhButton?.querySelector('[data-button-control-icon="kiosk-language-cn"]')).not.toBeNull()

    zhButton?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    const enButton = root.querySelector("[data-language-toggle-button]")

    expect(enButton?.querySelector(".kiosk-icon-button__icon--language")).toBeNull()
    expect(enButton?.querySelector('[data-button-control-icon="kiosk-language-eng"]')).not.toBeNull()
    expect(enButton?.getAttribute("data-language-current")).toBe("en")
  })

  it("renders kiosk voice controls with sliced transparent PNG icons", async () => {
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
      const icon = button.querySelector("[data-button-control-icon]")
      const iconStyle = window.getComputedStyle(icon)

      expect(style.width).toBe(style.height)
      expect(style.borderTopWidth).toBe("0px")
      expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)")
      expect(style.color).toBe("rgb(37, 88, 167)")
      expect(parseFloat(style.borderTopLeftRadius)).toBeGreaterThanOrEqual(parseFloat(style.width) / 2)
      expect(icon).not.toBeNull()
      expect(iconStyle.aspectRatio).toBe("1 / 1")
      expect(iconStyle.objectFit).toBe("contain")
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

  it("keeps the active product detail open when release runtime refreshes the active config", async () => {
    let runtimeCallbacks
    const runtime = {
      start: vi.fn(async (callbacks) => {
        runtimeCallbacks = callbacks
        callbacks.onActiveConfig({
          config: createMappedWebsiteConfig(),
          activeReleaseId: "20260523T101500Z-a1b2"
        })
      })
    }
    const root = mountApp({ releaseRuntime: runtime })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector("[data-product-detail-id]")?.getAttribute("data-product-detail-id")).toBe("101")

    runtimeCallbacks.onActiveConfig({
      config: createMappedWebsiteConfig(),
      activeReleaseId: "20260523T101500Z-a1b2"
    })
    await flush()

    expect(root.querySelector("[data-product-detail-id]")?.getAttribute("data-product-detail-id")).toBe("101")
    expect(root.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("cardiology")
    expect(root.querySelector("[data-product-card]")).toBeNull()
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

  it("renders company introduction as readable sections in the right-side panel while keeping one introduction card", async () => {
    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    root.querySelector("[data-language-toggle-button]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-home-company-entry-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    const introduction = root.querySelector("[data-company-detail-introduction]")
    const sections = Array.from(root.querySelectorAll("[data-company-detail-introduction-section]"))
    const cardsPanel = root.querySelector('[data-company-detail-cards-panel="right"]')
    const voiceToggleSlot = root.querySelector("[data-kiosk-voice-region] [data-voice-panel-toggle-slot]")
    const playbackButton = root.querySelector("[data-company-detail-playback-button]")
    const mediaCard = root.querySelector("[data-company-detail-media-card]")

    expect(root.querySelector("[data-company-detail-field]")).toBeNull()
    expect(root.querySelector(".kiosk-detail__description-title")?.textContent).toBe("Company Profile")
    expect(root.querySelector("[data-company-detail-play-dock]")).toBeNull()
    expect(cardsPanel).not.toBeNull()
    expect(playbackButton).not.toBeNull()
    expect(cardsPanel?.querySelector("[data-company-detail-playback-button]")).toBeNull()
    expect(voiceToggleSlot?.contains(playbackButton)).toBe(true)
    expect(introduction).not.toBeNull()
    expect(sections).toHaveLength(4)
    expect(sections.map((section) => section.querySelector("[data-company-detail-introduction-section-title]")?.textContent?.trim())).toEqual([
      "Development History",
      "Park Introduction",
      "Subsidiary Overview",
      "Listing Information"
    ])
    expect(sections[0]?.querySelector("[data-company-detail-introduction-section-body]")?.textContent).toBe("Yingtai growth history")
    expect(sections[1]?.querySelector("[data-company-detail-introduction-section-body]")?.textContent).toBe("Three industrial hubs")
    expect(introduction?.textContent).not.toContain("Incubation Platform")
    expect(root.textContent).not.toContain("Honors and Awards")
    expect(root.textContent).not.toContain("Core Manufacturing Capability")
    expect(root.querySelector("[data-company-detail-transcript]")).toBeNull()
    expect(mediaCard?.compareDocumentPosition(cardsPanel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(voiceToggleSlot?.classList.contains("kiosk-voice__toggle-slot--product-playback")).toBe(true)
  })

  it("preserves the company introduction scroll position when playback rerenders the company screen", async () => {
    const originalGetComputedStyle = window.getComputedStyle.bind(window)
    const getComputedStyleSpy = vi.spyOn(window, "getComputedStyle").mockImplementation((element) => {
      if (element instanceof Element && element.hasAttribute("data-company-detail-introduction-panel")) {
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

    const introductionPanel = root.querySelector("[data-company-detail-introduction-panel]")
    expect(introductionPanel).not.toBeNull()

    introductionPanel.scrollTop = 168
    expect(introductionPanel.scrollTop).toBe(168)

    root.querySelector("[data-speech-toggle]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector("[data-company-detail-introduction-panel]")?.scrollTop).toBe(168)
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

  it("restores the last opened hall across remounts by stable hall key", async () => {
    const firstConfig = createMappedWebsiteConfig()
    const reorderedConfig = {
      ...createMappedWebsiteConfig(),
      showrooms: [...createMappedWebsiteConfig().showrooms].reverse()
    }
    const loadWebsiteConfig = vi.fn().mockResolvedValueOnce(firstConfig).mockResolvedValueOnce(reorderedConfig)
    const root = mountApp({ loadWebsiteConfig })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))

    expect(root.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("neurology")

    const remountedRoot = mountApp({ loadWebsiteConfig })
    await flush()

    expect(remountedRoot.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("neurology")
    expect(remountedRoot.querySelector("[data-active-category-title]")?.textContent).toContain("Neurology Hall")
    expect(remountedRoot.querySelector("[data-product-card]")).not.toBeNull()
  })

  it("restores the owning hall instead of product detail after remounting from a product page", async () => {
    const loadWebsiteConfig = vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    const root = mountApp({ loadWebsiteConfig })
    await flush()

    root.querySelector('[data-shift-category="1"]')?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    root.querySelector("[data-product-card]")?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await flush()

    expect(root.querySelector("[data-product-detail-id]")).not.toBeNull()

    const remountedRoot = mountApp({ loadWebsiteConfig })
    await flush()

    expect(remountedRoot.querySelector("[data-product-detail-id]")).toBeNull()
    expect(remountedRoot.querySelector("[data-active-category-id]")?.getAttribute("data-active-category-id")).toBe("cardiology")
    expect(remountedRoot.querySelector("[data-product-card]")).not.toBeNull()
  })

  it("shows an explicit error when the remembered hall no longer exists", async () => {
    localStorage.setItem("medical-kiosk-last-opened-hall", "missing-hall")

    const root = mountApp({
      loadWebsiteConfig: vi.fn().mockResolvedValue(createMappedWebsiteConfig())
    })
    await flush()

    expect(root.querySelector('[data-load-state="error"]')).not.toBeNull()
    expect(root.textContent).toContain("KIOSK_LAST_OPENED_HALL_NOT_FOUND")
    expect(root.textContent).toContain("missing-hall")
  })
})
