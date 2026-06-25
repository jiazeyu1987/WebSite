// @vitest-environment jsdom

import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { chromium } from "playwright"
import { beforeEach, describe, expect, it, vi } from "vitest"
import {
  BUTTON_CONTROL_ICON_IDS,
  BUTTON_CONTROL_ICON_PATHS,
  createButtonControlIconMarkup,
  getButtonControlIconPath
} from "./button-control-icons.js"
import { createMedicalKioskApp } from "./medical-kiosk.js"
import { createRuntimePlaybackButtonMarkup } from "./runtime-playback-button.js"
import { mapShowroomWebsiteConfig } from "./showroom-api.js"
import { createShowroomConsumerApp } from "./showroom-app.js"

const kioskStylesheet = readFileSync("src/medical-kiosk.css", "utf-8")
const showroomStylesheet = readFileSync("src/showroom-app.css", "utf-8")
const iconStylesheet = readFileSync("src/button-control-icons.css", "utf-8")

const expectedIconIds = [
  "kiosk-language-cn",
  "kiosk-language-eng",
  "audio-muted",
  "audio-on",
  "narration-panel-expand",
  "narration-panel-collapse",
  "narration-play",
  "narration-pause",
  "detail-settings",
  "back-home",
  "back-showroom",
  "reload",
  "previous-showroom",
  "next-showroom",
  "home-hero-entry",
  "product-card",
  "showroom-segment-cn",
  "showroom-segment-en",
  "company-profile-cn",
  "company-profile-en",
  "retry-cn",
  "retry-en"
]

const createCompanyFields = () => [
  {
    fieldCode: "development_history",
    labelZh: "发展历程",
    labelEn: "Development History",
    valueZh: "发展历程内容",
    valueEn: "Development history"
  },
  {
    fieldCode: "park_introduction",
    labelZh: "园区介绍",
    labelEn: "Park Introduction",
    valueZh: "园区介绍内容",
    valueEn: "Park introduction"
  },
  {
    fieldCode: "incubation_platform",
    labelZh: "孵化平台",
    labelEn: "Incubation Platform",
    valueZh: "孵化平台内容",
    valueEn: "Incubation platform"
  },
  {
    fieldCode: "subsidiary_overview",
    labelZh: "子公司概览",
    labelEn: "Subsidiary Overview",
    valueZh: "子公司概览内容",
    valueEn: "Subsidiary overview"
  },
  {
    fieldCode: "stock_info",
    labelZh: "上市信息",
    labelEn: "Listing Information",
    valueZh: "上市信息内容",
    valueEn: "Listing information"
  },
  {
    fieldCode: "core_manufacturing_capability",
    labelZh: "核心制造能力",
    labelEn: "Core Manufacturing Capability",
    valueZh: "核心制造能力内容",
    valueEn: "Core manufacturing capability"
  },
  {
    fieldCode: "honors_awards",
    labelZh: "荣誉资质",
    labelEn: "Honors and Awards",
    valueZh: "荣誉资质内容",
    valueEn: "Honors and awards"
  }
]

const createKioskConfig = () => ({
  company: {
    id: "1",
    name: "盈泰医疗",
    nameEn: "Yingtai Medical",
    homeImage: "https://cdn.example.com/company-home.png",
    subtitleZh: "公司中文讲解",
    subtitleEn: "English company narration",
    audioZh: "https://cdn.example.com/company-zh.mp3",
    audioEn: "https://cdn.example.com/company-en.mp3",
    bilingualPublicFields: createCompanyFields()
  },
  showrooms: [
    {
      id: "10",
      code: "CARDIOLOGY",
      name: "心内展厅",
      nameEn: "Cardiology Hall",
      description: "展厅中文讲解",
      descriptionEn: "English hall narration",
      previewImageUrl: "https://cdn.example.com/hall.png",
      audioZh: "https://cdn.example.com/hall-zh.mp3",
      audioEn: "https://cdn.example.com/hall-en.mp3",
      products: [
        {
          itemType: "PRODUCT",
          id: "101",
          code: "P-101",
          nameCn: "导丝系统",
          nameEn: "Guidewire System",
          previewImageUrl: "https://cdn.example.com/product.png",
          layout: { x: 0, y: 0, width: 1, height: 1 },
          subtitleZh: "产品中文讲解",
          subtitleEn: "English product narration",
          audioZh: "https://cdn.example.com/product-zh.mp3",
          audioEn: "https://cdn.example.com/product-en.mp3",
          attachments: [],
          bilingualPublicFields: [
            {
              fieldCode: "target_market",
              labelZh: "目标市场",
              labelEn: "Target Market",
              valueZh: "心内",
              valueEn: "Cardiology"
            }
          ]
        }
      ]
    }
  ]
})

const createShowroomPayload = () => ({
  company: {
    companyId: 1,
    name: "盈泰医疗",
    nameEn: "Yingtai Medical",
    homeImageUrl: "https://cdn.example.com/company-home.png",
    subtitleZh: "公司中文讲解",
    subtitleEn: "English company narration",
    audioZhUrl: "https://cdn.example.com/company-zh.mp3",
    audioEnUrl: "https://cdn.example.com/company-en.mp3",
    bilingualPublicFields: createCompanyFields()
  },
  showrooms: []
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
    removeEventListener: vi.fn()
  }
}

const flush = async () => {
  await Promise.resolve()
  await Promise.resolve()
  await Promise.resolve()
}

const installStyles = (stylesheet) => {
  document.head.innerHTML = ""
  const style = document.createElement("style")
  style.textContent = `${iconStylesheet}\n${stylesheet}`
  document.head.append(style)
}

describe("button control icon assets", () => {
  it("exports every required icon path under the public single-icon directory", () => {
    expect(BUTTON_CONTROL_ICON_IDS).toEqual(expectedIconIds)
    expect(Object.keys(BUTTON_CONTROL_ICON_PATHS)).toEqual(expectedIconIds)
    expect(getButtonControlIconPath("retry-en")).toBe("/button-control-icons/retry-en.png")
  })

  it("generates transparent 128x128 PNG slices for every control icon", { timeout: 15000 }, async () => {
    const browser = await chromium.launch()
    const page = await browser.newPage()

    try {
      for (const iconId of expectedIconIds) {
        const filePath = resolve(`public/button-control-icons/${iconId}.png`)
        const buffer = readFileSync(filePath)
        const width = buffer.readUInt32BE(16)
        const height = buffer.readUInt32BE(20)
        expect(`${iconId}:${width}x${height}`).toBe(`${iconId}:128x128`)

        const result = await page.evaluate(async ({ dataUrl }) => {
          const image = new Image()
          image.src = dataUrl
          await image.decode()
          const canvas = document.createElement("canvas")
          canvas.width = image.naturalWidth
          canvas.height = image.naturalHeight
          const context = canvas.getContext("2d")
          context.drawImage(image, 0, 0)
          const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
          let bluePixels = 0
          for (let index = 0; index < pixels.length; index += 4) {
            const red = pixels[index]
            const green = pixels[index + 1]
            const blue = pixels[index + 2]
            const alpha = pixels[index + 3]
            if (alpha > 0 && blue > 120 && red < 80 && green > 50 && green < 130) {
              bluePixels += 1
            }
          }

          return {
            topLeftAlpha: pixels[3],
            bluePixels
          }
        }, { dataUrl: `data:image/png;base64,${buffer.toString("base64")}` })

        expect(`${iconId}:alpha:${result.topLeftAlpha}`).toBe(`${iconId}:alpha:0`)
        expect(result.bluePixels).toBeGreaterThan(300)
      }
    } finally {
      await browser.close()
    }
  })

  it("uses image markup that can only scale proportionally", () => {
    const markup = createButtonControlIconMarkup("back-home")

    expect(markup).toContain('data-button-control-icon="back-home"')
    expect(markup).toContain('src="/button-control-icons/back-home.png"')
    expect(iconStylesheet).toContain("aspect-ratio: 1 / 1")
    expect(iconStylesheet).toContain("object-fit: contain")
  })
})

describe("button control icon integration", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>'
    window.scrollTo = vi.fn()
    localStorage.clear()
  })

  it("renders kiosk controls with single transparent PNG icons while preserving labels", async () => {
    installStyles(kioskStylesheet)
    const root = document.getElementById("app")
    createMedicalKioskApp(root, {
      loadWebsiteConfig: vi.fn().mockResolvedValue(createKioskConfig()),
      createAudio: (src) => createAudioController(src)
    })
    await flush()

    expect(root.querySelector('[data-language-toggle-button] [data-button-control-icon="kiosk-language-cn"]')).not.toBeNull()
    expect(root.querySelector('[data-speech-mute-toggle] [data-button-control-icon="audio-on"]')).not.toBeNull()
    expect(root.querySelector('[data-voice-panel-toggle] [data-button-control-icon="narration-panel-expand"]')).not.toBeNull()
    expect(root.querySelector('[data-speech-toggle] [data-playback-icon][data-icon-state="play"]')).not.toBeNull()
    expect(root.querySelector("[data-speech-toggle] [data-button-control-icon]")).toBeNull()
    expect(root.querySelector('[data-shift-category="-1"] [data-button-control-icon="previous-showroom"]')).not.toBeNull()
    expect(root.querySelector('[data-shift-category="1"] [data-button-control-icon="next-showroom"]')).not.toBeNull()
    expect(root.querySelector('[data-home-company-entry-card] [data-button-control-icon="home-hero-entry"]')).not.toBeNull()

    root.querySelector('[data-shift-category="1"]').click()
    await flush()
    expect(root.querySelector('[data-product-card] [data-button-control-icon="product-card"]')).toBeNull()

    root.querySelector("[data-product-card]").click()
    await flush()
    expect(root.querySelector('[data-back-to-gallery] [data-button-control-icon="back-showroom"]')).not.toBeNull()

    root.querySelector("[data-back-to-gallery]").click()
    await flush()
    root.querySelector('[data-shift-category="-1"]').click()
    await flush()
    root.querySelector("[data-home-company-entry-card]").click()
    await flush()
    expect(root.querySelector('[data-company-back] [data-button-control-icon="back-home"]')).not.toBeNull()
    expect(root.querySelector('[data-company-detail-settings-toggle] [data-button-control-icon="detail-settings"]')).not.toBeNull()
  })

  it("keeps kiosk language, audio, and narration panel controls the same visible size", async () => {
    expect(kioskStylesheet).not.toMatch(/\.kiosk-icon-button\s*\{[^}]*width:\s*40px/)
    expect(kioskStylesheet).not.toMatch(/\.kiosk-icon-button\s*\{[^}]*height:\s*40px/)
    expect(kioskStylesheet).not.toMatch(/\.kiosk-icon-button__icon\s*\{[^}]*width:\s*24px/)
    expect(kioskStylesheet).not.toMatch(/\.kiosk-icon-button__icon\s*\{[^}]*height:\s*24px/)

    installStyles(kioskStylesheet)
    const root = document.getElementById("app")
    createMedicalKioskApp(root, {
      loadWebsiteConfig: vi.fn().mockResolvedValue(createKioskConfig()),
      createAudio: (src) => createAudioController(src)
    })
    await flush()

    const languageButton = root.querySelector("[data-language-toggle-button]")
    const audioButton = root.querySelector("[data-speech-mute-toggle]")
    const panelToggle = root.querySelector("[data-voice-panel-toggle]")
    const controls = [languageButton, audioButton, panelToggle]

    for (const control of controls) {
      const controlStyle = window.getComputedStyle(control)
      const icon = control.querySelector("[data-button-control-icon]")
      const iconStyle = window.getComputedStyle(icon)

      expect(controlStyle.width).toBe("54px")
      expect(controlStyle.height || controlStyle.minHeight).toBe("54px")
      expect(iconStyle.width).toBe("54px")
      expect(iconStyle.aspectRatio).toBe("1 / 1")
      expect(iconStyle.objectFit).toBe("contain")
    }
  })

  it("renders showroom controls with single transparent PNG icons while preserving behavior", async () => {
    installStyles(showroomStylesheet)
    const root = document.getElementById("app")
    createShowroomConsumerApp(root, {
      loadWebsiteConfig: vi.fn().mockResolvedValue(mapShowroomWebsiteConfig(createShowroomPayload())),
      createAudio: (src) => createAudioController(src)
    })
    await flush()

    expect(root.querySelector('[data-language-option="zh"] [data-button-control-icon="showroom-segment-cn"]')).not.toBeNull()
    expect(root.querySelector('[data-language-option="en"] [data-button-control-icon="showroom-segment-en"]')).not.toBeNull()
    expect(root.querySelector('[data-company-entry-card] [data-button-control-icon="company-profile-cn"]')).not.toBeNull()

    root.querySelector("[data-company-entry-card]").click()
    await flush()
    expect(root.querySelector('[data-company-back] [data-button-control-icon="back-home"]')).not.toBeNull()
    expect(root.querySelector('[data-company-play] [data-playback-icon][data-icon-state="play"]')).not.toBeNull()
    expect(root.querySelector("[data-company-play] [data-button-control-icon]")).toBeNull()
    expect(root.querySelector("[data-company-back]")?.textContent).toContain("返回首页")
  })

  it("renders localized retry icons for error states", async () => {
    installStyles(showroomStylesheet)
    const root = document.getElementById("app")
    createShowroomConsumerApp(root, {
      loadWebsiteConfig: vi.fn().mockRejectedValue(new Error("network down"))
    })
    await flush()

    expect(root.querySelector('[data-retry-load] [data-button-control-icon="retry-cn"]')).not.toBeNull()
    expect(root.querySelector("[data-retry-load]")?.textContent).toContain("重新加载")
  })

  it("keeps shared playback buttons as blue reference pills instead of sliced PNG controls", () => {
    const playMarkup = createRuntimePlaybackButtonMarkup({
      isPlaying: false,
      label: "播放讲解"
    })
    const pauseMarkup = createRuntimePlaybackButtonMarkup({
      isPlaying: true,
      label: "暂停讲解"
    })

    expect(playMarkup).toContain("runtime-playback-button")
    expect(playMarkup).toContain("<svg")
    expect(playMarkup).toContain('data-icon-state="play"')
    expect(playMarkup).not.toContain("data-button-control-icon")
    expect(pauseMarkup).toContain("<svg")
    expect(pauseMarkup).toContain('data-icon-state="pause"')
    expect(pauseMarkup).not.toContain("data-button-control-icon")
  })
})
