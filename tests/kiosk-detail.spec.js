import { expect, test } from "@playwright/test"
import { registerReleaseRoutes } from "./release-routes.js"

const createWebsiteConfigPayload = () => ({
  company: {
    companyId: 1,
    name: "Yingtai Medical CN",
    nameEn: "Yingtai Medical",
    homeImageUrl: "https://cdn.example.com/company-home.png",
    subtitleZh: "Company narration in Chinese",
    subtitleEn: "English company narration",
    audioZhUrl: "https://cdn.example.com/company-zh.mp3",
    audioEnUrl: "https://cdn.example.com/company-en.mp3",
    publicFields: [
      { label: "Milestones", value: "Yingtai growth timeline" }
    ],
    bilingualPublicFields: [
      {
        fieldCode: "development_history",
        labelZh: "发展历程",
        labelEn: "Development History",
        valueZh: "Yingtai growth timeline",
        valueEn: "Yingtai growth history"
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
      previewImageUrl: "https://cdn.example.com/hall-cardiology.png",
      products: [
        {
          productId: 101,
          productCode: "P-101",
          incompleteFlag: false,
          nameCn: "Guidewire System CN",
          nameEn: "Guidewire System",
          previewImageUrl: "https://cdn.example.com/product-101.png",
          subtitleZh: "Chinese product narration",
          subtitleEn: "English product narration",
          audioZhUrl: "https://cdn.example.com/product-101-zh.mp3",
          audioEnUrl: "https://cdn.example.com/product-101-en.mp3",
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
              labelZh: "产品归属/类型",
              labelEn: "Product Ownership / Type",
              valueZh: "盈泰产品",
              valueEn: "Yingtai Product"
            }
          ]
        }
      ]
    }
  ]
})

test("opens a kiosk product detail page in Chinese with the license holder field", async ({ page }) => {
  await registerReleaseRoutes(page, createWebsiteConfigPayload())

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")

  await expect(page.locator('[data-reference-layout="medical-kiosk"]')).toBeVisible()
  await page.locator('[data-shift-category="1"]').click()
  await page.locator("[data-product-card]").first().click()

  await expect(page.locator("[data-product-detail-id]")).toBeVisible()
  await expect(page.locator("[data-product-description-title]")).toContainText("产品详细信息")
  await expect(page.locator("[data-product-description-panel]")).toContainText("持证人")
  await expect(page.locator("[data-product-description-panel]")).toContainText("瑛泰医疗")
  await expect(page.locator("[data-product-description-panel]")).not.toContainText("产品归属/类型")
  await expect(page.locator("[data-product-description-panel]")).not.toContainText("盈泰产品")
})

test("opens a kiosk product detail page in English, keeps one voice-header toggle button, and persists the language choice", async ({ page }) => {
  await page.addInitScript(() => {
    const audioMetrics = {
      createdSrcs: [],
      playCalls: 0,
      pauseCalls: 0,
      mutedStates: []
    }

    class MockAudio {
      constructor(src = "") {
        this.src = src
        this.currentTime = 0
        this.muted = false
        this.volume = 1
        audioMetrics.createdSrcs.push(src)
      }

      play() {
        audioMetrics.playCalls += 1
        audioMetrics.mutedStates.push(this.muted)
        return Promise.resolve()
      }

      pause() {
        audioMetrics.pauseCalls += 1
      }
    }

    window.__audioMetrics = audioMetrics
    window.Audio = MockAudio
  })

  await registerReleaseRoutes(page, createWebsiteConfigPayload())

  await page.setViewportSize({ width: 459, height: 720 })
  await page.goto("/")

  await expect(page.locator('[data-reference-layout="medical-kiosk"]')).toBeVisible()
  await expect(page.locator("[data-home-hero-image]")).toHaveCount(1)

  await expect(page.locator(".kiosk-header [data-language-toggle-button]")).toHaveCount(0)
  await expect(page.locator("[data-language-toggle-button]")).toHaveText("中")
  await expect(page.locator("[data-language-toggle-button] .kiosk-icon-button__icon--language")).toHaveCount(0)
  await page.locator("[data-language-toggle-button]").click()
  await expect(page.locator("[data-language-toggle-button]")).toHaveAttribute("data-language-current", "en")
  await expect(page.locator("[data-language-toggle-button]")).toHaveText("ENG")
  await expect(page.locator("[data-language-toggle-button] .kiosk-icon-button__icon--language")).toHaveCount(0)
  await expect(page.locator("[data-active-category-title]")).toContainText("Home")

  await page.locator('[data-shift-category="1"]').click()
  await expect(page.locator("[data-active-category-title]")).toContainText("Cardiology Hall")
  await expect(page.locator("[data-voice-copy]")).toContainText("English product narration")
  await expect(page.locator("[data-voice-copy]")).not.toContainText("English hall description")
  await expect(page.locator("[data-product-card]").first()).toHaveAttribute("aria-label", "Guidewire System")

  await page.locator("[data-product-card]").first().click()

  const voiceHeader = page.locator(".kiosk-voice__header")
  const audioToggle = page.locator("[data-speech-mute-toggle]")

  await expect(page.locator("[data-product-detail-id]")).toBeVisible()
  await expect(page.locator("[data-back-to-gallery]")).toContainText("Back to hall")
  await expect(page.locator("[data-product-description-title]")).toContainText("Product Details")
  await expect(page.locator("[data-product-detail-id] [data-speaking-state]")).toHaveCount(0)
  await expect(page.locator("[data-product-detail-id]")).not.toContainText("Press to play narration")
  await expect(page.locator("[data-product-tag]")).toHaveCount(2)
  await expect(page.locator("[data-product-description-panel]")).toContainText("Target Market")
  await expect(page.locator("[data-product-description-panel]")).toContainText("Cardiology")
  await expect(page.locator("[data-product-description-panel]")).toContainText("Core Selling Points")
  await expect(page.locator("[data-product-description-panel]")).toContainText("Smoother delivery")
  await expect(page.locator("[data-product-description-panel]")).toContainText("License Holder")
  await expect(page.locator("[data-product-description-panel]")).toContainText("Yingtai Medical")
  await expect(page.locator("[data-product-description-panel]")).not.toContainText("Product Ownership / Type")
  await expect(page.locator("[data-product-description-panel]")).not.toContainText("Yingtai Product")
  await expect(page.locator(".kiosk-voice")).toBeVisible()
  const productDetailLayout = await page.evaluate(() => {
    const productDetail = document.querySelector("[data-product-detail-id]")
    const voicePanel = document.querySelector("[data-voice-panel]")
    const heroPanel = document.querySelector(".kiosk-detail__hero")
    const descriptionPanel = document.querySelector("[data-product-description-panel]")
    const voiceBox = voicePanel?.getBoundingClientRect()
    const heroBox = heroPanel?.getBoundingClientRect()
    const descriptionBox = descriptionPanel?.getBoundingClientRect()

    return {
      voicePanelCount: document.querySelectorAll("[data-voice-panel]").length,
      sidebarVoicePanelCount: document.querySelectorAll("[data-kiosk-voice-region] [data-voice-panel]").length,
      voiceInsideProductDetail: Boolean(productDetail && voicePanel && productDetail.contains(voicePanel)),
      voiceAboveHero:
        Boolean(voiceBox && heroBox) && voiceBox.bottom <= heroBox.top + 1,
      voiceAboveDescription:
        Boolean(voiceBox && descriptionBox) && voiceBox.bottom <= descriptionBox.top + 1
    }
  })
  expect(productDetailLayout.voicePanelCount).toBe(1)
  expect(productDetailLayout.sidebarVoicePanelCount).toBe(0)
  expect(productDetailLayout.voiceInsideProductDetail).toBe(true)
  expect(productDetailLayout.voiceAboveHero).toBe(true)
  expect(productDetailLayout.voiceAboveDescription).toBe(true)
  await expect(audioToggle).toBeVisible()
  await expect(audioToggle).toHaveAttribute("data-audio-state", "unmuted")
  await expect(audioToggle).toHaveAttribute("aria-label", "Mute audio")
  await expect(voiceHeader.locator("[data-speech-mute-toggle]")).toHaveCount(1)
  await expect(voiceHeader.locator("[data-language-toggle-button]")).toHaveCount(1)
  await expect(page.locator("[data-speech-toggle]")).toHaveClass(/runtime-playback-button/)
  await expect(page.locator("[data-speech-toggle]")).toHaveAttribute("aria-label", "Play narration")
  await expect(page.locator("[data-speech-toggle]")).toHaveAttribute("title", "Play narration")
  await expect(page.locator("[data-speech-toggle]")).toHaveText("")
  await expect(page.locator("[data-speech-toggle] [data-playback-icon]")).toHaveAttribute("data-icon-state", "play")

  await page.locator("[data-speech-toggle]").click()
  await expect(page.locator("[data-speech-toggle]")).toHaveAttribute("aria-label", "Pause narration")
  await expect(page.locator("[data-speech-toggle]")).toHaveAttribute("title", "Pause narration")
  await expect(page.locator("[data-speech-toggle]")).toHaveText("")
  await expect(page.locator("[data-speech-toggle] [data-playback-icon]")).toHaveAttribute("data-icon-state", "pause")

  const playedMetrics = await page.evaluate(() => window.__audioMetrics)
  expect(playedMetrics.playCalls).toBe(1)
  expect(playedMetrics.createdSrcs).toContainEqual(
    expect.stringContaining("/showroom/sites/yingtai-showroom/stages/TEST/assets/product-101-audio-en/")
  )

  await audioToggle.click()
  await expect(audioToggle).toHaveAttribute("data-audio-state", "muted")
  await expect(audioToggle).toHaveAttribute("aria-label", "Unmute audio")

  await page.reload()
  await expect(page.locator("[data-language-toggle-button]")).toHaveAttribute("data-language-current", "en")
  await expect(page.locator("[data-active-category-title]")).toContainText("Home")
})
