import { expect, test } from "@playwright/test"
import { registerReleaseRoutes } from "./release-routes.js"

const LONG_NARRATION_ZH = Array.from(
  { length: 36 },
  (_, index) => `第${index + 1}段公开讲解用于验证桌面双列页右栏内部滚动与底部留白。`
).join("")

const LONG_NARRATION_EN = Array.from(
  { length: 36 },
  (_, index) => `Section ${index + 1} of the public narration is intentionally long so the desktop sidebar must scroll internally.`
).join(" ")

const LONG_COMPANY_FIELD_ZH = Array.from(
  { length: 22 },
  (_, index) => `第${index + 1}段公司介绍用于验证绿框内卡片吸附切换。`
).join("")

const LONG_COMPANY_FIELD_EN = Array.from(
  { length: 22 },
  (_, index) => `Paragraph ${index + 1} of the company card verifies touch snap scrolling inside the fixed green frame.`
).join(" ")

const createProduct = (index) => ({
  productId: 100 + index,
  productCode: `P-${100 + index}`,
  incompleteFlag: false,
  nameCn: `Guidewire System CN ${index}`,
  nameEn: `Guidewire System ${index}`,
  previewImageUrl: `https://cdn.example.com/products/guidewire-${index}.png`,
  layoutX: ((index - 1) % 6) / 6,
  layoutY: (Math.floor((index - 1) / 6) % 6) / 6,
  layoutWidth: 1 / 6,
  layoutHeight: 1 / 6,
  subtitleZh: `Chinese product narration ${index}`,
  subtitleEn: `English product narration ${index}`,
  audioZhUrl: `https://cdn.example.com/products/guidewire-${index}-zh.mp3`,
  audioEnUrl: `https://cdn.example.com/products/guidewire-${index}-en.mp3`,
  attachments: [],
  bilingualPublicFields: [
    {
      fieldCode: "target_market",
      labelZh: "目标市场",
      labelEn: "Target Market",
      valueZh: `市场 ${index}`,
      valueEn: `Market ${index}`
    }
  ]
})

const createApiPayload = ({
  cardiologyProducts = 36,
  companySubtitleZh = "Company narration in Chinese",
  companySubtitleEn = "English company narration",
  companyBilingualPublicFields = null
} = {}) => ({
  company: {
    companyId: 1,
    name: "Yingtai Medical CN",
    nameEn: "Yingtai Medical",
    homeImageUrl: "https://cdn.example.com/company-home.png",
    subtitleZh: companySubtitleZh,
    subtitleEn: companySubtitleEn,
    audioZhUrl: "https://cdn.example.com/company-zh.mp3",
    audioEnUrl: "https://cdn.example.com/company-en.mp3",
    bilingualPublicFields:
      companyBilingualPublicFields ?? [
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
      hallId: 10,
      hallCode: "CARDIOLOGY",
      name: "Cardiology Hall CN",
      nameEn: "Cardiology Hall",
      description: "Chinese hall description",
      descriptionEn: "English hall description",
      previewImageUrl: "https://cdn.example.com/halls/cardiology.png",
      audioZhUrl: "https://cdn.example.com/hall-cardiology-zh.mp3",
      audioEnUrl: "https://cdn.example.com/hall-cardiology-en.mp3",
      products: Array.from({ length: cardiologyProducts }, (_, index) => createProduct(index + 1))
    },
    {
      hallId: 20,
      hallCode: "NEUROLOGY",
      name: "Neurology Hall CN",
      nameEn: "Neurology Hall",
      description: "Neurology hall description",
      descriptionEn: "Neurology hall description in English",
      previewImageUrl: "https://cdn.example.com/halls/neurology.png",
      audioZhUrl: "https://cdn.example.com/hall-neurology-zh.mp3",
      audioEnUrl: "https://cdn.example.com/hall-neurology-en.mp3",
      products: [createProduct(99)]
    }
  ]
})

const createProductDetailPayload = (productId = 101) => ({
  productCard: {
    id: productId,
    nameCn: `Guidewire System CN ${productId}`,
    nameEn: `Guidewire System ${productId}`,
    previewImageUrl: `https://cdn.example.com/product-${productId}.png`
  },
  publicProductFields: [
    { label: "Target market", value: "Cardiology" },
    { label: "Registration", value: "Cert-A" }
  ]
})

test("gallery arrows switch showrooms and the card region scrolls internally", async ({ page }) => {
  await registerReleaseRoutes(page, createApiPayload())

  await page.setViewportSize({ width: 1920, height: 911 })
  await page.goto("/")

  const swipeHeader = page.locator("[data-swipe-header]")
  const title = page.locator("[data-active-category-title]")
  const activeIcon = page.locator("[data-active-category-icon]")
  const gallery = page.locator("[data-gallery-scroll-region]")
  const firstCard = page.locator("[data-product-card]").first()
  const lastCard = page.locator("[data-product-card]").last()

  await expect(swipeHeader).toHaveAttribute("data-active-category-id", "home")
  await expect(title).toBeVisible()
  await expect(gallery).toBeVisible()
  await expect(activeIcon).toHaveCount(0)
  await expect(page.locator("[data-home-hero-image]")).toHaveCount(1)
  await expect(page.locator("[data-product-card]")).toHaveCount(0)
  await expect(page.locator("[data-mode-option]")).toHaveCount(0)
  await expect(page.locator(".kiosk-header [data-language-toggle-button]")).toHaveCount(0)
  await expect(page.locator(".kiosk-voice__header [data-language-toggle-button]")).toHaveCount(1)
  await expect(page.locator("[data-voice-panel-toggle]")).toBeHidden()
  await expect(page.locator("[data-voice-copy]")).toBeVisible()
  await expect(page.locator("[data-voice-preview]")).toBeHidden()

  await page.locator('[data-shift-category="1"]').click()
  await expect(swipeHeader).toHaveAttribute("data-active-category-id", "cardiology")
  await expect(title).toContainText("Cardiology Hall CN")
  await expect(activeIcon).toHaveCount(1)
  await expect(activeIcon).toHaveAttribute("src", /\/kiosk-hall-icons\/cardiology\.svg$/)

  const firstCardMetrics = await page.evaluate(() => {
    const cardNode = document.querySelector("[data-product-card]")
    const rect = cardNode?.getBoundingClientRect()

    return {
      width: rect?.width ?? 0,
      height: rect?.height ?? 0
    }
  })

  expect(Math.abs(firstCardMetrics.width - firstCardMetrics.height)).toBeGreaterThanOrEqual(40)

  const galleryMetrics = await page.evaluate(() => {
    const galleryNode = document.querySelector("[data-gallery-scroll-region]")

    return {
      clientHeight: galleryNode?.clientHeight ?? 0,
      scrollHeight: galleryNode?.scrollHeight ?? 0
    }
  })

  expect(galleryMetrics.scrollHeight).toBeGreaterThan(galleryMetrics.clientHeight)

  const internalScrollTop = await gallery.evaluate((node) => {
    node.scrollTop = node.scrollHeight
    return node.scrollTop
  })

  expect(internalScrollTop).toBeGreaterThan(0)

  const afterScrollBounds = await page.evaluate(() => {
    const galleryNode = document.querySelector("[data-gallery-scroll-region]")
    const cardNodes = document.querySelectorAll("[data-product-card]")
    const lastCardNode = cardNodes[cardNodes.length - 1]

    return {
      galleryBottom: galleryNode?.getBoundingClientRect().bottom ?? 0,
      lastCardBottom: lastCardNode?.getBoundingClientRect().bottom ?? 0
    }
  })

  expect(afterScrollBounds.lastCardBottom).toBeLessThanOrEqual(afterScrollBounds.galleryBottom)
  await expect.poll(() => page.evaluate(() => document.scrollingElement?.scrollTop ?? 0)).toBe(0)

  await gallery.evaluate((node) => {
    node.scrollTop = 0
  })

  await expect(firstCard).toBeVisible()
  await expect(lastCard).toBeVisible()

  await page.locator('[data-shift-category="-1"]').click()
  await expect(swipeHeader).toHaveAttribute("data-active-category-id", "home")
  await expect(activeIcon).toHaveCount(0)
  await expect(page.locator("[data-home-hero-image]")).toHaveCount(1)
  await expect(page.locator("[data-product-card]")).toHaveCount(0)
})

test("uses the active showroom narration panel when switching halls", async ({ page }) => {
  await registerReleaseRoutes(page, createApiPayload())

  await page.setViewportSize({ width: 1920, height: 911 })
  await page.goto("/")

  const voiceCopy = page.locator("[data-voice-copy]")

  await expect(voiceCopy).toContainText("Company narration in Chinese")

  await page.locator('[data-shift-category="1"]').click()
  await expect(page.locator("[data-swipe-header]")).toHaveAttribute("data-active-category-id", "cardiology")
  await expect(voiceCopy).toContainText("Chinese hall description")
  await expect(voiceCopy).not.toContainText("Chinese product narration 1")
  await expect(page.locator("[data-product-detail-id]")).toHaveCount(0)

  await page.locator('[data-shift-category="1"]').click()
  await expect(page.locator("[data-swipe-header]")).toHaveAttribute("data-active-category-id", "neurology")
  await expect(voiceCopy).toContainText("Neurology hall description")
  await expect(voiceCopy).not.toContainText("Chinese product narration 99")
  await expect(page.locator("[data-product-detail-id]")).toHaveCount(0)
})

test("plays active showroom audio and switches source across language and showroom changes", async ({ page }) => {
  await page.addInitScript(() => {
    window.__kioskAudioSources = []

    class MockAudio {
      constructor(src = "") {
        this.src = src
        this.currentTime = 0
        this.muted = false
        this.volume = 1
        window.__kioskAudioSources.push(src)
      }

      play() {
        return Promise.resolve()
      }

      pause() {}
    }

    Object.defineProperty(window, "Audio", {
      configurable: true,
      writable: true,
      value: MockAudio
    })
  })
  await registerReleaseRoutes(page, createApiPayload({ cardiologyProducts: 1 }))

  await page.setViewportSize({ width: 1920, height: 911 })
  await page.goto("/")
  await expect.poll(() => page.evaluate(() => window.__kioskAudioSources.length)).toBe(0)

  await page.locator('[data-shift-category="1"]').click()
  await page.locator("[data-speech-toggle]").click()
  await expect.poll(() => page.evaluate(() => window.__kioskAudioSources.at(-1))).toContain("hall-10-audio-zh")

  await page.locator("[data-language-toggle-button]").click()
  await expect.poll(() => page.evaluate(() => window.__kioskAudioSources.at(-1))).toContain("hall-10-audio-en")

  await page.locator('[data-shift-category="1"]').click()
  await expect(page.locator("[data-swipe-header]")).toHaveAttribute("data-active-category-id", "neurology")
  await expect.poll(() => page.evaluate(() => window.__kioskAudioSources.at(-1))).toContain("hall-20-audio-en")
})

test("does not leave an empty band beneath the header when a hall gallery is active", async ({ page }) => {
  await registerReleaseRoutes(page, createApiPayload())

  await page.setViewportSize({ width: 1920, height: 911 })
  await page.goto("/")

  await page.locator('[data-shift-category="1"]').click()
  await page.locator('[data-shift-category="1"]').click()
  await expect(page.locator("[data-swipe-header]")).toHaveAttribute("data-active-category-id", "neurology")

  const layout = await page.evaluate(() => {
    const header = document.querySelector("[data-kiosk-header-region]")
    const firstCard = document.querySelector("[data-product-card]")
    const voicePanel = document.querySelector("[data-voice-panel]")
    const headerBox = header?.getBoundingClientRect()
    const cardBox = firstCard?.getBoundingClientRect()
    const voiceBox = voicePanel?.getBoundingClientRect()

    return {
      gapHeaderToCard: headerBox && cardBox ? cardBox.top - headerBox.bottom : Number.POSITIVE_INFINITY,
      gapHeaderToVoice: headerBox && voiceBox ? voiceBox.top - headerBox.bottom : Number.POSITIVE_INFINITY
    }
  })

  expect(layout.gapHeaderToCard).toBeLessThanOrEqual(24)
  expect(layout.gapHeaderToVoice).toBeLessThanOrEqual(24)
})

test("mobile title strip hides swipe guidance and slot progress", async ({ page }) => {
  await registerReleaseRoutes(page, createApiPayload({ cardiologyProducts: 1 }))

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")

  const swipeHint = page.locator("[data-swipe-hint]")
  const swipeProgress = page.locator("[data-swipe-progress]")

  await expect(swipeHint).toHaveCount(0)
  await expect(swipeProgress).toHaveCount(0)

  await page.locator('[data-shift-category="1"]').click()

  await expect(page.locator("[data-swipe-header]")).toHaveAttribute("data-active-category-id", "cardiology")
  await expect(swipeHint).toHaveCount(0)
  await expect(swipeProgress).toHaveCount(0)
})

test("portrait non-home gallery keeps landscape card ratio and still opens detail", async ({ page }) => {
  await registerReleaseRoutes(page, createApiPayload())
  await page.addInitScript(() => {
    window.localStorage.clear()
  })

  for (const viewportCase of [
    { width: 390, height: 844, expectedColumns: 2 },
    { width: 768, height: 1024, expectedColumns: 3 }
  ]) {
    await page.setViewportSize({ width: viewportCase.width, height: viewportCase.height })
    await page.goto("/")
    await page.locator('[data-shift-category="1"]').click()

    const portraitGalleryMetrics = await page.evaluate(() => {
      const gridNode = document.querySelector(".kiosk-gallery__grid")
      const firstCardNode = document.querySelector("[data-product-card]")
      const firstImageNode = firstCardNode?.querySelector(".kiosk-card__image")
      const firstImageStyles = firstImageNode ? getComputedStyle(firstImageNode) : null
      const gridColumns = gridNode ? getComputedStyle(gridNode).gridTemplateColumns.split(" ").filter(Boolean).length : 0
      const gridStyles = gridNode ? getComputedStyle(gridNode) : null
      const cardRect = firstCardNode?.getBoundingClientRect()
      const firstColumnCardRects = Array.from(document.querySelectorAll("[data-product-card]"))
        .map((node) => node.getBoundingClientRect())
        .filter((rect) => cardRect && Math.abs(rect.left - cardRect.left) <= 1)
        .slice(0, 2)
      const imageRect = firstImageNode?.getBoundingClientRect()
      const width = cardRect?.width ?? 0
      const height = cardRect?.height ?? 0
      const contentWidth = firstCardNode?.clientWidth ?? 0
      const contentHeight = firstCardNode?.clientHeight ?? 0
      const expectedRowGap = Number.parseFloat(gridStyles?.rowGap ?? "0")
      const visibleRowGap =
        firstColumnCardRects.length >= 2 ? firstColumnCardRects[1].top - firstColumnCardRects[0].bottom : 0

      return {
        gridColumns,
        gridAutoRows: gridStyles?.gridAutoRows ?? "",
        width,
        height,
        contentWidth,
        contentHeight,
        expectedRowGap,
        visibleRowGap,
        ratio: height > 0 ? width / height : 0,
        imageWidth: imageRect?.width ?? 0,
        imageHeight: imageRect?.height ?? 0,
        imageScaleRatio: contentWidth > 0 ? (imageRect?.width ?? 0) / contentWidth : 0,
        imageObjectFit: firstImageStyles?.objectFit ?? "",
        imageTransform: firstImageStyles?.transform ?? "",
        imageTransformOrigin: firstImageStyles?.transformOrigin ?? ""
      }
    })

    expect(portraitGalleryMetrics.gridColumns).toBe(viewportCase.expectedColumns)
    expect(portraitGalleryMetrics.gridAutoRows).toBe("auto")
    expect(portraitGalleryMetrics.width).toBeGreaterThan(0)
    expect(portraitGalleryMetrics.height).toBeGreaterThan(0)
    expect(portraitGalleryMetrics.ratio).toBeCloseTo(16 / 9, 1)
    expect(Math.abs(portraitGalleryMetrics.visibleRowGap - portraitGalleryMetrics.expectedRowGap)).toBeLessThanOrEqual(1)
    expect(portraitGalleryMetrics.imageWidth).toBeGreaterThanOrEqual(portraitGalleryMetrics.contentWidth - 1)
    expect(portraitGalleryMetrics.imageHeight).toBeGreaterThanOrEqual(portraitGalleryMetrics.contentHeight - 1)
    expect(portraitGalleryMetrics.imageScaleRatio).toBeGreaterThanOrEqual(1.3)
    expect(portraitGalleryMetrics.imageObjectFit).toBe("cover")
    expect(portraitGalleryMetrics.imageTransform).not.toBe("none")
    expect(portraitGalleryMetrics.imageTransformOrigin).not.toBe("")
  }

  await page.locator("[data-product-card]").first().click()
  await expect(page.locator("[data-product-detail-id]")).toBeVisible()
})

test("mobile pointer swipe shows drag feedback, ignores vertical drags, and clears on cancel", async ({ page }) => {
  await registerReleaseRoutes(page, createApiPayload({ cardiologyProducts: 1 }))

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")

  const swipeHeader = page.locator("[data-swipe-header]")

  await swipeHeader.evaluate((node) => {
    const rect = node.getBoundingClientRect()
    node.dispatchEvent(new PointerEvent("pointerdown", {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType: "touch",
      clientX: rect.right - 20,
      clientY: rect.top + rect.height / 2
    }))
    node.dispatchEvent(new PointerEvent("pointermove", {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType: "touch",
      clientX: rect.right - 88,
      clientY: rect.top + rect.height / 2 + 4
    }))
  })

  await expect(swipeHeader).toHaveAttribute("data-swipe-dragging", "true")
  await expect(swipeHeader).toHaveAttribute("data-swipe-axis", "x")

  await swipeHeader.evaluate((node) => {
    const rect = node.getBoundingClientRect()
    node.dispatchEvent(new PointerEvent("pointercancel", {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType: "touch",
      clientX: rect.right - 88,
      clientY: rect.top + rect.height / 2 + 4
    }))
  })

  await expect(swipeHeader).toHaveAttribute("data-swipe-dragging", "false")
  await expect(swipeHeader).toHaveAttribute("data-swipe-axis", "idle")
  await expect(swipeHeader).toHaveAttribute("data-active-category-id", "home")

  await swipeHeader.evaluate((node) => {
    const rect = node.getBoundingClientRect()
    node.dispatchEvent(new PointerEvent("pointerdown", {
      bubbles: true,
      cancelable: true,
      pointerId: 2,
      pointerType: "touch",
      clientX: rect.left + rect.width / 2,
      clientY: rect.top + 12
    }))
    node.dispatchEvent(new PointerEvent("pointermove", {
      bubbles: true,
      cancelable: true,
      pointerId: 2,
      pointerType: "touch",
      clientX: rect.left + rect.width / 2 + 8,
      clientY: rect.bottom - 12
    }))
    node.dispatchEvent(new PointerEvent("pointerup", {
      bubbles: true,
      cancelable: true,
      pointerId: 2,
      pointerType: "touch",
      clientX: rect.left + rect.width / 2 + 8,
      clientY: rect.bottom - 12
    }))
  })

  await expect(swipeHeader).toHaveAttribute("data-active-category-id", "home")
  await expect(swipeHeader).toHaveAttribute("data-swipe-axis", "idle")
})

test("mobile portrait voice panel starts compact and can expand on demand", async ({ page }) => {
  await registerReleaseRoutes(page, createApiPayload({ cardiologyProducts: 1 }))

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")

  const voicePanel = page.locator("[data-voice-panel]")
  const voiceToggle = page.locator("[data-voice-panel-toggle]")
  const voiceToggleSlot = page.locator("[data-voice-panel-toggle-slot]")
  const voiceControls = page.locator("[data-voice-panel-controls]")
  const voicePreview = page.locator("[data-voice-preview]")
  const voiceCopy = page.locator("[data-voice-copy]")

  await expect(voicePanel).toHaveAttribute("data-voice-panel-expanded", "false")
  await expect(voiceToggle).toBeVisible()
  await expect(voiceToggleSlot).toBeVisible()
  await expect(voiceControls).toBeVisible()
  await expect(voiceToggle).toContainText("展开讲解")
  await expect(voicePreview).toBeVisible()
  await expect(voiceCopy).toBeHidden()

  const collapsedLayout = await page.evaluate(() => {
    const panel = document.querySelector("[data-voice-panel]")
    const slot = document.querySelector("[data-voice-panel-toggle-slot]")
    const toggle = document.querySelector("[data-voice-panel-toggle]")
    const controls = document.querySelector("[data-voice-panel-controls]")

    return {
      panelTop: panel?.getBoundingClientRect().top ?? 0,
      panelLeft: panel?.getBoundingClientRect().left ?? 0,
      panelRight: panel?.getBoundingClientRect().right ?? 0,
      panelBottom: panel?.getBoundingClientRect().bottom ?? 0,
      slotLeft: slot?.getBoundingClientRect().left ?? 0,
      toggleTop: toggle?.getBoundingClientRect().top ?? 0,
      toggleLeft: toggle?.getBoundingClientRect().left ?? 0,
      toggleRight: toggle?.getBoundingClientRect().right ?? 0,
      toggleBottom: toggle?.getBoundingClientRect().bottom ?? 0,
      toggleHeight: toggle?.getBoundingClientRect().height ?? 0,
      controlsLeft: controls?.getBoundingClientRect().left ?? 0,
      controlsRight: controls?.getBoundingClientRect().right ?? 0
    }
  })

  expect(collapsedLayout.toggleHeight).toBeGreaterThanOrEqual(44)
  expect(collapsedLayout.slotLeft).toBeGreaterThanOrEqual(collapsedLayout.panelLeft)
  expect(collapsedLayout.toggleTop).toBeGreaterThanOrEqual(collapsedLayout.panelTop)
  expect(collapsedLayout.toggleBottom).toBeLessThanOrEqual(collapsedLayout.panelBottom)
  expect(collapsedLayout.toggleLeft).toBeGreaterThanOrEqual(collapsedLayout.panelLeft)
  expect(collapsedLayout.toggleRight).toBeLessThan(collapsedLayout.controlsLeft)
  expect(collapsedLayout.controlsRight).toBeLessThanOrEqual(collapsedLayout.panelRight)

  await voiceToggle.click()

  await expect(voicePanel).toHaveAttribute("data-voice-panel-expanded", "true")
  await expect(voiceToggle).toContainText("收起讲解")
  await expect(voicePreview).toBeHidden()
  await expect(voiceCopy).toBeVisible()

  const expandedHeight = await voiceToggle.evaluate((node) => node.getBoundingClientRect().height)
  expect(expandedHeight).toBeGreaterThanOrEqual(44)
})

test("public voice panel keeps playback in the header slot", async ({ page }) => {
  await page.addInitScript(() => {
    class MockAudio {
      constructor(src = "") {
        this.src = src
        this.currentTime = 0
        this.muted = false
        this.volume = 1
      }

      play() {
        return Promise.resolve()
      }

      pause() {}
    }

    window.Audio = MockAudio
  })

  await registerReleaseRoutes(page, createApiPayload({ cardiologyProducts: 1 }))

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")

  const voicePanel = page.locator("[data-voice-panel]")
  const voiceToggle = page.locator("[data-voice-panel-toggle]")
  const playbackButton = page.locator("[data-voice-panel-toggle-slot] [data-speech-toggle]")

  await expect(playbackButton).toBeVisible()
  await expect(page.locator("[data-voice-panel-toggle-slot]")).toHaveClass(/kiosk-voice__toggle-slot--product-playback/)
  await expect(page.locator("[data-voice-copy] + [data-speech-toggle]")).toHaveCount(0)

  await voiceToggle.click()
  await expect(voicePanel).toHaveAttribute("data-voice-panel-expanded", "true")
  await expect(page.locator("[data-voice-copy]")).toBeVisible()

  const layout = await page.evaluate(() => {
    const panel = document.querySelector("[data-voice-panel]")
    const slot = document.querySelector("[data-voice-panel-toggle-slot]")
    const play = document.querySelector("[data-voice-panel-toggle-slot] [data-speech-toggle]")
    const toggle = document.querySelector("[data-voice-panel-toggle]")
    const controls = document.querySelector("[data-voice-panel-controls]")
    const copy = document.querySelector("[data-voice-copy]")
    const panelRect = panel?.getBoundingClientRect()
    const slotRect = slot?.getBoundingClientRect()
    const playRect = play?.getBoundingClientRect()
    const toggleRect = toggle?.getBoundingClientRect()
    const controlsRect = controls?.getBoundingClientRect()
    const copyRect = copy?.getBoundingClientRect()

    return {
      panelLeft: panelRect?.left ?? 0,
      playLeft: playRect?.left ?? 0,
      playRight: playRect?.right ?? 0,
      playTop: playRect?.top ?? 0,
      playWidth: playRect?.width ?? 0,
      playHeight: playRect?.height ?? 0,
      slotLeft: slotRect?.left ?? 0,
      toggleLeft: toggleRect?.left ?? 0,
      controlsLeft: controlsRect?.left ?? 0,
      copyTop: copyRect?.top ?? 0,
      playBackgroundColor: play ? getComputedStyle(play).backgroundColor : ""
    }
  })

  expect(layout.playLeft).toBeGreaterThanOrEqual(layout.panelLeft)
  expect(layout.playLeft).toBeGreaterThanOrEqual(layout.slotLeft)
  expect(layout.playRight).toBeLessThan(layout.toggleLeft)
  expect(layout.playRight).toBeLessThan(layout.controlsLeft)
  expect(layout.playTop).toBeLessThan(layout.copyTop)
  expect(layout.playWidth).toBeGreaterThanOrEqual(74)
  expect(layout.playWidth).toBeLessThanOrEqual(128)
  expect(layout.playHeight).toBeGreaterThanOrEqual(54)
  expect(layout.playBackgroundColor).toBe("rgb(31, 111, 74)")

  await playbackButton.click()
  await expect(playbackButton).toHaveAttribute("aria-label", "暂停讲解")
  await expect(playbackButton.locator("[data-playback-icon]")).toHaveAttribute("data-icon-state", "pause")
})

test("returning from product detail restores the desktop gallery internal scroll position", async ({ page }) => {
  await registerReleaseRoutes(page, createApiPayload())

  await page.setViewportSize({ width: 1920, height: 911 })
  await page.goto("/")

  await page.locator('[data-shift-category="1"]').click()

  const gallery = page.locator("[data-gallery-scroll-region]")
  const targetCard = page.locator("[data-product-card]").nth(20)
  const beforeScrollTop = await gallery.evaluate((node) => {
    node.scrollTop = 420
    return node.scrollTop
  })

  await targetCard.scrollIntoViewIfNeeded()
  await targetCard.click()
  await expect(page.locator("[data-product-detail-id]")).toBeVisible()

  await page.locator("[data-back-to-gallery]").click()

  await expect(page.locator("[data-product-card]").nth(20)).toBeVisible()
  await expect.poll(() => gallery.evaluate((node) => node.scrollTop)).toBe(beforeScrollTop)
  await expect.poll(() => page.evaluate(() => document.scrollingElement?.scrollTop ?? 0)).toBe(0)
})

test("returning from product detail restores the mobile document scroll position", async ({ page }) => {
  await registerReleaseRoutes(page, createApiPayload())

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")

  await page.locator('[data-shift-category="1"]').click()

  const targetCard = page.locator("[data-product-card]").nth(20)
  await targetCard.scrollIntoViewIfNeeded()
  const beforeScrollTop = await page.evaluate(() => {
    const scrollingElement = document.scrollingElement
    return scrollingElement?.scrollTop ?? 0
  })

  await targetCard.click()
  await expect(page.locator("[data-product-detail-id]")).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, 0))

  await page.locator("[data-back-to-gallery]").click()

  await expect(page.locator("[data-product-card]").nth(20)).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.scrollingElement?.scrollTop ?? 0)).toBe(beforeScrollTop)
})

test("clicking the home hero opens company detail loaded from IntRuoyi and returns back home", async ({ page }) => {
  await registerReleaseRoutes(page, createApiPayload({ cardiologyProducts: 1 }))

  await page.setViewportSize({ width: 1920, height: 911 })
  await page.goto("/")

  await expect(page.locator("[data-home-hero-image]")).toHaveCount(1)

  await page.locator("[data-home-company-entry-card]").click()
  await expect(page.locator("[data-company-detail-panel]")).toBeVisible()
  await expect(page.locator("[data-company-detail-media-card]")).toBeVisible()
  await expect(page.locator("[data-company-detail-field]")).toHaveCount(0)
  await expect(page.locator('[data-company-detail-cards-panel="right"] .kiosk-detail__description-title')).toContainText("公司介绍")
  await expect(page.locator("[data-company-detail-introduction-section]")).toHaveCount(5)
  await expect(page.locator('[data-company-detail-introduction-section-index="0"] [data-company-detail-introduction-section-title]')).toContainText("发展历程")
  await expect(page.locator('[data-company-detail-introduction-section-index="0"] [data-company-detail-introduction-section-body]')).toContainText("Yingtai growth timeline")
  await expect(page.locator('[data-company-detail-introduction-section-index="1"] [data-company-detail-introduction-section-title]')).toContainText("园区介绍")
  await expect(page.locator('[data-company-detail-introduction-section-index="1"] [data-company-detail-introduction-section-body]')).toContainText("Three industrial hubs")
  await expect(page.locator("[data-company-detail-title]")).toContainText("Yingtai Medical CN")
  await expect(page.locator("body")).toContainText("Yingtai growth timeline")
  await expect(page.locator("body")).not.toContainText("Honors and Awards")
  await expect(page.locator("body")).not.toContainText("Core Manufacturing Capability")

  await page.locator("[data-company-back]").click()
  await expect(page.locator("[data-home-hero-image]")).toHaveCount(1)
})

test("company detail settings sliders update font sizes and narration volume", async ({ page }) => {
  await page.addInitScript(() => {
    if (window.sessionStorage.getItem("kiosk-settings-test-storage-ready") !== "true") {
      window.localStorage.clear()
      window.sessionStorage.setItem("kiosk-settings-test-storage-ready", "true")
    }
    window.__kioskAudioInstances = []

    class MockAudio {
      constructor(src = "") {
        this.src = src
        this.currentTime = 0
        this.muted = false
        this.volume = 1
        window.__kioskAudioInstances.push(this)
      }

      play() {
        return Promise.resolve()
      }

      pause() {}
    }

    window.Audio = MockAudio
  })
  await registerReleaseRoutes(page, createApiPayload({ cardiologyProducts: 1 }))

  await page.setViewportSize({ width: 1920, height: 911 })
  await page.goto("/")
  await page.locator("[data-home-company-entry-card]").click()

  await expect(page.locator("[data-company-detail-settings-toggle]")).toBeVisible()
  await expect(page.locator("[data-company-detail-settings-toggle]")).toHaveAttribute("aria-expanded", "false")
  await page.locator("[data-company-detail-settings-toggle]").click()
  await expect(page.locator("[data-company-detail-settings-panel]")).toBeVisible()
  await expect(page.locator("[data-company-setting-slider]")).toHaveCount(9)
  for (const setting of [
    "titleFontSize",
    "cardTitleFontSize",
    "detailTextFontSize",
    "imageTextFontSize",
    "voiceTextFontSize"
  ]) {
    await expect(page.locator(`[data-company-setting="${setting}"]`)).toHaveAttribute("min", "1")
  }
  await expect(page.locator('[data-company-setting="productCardImageScale"]')).toHaveAttribute("min", "0.1")
  await expect(page.locator('[data-company-setting="productCardImageScale"]')).toHaveAttribute("max", "2")
  await expect(page.locator('[data-company-setting="productCardImageScale"]')).toHaveAttribute("step", "0.1")
  await expect(page.locator('[data-company-setting="productItemHorizontalGap"]')).toHaveAttribute("min", "0")
  await expect(page.locator('[data-company-setting="productItemHorizontalGap"]')).toHaveAttribute("max", "48")
  await expect(page.locator('[data-company-setting="productItemVerticalGap"]')).toHaveAttribute("min", "0")
  await expect(page.locator('[data-company-setting="productItemVerticalGap"]')).toHaveAttribute("max", "48")
  await expect(page.locator('[data-company-setting="cardLabelTextColor"]')).toHaveAttribute("type", "color")

  for (const [setting, value] of [
    ["titleFontSize", "34"],
    ["cardTitleFontSize", "19"],
    ["detailTextFontSize", "23"],
    ["imageTextFontSize", "38"],
    ["voiceTextFontSize", "21"],
    ["productItemHorizontalGap", "24"],
    ["productItemVerticalGap", "18"],
    ["audioVolume", "45"]
  ]) {
    await page.locator(`[data-company-setting="${setting}"]`).evaluate(
      (node, nextValue) => {
        node.value = nextValue
        node.dispatchEvent(new Event("input", { bubbles: true }))
      },
      value
    )
  }
  await page.locator('[data-company-setting="cardLabelTextColor"]').evaluate((node) => {
    node.value = "#ff3344"
    node.dispatchEvent(new Event("input", { bubbles: true }))
  })

  const sizes = await page.evaluate(() => ({
    title: window.getComputedStyle(document.querySelector("[data-company-detail-title]")).fontSize,
    cardTitle: window.getComputedStyle(document.querySelector('[data-company-detail-cards-panel="right"] .kiosk-detail__description-title')).fontSize,
    detailText: window.getComputedStyle(document.querySelector("[data-company-detail-introduction]")).fontSize,
    imageText: window.getComputedStyle(document.querySelector("[data-active-category-title]")).fontSize,
    voiceText: window.getComputedStyle(document.querySelector("[data-voice-copy]")).fontSize
  }))

  expect(sizes).toEqual({
    title: "34px",
    cardTitle: "19px",
    detailText: "23px",
    imageText: "38px",
    voiceText: "21px"
  })

  await page.locator("[data-company-detail-playback-button]").click()

  const currentVolume = await page.evaluate(() => window.__kioskAudioInstances.at(-1)?.volume)

  expect(currentVolume).toBeCloseTo(0.45)

  await page.locator("[data-company-back]").click()
  await page.locator('[data-shift-category="1"]').click()

  const cardLabelColor = await page
    .locator("[data-product-card-label]")
    .first()
    .evaluate((node) => window.getComputedStyle(node).color)
  const productCardLayout = await page
    .locator("[data-product-card]")
    .first()
    .evaluate((node) => {
      const appRoot = document.querySelector(".kiosk-app")
      return {
        clipPath: window.getComputedStyle(node).clipPath,
        style: node.getAttribute("style") ?? "",
        horizontalGap: appRoot?.style.getPropertyValue("--kiosk-product-item-horizontal-gap") ?? "",
        verticalGap: appRoot?.style.getPropertyValue("--kiosk-product-item-vertical-gap") ?? ""
      }
    })

  expect(cardLabelColor).toBe("rgb(255, 51, 68)")
  expect(productCardLayout.clipPath).toBe("none")
  expect(productCardLayout.horizontalGap).toBe("24px")
  expect(productCardLayout.verticalGap).toBe("18px")
  expect(productCardLayout.style).toContain("var(--kiosk-product-item-horizontal-gap, 8px)")
  expect(productCardLayout.style).toContain("var(--kiosk-product-item-vertical-gap, 8px)")

  await page.evaluate(() => window.localStorage.removeItem("medical-kiosk-last-opened-hall"))
  await page.reload()
  await page.locator("[data-home-company-entry-card]").click()
  await page.locator("[data-company-detail-settings-toggle]").click()

  await expect(page.locator('[data-company-setting="titleFontSize"]')).toHaveValue("34")
  await expect(page.locator('[data-company-setting="cardTitleFontSize"]')).toHaveValue("19")
  await expect(page.locator('[data-company-setting="detailTextFontSize"]')).toHaveValue("23")
  await expect(page.locator('[data-company-setting="imageTextFontSize"]')).toHaveValue("38")
  await expect(page.locator('[data-company-setting="voiceTextFontSize"]')).toHaveValue("21")
  await expect(page.locator('[data-company-setting="productItemHorizontalGap"]')).toHaveValue("24")
  await expect(page.locator('[data-company-setting="productItemVerticalGap"]')).toHaveValue("18")
  await expect(page.locator('[data-company-setting="cardLabelTextColor"]')).toHaveValue("#ff3344")
  await expect(page.locator('[data-company-setting="audioVolume"]')).toHaveValue("45")
})

test("company detail product gaps stay local when runtime settings backend is unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    if (window.sessionStorage.getItem("kiosk-gap-fallback-storage-ready") !== "true") {
      window.localStorage.clear()
      window.sessionStorage.setItem("kiosk-gap-fallback-storage-ready", "true")
    }
  })
  await registerReleaseRoutes(page, createApiPayload({ cardiologyProducts: 1 }), {
    failRuntimeClientSettings: true
  })

  await page.setViewportSize({ width: 1920, height: 911 })
  await page.goto("/")
  await expect(page.locator("[data-home-company-entry-card]")).toBeVisible()
  await expect(page.locator("body")).not.toContainText("展厅数据加载失败")

  await page.locator("[data-home-company-entry-card]").click()
  await page.locator("[data-company-detail-settings-toggle]").click()
  await page.locator('[data-company-setting="productItemHorizontalGap"]').evaluate((node) => {
    node.value = "32"
    node.dispatchEvent(new Event("input", { bubbles: true }))
  })
  await page.locator('[data-company-setting="productItemVerticalGap"]').evaluate((node) => {
    node.value = "20"
    node.dispatchEvent(new Event("input", { bubbles: true }))
  })
  await expect(page.locator("body")).not.toContainText("SHOWROOM_RUNTIME_CLIENT_SETTINGS")

  await page.locator("[data-company-back]").click()
  await page.locator('[data-shift-category="1"]').click()
  const cardLayout = await page
    .locator("[data-product-card]")
    .first()
    .evaluate((node) => {
      const style = window.getComputedStyle(node)
      return {
        clipPath: style.clipPath,
        left: style.left,
        top: style.top
      }
    })

  expect(cardLayout.clipPath).toBe("none")
  expect(cardLayout.left).toContain("16")
  expect(cardLayout.top).toContain("10")

  await page.evaluate(() => window.localStorage.removeItem("medical-kiosk-last-opened-hall"))
  await page.reload()
  await page.locator("[data-home-company-entry-card]").click()
  await page.locator("[data-company-detail-settings-toggle]").click()
  await expect(page.locator('[data-company-setting="productItemHorizontalGap"]')).toHaveValue("32")
  await expect(page.locator('[data-company-setting="productItemVerticalGap"]')).toHaveValue("20")
})

test("desktop dual-column bottom gap keeps the home hero and voice panel above the viewport bottom while the narration scrolls internally", async ({ page }) => {
  await registerReleaseRoutes(
    page,
    createApiPayload({
      cardiologyProducts: 1,
      companySubtitleZh: LONG_NARRATION_ZH,
      companySubtitleEn: LONG_NARRATION_EN
    })
  )

  await page.setViewportSize({ width: 1920, height: 911 })
  await page.goto("/")
  await expect(page.locator("[data-home-company-entry-card]")).toBeVisible()

  const layout = await page.evaluate(() => {
    const hero = document.querySelector("[data-home-company-entry-card]")
    const voicePanel = document.querySelector("[data-voice-panel]")
    const voiceCopy = document.querySelector("[data-voice-copy]")

    return {
      viewportHeight: window.innerHeight,
      heroBottom: hero?.getBoundingClientRect().bottom ?? 0,
      voiceBottom: voicePanel?.getBoundingClientRect().bottom ?? 0,
      voiceClientHeight: voiceCopy?.clientHeight ?? 0,
      voiceScrollHeight: voiceCopy?.scrollHeight ?? 0
    }
  })

  expect(layout.viewportHeight - layout.heroBottom).toBeGreaterThanOrEqual(38)
  expect(layout.viewportHeight - layout.voiceBottom).toBeGreaterThanOrEqual(38)
  expect(layout.voiceScrollHeight).toBeGreaterThan(layout.voiceClientHeight)

  const internalScrollTop = await page.locator("[data-voice-copy]").evaluate((node) => {
    node.scrollTop = node.scrollHeight
    return node.scrollTop
  })

  expect(internalScrollTop).toBeGreaterThan(0)
  await expect.poll(() => page.evaluate(() => document.scrollingElement?.scrollTop ?? 0)).toBe(0)
})

test("company detail settings controls product card image scale", async ({ page }) => {
  await page.addInitScript(() => {
    if (window.sessionStorage.getItem("kiosk-scale-test-storage-ready") !== "true") {
      window.localStorage.clear()
      window.sessionStorage.setItem("kiosk-scale-test-storage-ready", "true")
    }
  })
  await registerReleaseRoutes(page, createApiPayload({ cardiologyProducts: 1 }))

  await page.setViewportSize({ width: 1920, height: 911 })
  await page.goto("/")
  await page.locator("[data-home-company-entry-card]").click()
  await page.locator("[data-company-detail-settings-toggle]").click()

  await page.locator('[data-company-setting="productCardImageScale"]').evaluate((node) => {
    node.value = "0.7"
    node.dispatchEvent(new Event("input", { bubbles: true }))
  })

  await page.locator("[data-company-back]").click()
  await page.locator('[data-shift-category="1"]').click()

  const imageStyle = await page.locator(".kiosk-card__image").first().evaluate((node) => {
    const style = window.getComputedStyle(node)
    return {
      transform: style.transform
    }
  })

  expect(imageStyle.transform).toBe("matrix(0.7, 0, 0, 0.7, 0, 0)")

  await page.evaluate(() => window.localStorage.removeItem("medical-kiosk-last-opened-hall"))
  await page.reload()
  await page.locator("[data-home-company-entry-card]").click()
  await page.locator("[data-company-detail-settings-toggle]").click()
  await expect(page.locator('[data-company-setting="productCardImageScale"]')).toHaveValue("0.7")
})

test("company detail dual-column bottom gap keeps the screen panel and voice panel above the viewport bottom", async ({ page }) => {
  await registerReleaseRoutes(
    page,
    createApiPayload({
      cardiologyProducts: 1,
      companySubtitleZh: LONG_NARRATION_ZH,
      companySubtitleEn: LONG_NARRATION_EN
    })
  )

  await page.setViewportSize({ width: 1920, height: 911 })
  await page.goto("/")
  await page.locator("[data-home-company-entry-card]").click()

  const layout = await page.evaluate(() => {
    const screenPanel = document.querySelector("[data-company-detail-panel]")
    const voicePanel = document.querySelector("[data-voice-panel]")
    const imageWrap = document.querySelector(".kiosk-company-detail__image-wrap")
    const image = document.querySelector(".kiosk-company-detail__image")

    return {
      viewportHeight: window.innerHeight,
      screenBottom: screenPanel?.getBoundingClientRect().bottom ?? 0,
      voiceBottom: voicePanel?.getBoundingClientRect().bottom ?? 0,
      wrapWidth: imageWrap?.getBoundingClientRect().width ?? 0,
      wrapHeight: imageWrap?.getBoundingClientRect().height ?? 0,
      imageWidth: image?.getBoundingClientRect().width ?? 0,
      imageHeight: image?.getBoundingClientRect().height ?? 0
    }
  })

  expect(layout.viewportHeight - layout.screenBottom).toBeGreaterThanOrEqual(38)
  expect(layout.viewportHeight - layout.voiceBottom).toBeGreaterThanOrEqual(38)
  expect(layout.imageWidth / layout.wrapWidth).toBeGreaterThan(0.95)
  expect(layout.imageHeight).toBeGreaterThanOrEqual(layout.wrapHeight - 8)
})

test("company detail keeps the voice-panel playback button and the company introduction scrolling inside the fixed panel", async ({ page }) => {
  await page.addInitScript(() => {
    class MockAudio {
      constructor(src = "") {
        this.src = src
        this.currentTime = 0
        this.muted = false
        this.volume = 1
      }

      play() {
        return Promise.resolve()
      }

      pause() {}
    }

    window.Audio = MockAudio
  })

  await registerReleaseRoutes(
    page,
    createApiPayload({
      cardiologyProducts: 1,
      companyBilingualPublicFields: [
        {
          fieldCode: "development_history",
          labelZh: "发展历程",
          labelEn: "Development History",
          valueZh: LONG_COMPANY_FIELD_ZH,
          valueEn: LONG_COMPANY_FIELD_EN
        },
        {
          fieldCode: "park_introduction",
          labelZh: "园区介绍",
          labelEn: "Park Introduction",
          valueZh: LONG_COMPANY_FIELD_ZH,
          valueEn: LONG_COMPANY_FIELD_EN
        },
        {
          fieldCode: "incubation_platform",
          labelZh: "孵化平台",
          labelEn: "Incubation Platform",
          valueZh: LONG_COMPANY_FIELD_ZH,
          valueEn: LONG_COMPANY_FIELD_EN
        },
        {
          fieldCode: "subsidiary_overview",
          labelZh: "子公司概览",
          labelEn: "Subsidiary Overview",
          valueZh: LONG_COMPANY_FIELD_ZH,
          valueEn: LONG_COMPANY_FIELD_EN
        },
        {
          fieldCode: "stock_info",
          labelZh: "上市信息",
          labelEn: "Listing Information",
          valueZh: LONG_COMPANY_FIELD_ZH,
          valueEn: LONG_COMPANY_FIELD_EN
        }
      ]
    })
  )

  await page.setViewportSize({ width: 1920, height: 911 })
  await page.goto("/")
  await page.locator("[data-language-toggle-button]").click()
  await page.locator("[data-home-company-entry-card]").click()

  await expect(page.locator("[data-company-detail-panel]")).toBeVisible()
  await expect(page.locator("[data-company-detail-introduction-panel]")).toBeVisible()

  const layout = await page.evaluate(() => {
    const screenPanel = document.querySelector("[data-company-detail-panel]")
    const playDock = document.querySelector("[data-company-detail-play-dock]")
    const playButton = document.querySelector("[data-company-detail-playback-button]")
    const rightPanel = document.querySelector('[data-company-detail-cards-panel="right"]')
    const voiceToggleSlot = document.querySelector("[data-kiosk-voice-region] [data-voice-panel-toggle-slot]")
    const voicePanel = document.querySelector("[data-kiosk-voice-region] [data-voice-panel]")
    const voiceControls = document.querySelector("[data-kiosk-voice-region] [data-voice-panel-controls]")
    const voiceCopy = document.querySelector("[data-kiosk-voice-region] [data-voice-copy]")
    const introPanel = document.querySelector("[data-company-detail-introduction-panel]")
    const introBody = document.querySelector("[data-company-detail-introduction-section-body]")
    const screenStyle = screenPanel ? window.getComputedStyle(screenPanel) : null
    const introPanelStyle = introPanel ? window.getComputedStyle(introPanel) : null
    const introBodyStyle = introBody ? window.getComputedStyle(introBody) : null
    const playButtonRect = playButton?.getBoundingClientRect()
    const voiceToggleSlotRect = voiceToggleSlot?.getBoundingClientRect()
    const voicePanelRect = voicePanel?.getBoundingClientRect()
    const voiceControlsRect = voiceControls?.getBoundingClientRect()
    const voiceCopyRect = voiceCopy?.getBoundingClientRect()

    return {
      playDockExists: Boolean(playDock),
      rightPanelContainsPlay: Boolean(rightPanel && playButton && rightPanel.contains(playButton)),
      voiceToggleSlotContainsPlay: Boolean(voiceToggleSlot && playButton && voiceToggleSlot.contains(playButton)),
      voiceToggleSlotHasPanelClass: Boolean(voiceToggleSlot?.classList.contains("kiosk-voice__toggle-slot--product-playback")),
      playButtonWidth: playButtonRect?.width ?? 0,
      playButtonHeight: playButtonRect?.height ?? 0,
      playButtonLeft: playButtonRect?.left ?? 0,
      playButtonRight: playButtonRect?.right ?? 0,
      playButtonTop: playButtonRect?.top ?? 0,
      voiceToggleSlotLeft: voiceToggleSlotRect?.left ?? 0,
      voicePanelLeft: voicePanelRect?.left ?? 0,
      voiceControlsLeft: voiceControlsRect?.left ?? 0,
      voiceCopyTop: voiceCopyRect?.top ?? 0,
      screenOverflowY: screenStyle?.overflowY ?? "",
      introOverflowY: introPanelStyle?.overflowY ?? "",
      introTouchAction: introPanelStyle?.touchAction ?? "",
      introOverscrollBehaviorY: introPanelStyle?.overscrollBehaviorY ?? "",
      introLineHeight: introBodyStyle?.lineHeight ?? "",
      introClientHeight: introPanel?.clientHeight ?? 0,
      introScrollHeight: introPanel?.scrollHeight ?? 0,
      backgroundColor: playButton ? getComputedStyle(playButton).backgroundColor : ""
    }
  })

  expect(layout.playDockExists).toBe(false)
  expect(layout.rightPanelContainsPlay).toBe(false)
  expect(layout.voiceToggleSlotContainsPlay).toBe(true)
  expect(layout.voiceToggleSlotHasPanelClass).toBe(true)
  expect(layout.playButtonLeft).toBeGreaterThanOrEqual(layout.voiceToggleSlotLeft)
  expect(layout.playButtonLeft).toBeGreaterThanOrEqual(layout.voicePanelLeft)
  expect(layout.playButtonRight).toBeLessThan(layout.voiceControlsLeft)
  expect(layout.playButtonTop).toBeLessThan(layout.voiceCopyTop)
  expect(layout.playButtonWidth).toBeGreaterThanOrEqual(74)
  expect(layout.playButtonWidth).toBeLessThanOrEqual(128)
  expect(layout.playButtonHeight).toBeGreaterThanOrEqual(54)
  expect(layout.backgroundColor).toBe("rgb(31, 111, 74)")
  expect(layout.screenOverflowY).toBe("hidden")
  expect(layout.introOverflowY).toBe("auto")
  expect(layout.introTouchAction).toBe("pan-y")
  expect(layout.introOverscrollBehaviorY).toBe("contain")
  expect(layout.introLineHeight).not.toBe("normal")
  expect(layout.introScrollHeight).toBeGreaterThan(layout.introClientHeight)

  const beforePlaybackScrollTop = await page.evaluate(() => {
    const introPanel = document.querySelector("[data-company-detail-introduction-panel]")
    if (!(introPanel instanceof HTMLElement)) {
      return 0
    }

    introPanel.scrollTop = introPanel.scrollHeight
    return introPanel.scrollTop
  })

  expect(beforePlaybackScrollTop).toBeGreaterThan(0)

  await page.locator("[data-company-detail-playback-button]").click()

  const afterPlaybackScrollTop = await page.locator("[data-company-detail-introduction-panel]").evaluate((node) => node.scrollTop)

  expect(Math.abs(afterPlaybackScrollTop - beforePlaybackScrollTop)).toBeLessThanOrEqual(8)
})

test("reference polish keeps company detail as left image and right-side introduction with voice-panel playback", async ({ page }) => {
  await page.addInitScript(() => {
    class MockAudio {
      constructor(src = "") {
        this.src = src
        this.currentTime = 0
        this.muted = false
        this.volume = 1
      }

      play() {
        return Promise.resolve()
      }

      pause() {}
    }

    window.Audio = MockAudio
  })

  await registerReleaseRoutes(page, createApiPayload({ cardiologyProducts: 1 }))

  await page.setViewportSize({ width: 1920, height: 911 })
  await page.goto("/")

  await page.locator("[data-language-toggle-button]").click()
  await page.locator("[data-home-company-entry-card]").click()

  await expect(page.locator("[data-company-detail-media-card]")).toBeVisible()
  await expect(page.locator("[data-company-detail-play-dock]")).toHaveCount(0)
  await expect(page.locator('[data-company-detail-cards-panel="right"]')).toBeVisible()
  await expect(page.locator('[data-company-detail-cards-panel="right"] [data-company-detail-playback-button]')).toHaveCount(0)
  await expect(page.locator('[data-kiosk-voice-region] [data-voice-panel-toggle-slot] [data-company-detail-playback-button]')).toHaveCount(1)
  await expect(page.locator('[data-kiosk-voice-region] [data-voice-panel-toggle-slot]')).toHaveClass(/kiosk-voice__toggle-slot--product-playback/)
  await expect(page.locator("[data-company-detail-field]")).toHaveCount(0)
  await expect(page.locator('[data-company-detail-cards-panel="right"] .kiosk-detail__description-title')).toContainText("Company Profile")
  await expect(page.locator("[data-company-detail-introduction-section]")).toHaveCount(4)
  await expect(page.locator('[data-company-detail-introduction-section-index="0"] [data-company-detail-introduction-section-title]')).toContainText("Development History")
  await expect(page.locator('[data-company-detail-introduction-section-index="0"] [data-company-detail-introduction-section-body]')).toContainText("Yingtai growth history")
  await expect(page.locator('[data-company-detail-introduction-section-index="1"] [data-company-detail-introduction-section-title]')).toContainText("Park Introduction")
  await expect(page.locator('[data-company-detail-introduction-section-index="1"] [data-company-detail-introduction-section-body]')).toContainText("Three industrial hubs")
  await expect(page.locator("[data-company-detail-introduction]")).not.toContainText("Incubation Platform")
  await expect(page.locator("[data-company-detail-playback-button]")).toBeVisible()
  await expect(page.locator("[data-company-detail-playback-button]")).toHaveClass(/runtime-playback-button/)
  await expect(page.locator("[data-company-detail-playback-button]")).toHaveAttribute("aria-label", "Play narration")
  await expect(page.locator("[data-company-detail-playback-button]")).toHaveAttribute("title", "Play narration")
  await expect(page.locator("[data-company-detail-playback-label]")).toHaveCount(0)
  await expect(page.locator("[data-company-detail-playback-button]")).toHaveText("")
  await expect(page.locator("[data-company-detail-playback-button] [data-playback-icon]")).toHaveAttribute("data-icon-state", "play")
  await expect(page.locator("[data-company-detail-playback-icon]")).toHaveAttribute("data-icon-state", "play")
  await expect(page.locator("body")).not.toContainText("Honors and Awards")
  await expect(page.locator("body")).not.toContainText("Core Manufacturing Capability")

  await page.locator("[data-company-detail-playback-button]").click()
  await expect(page.locator("[data-company-detail-playback-button]")).toHaveAttribute("aria-label", "Pause narration")
  await expect(page.locator("[data-company-detail-playback-button]")).toHaveAttribute("title", "Pause narration")
  await expect(page.locator("[data-company-detail-playback-label]")).toHaveCount(0)
  await expect(page.locator("[data-company-detail-playback-button]")).toHaveText("")
  await expect(page.locator("[data-company-detail-playback-button] [data-playback-icon]")).toHaveAttribute("data-icon-state", "pause")
  await expect(page.locator("[data-company-detail-playback-icon]")).toHaveAttribute("data-icon-state", "pause")

  const layout = await page.evaluate(() => {
    const media = document.querySelector("[data-company-detail-media-card]")
    const rightPanel = document.querySelector('[data-company-detail-cards-panel="right"]')
    const voiceToggleSlot = document.querySelector("[data-kiosk-voice-region] [data-voice-panel-toggle-slot]")
    const voicePanel = document.querySelector("[data-kiosk-voice-region] [data-voice-panel]")
    const voiceControls = document.querySelector("[data-kiosk-voice-region] [data-voice-panel-controls]")
    const voiceCopy = document.querySelector("[data-kiosk-voice-region] [data-voice-copy]")
    const intro = document.querySelector("[data-company-detail-introduction]")
    const playButton = document.querySelector("[data-company-detail-playback-button]")
    const playButtonRect = playButton?.getBoundingClientRect()
    const voicePanelRect = voicePanel?.getBoundingClientRect()
    const voiceControlsRect = voiceControls?.getBoundingClientRect()
    const voiceCopyRect = voiceCopy?.getBoundingClientRect()
    return {
      mediaRight: media?.getBoundingClientRect().right ?? 0,
      rightPanelLeft: rightPanel?.getBoundingClientRect().left ?? 0,
      rightPanelContainsPlay: Boolean(rightPanel && playButton && rightPanel.contains(playButton)),
      voiceToggleSlotContainsPlay: Boolean(voiceToggleSlot && playButton && voiceToggleSlot.contains(playButton)),
      voiceToggleSlotHasPanelClass: Boolean(voiceToggleSlot?.classList.contains("kiosk-voice__toggle-slot--product-playback")),
      playButtonLeft: playButtonRect?.left ?? 0,
      playButtonRight: playButtonRect?.right ?? 0,
      playButtonTop: playButtonRect?.top ?? 0,
      voicePanelLeft: voicePanelRect?.left ?? 0,
      voiceControlsLeft: voiceControlsRect?.left ?? 0,
      voiceCopyTop: voiceCopyRect?.top ?? 0,
      introWidth: intro?.getBoundingClientRect().width ?? 0,
      playWidth: playButtonRect?.width ?? 0,
      playHeight: playButtonRect?.height ?? 0,
      playBackgroundColor: playButton ? getComputedStyle(playButton).backgroundColor : ""
    }
  })

  expect(layout.rightPanelLeft).toBeGreaterThan(layout.mediaRight)
  expect(layout.rightPanelContainsPlay).toBe(false)
  expect(layout.voiceToggleSlotContainsPlay).toBe(true)
  expect(layout.voiceToggleSlotHasPanelClass).toBe(true)
  expect(layout.playButtonLeft).toBeGreaterThanOrEqual(layout.voicePanelLeft)
  expect(layout.playButtonRight).toBeLessThan(layout.voiceControlsLeft)
  expect(layout.playButtonTop).toBeLessThan(layout.voiceCopyTop)
  expect(layout.introWidth).toBeGreaterThan(240)
  expect(layout.playWidth).toBeGreaterThanOrEqual(74)
  expect(layout.playWidth).toBeLessThanOrEqual(128)
  expect(layout.playHeight).toBeGreaterThanOrEqual(54)
  expect(layout.playBackgroundColor).toBe("rgb(31, 111, 74)")
})
