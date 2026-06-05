import { expect, test } from "@playwright/test"
import { registerReleaseRoutes } from "./release-routes.js"

const createProduct = (index) => ({
  productId: 100 + index,
  productCode: `P-${100 + index}`,
  incompleteFlag: false,
  nameCn: `Guidewire System CN ${index}`,
  nameEn: `Guidewire System ${index}`,
  previewImageUrl: `https://cdn.example.com/products/guidewire-${index}.png`,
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

const createApiPayload = () => ({
  company: {
    companyId: 1,
    name: "Yingtai Medical CN",
    nameEn: "Yingtai Medical",
    homeImageUrl: "https://cdn.example.com/company-home.png",
    subtitleZh: "Company narration in Chinese",
    subtitleEn: "English company narration",
    audioZhUrl: "https://cdn.example.com/company-zh.mp3",
    audioEnUrl: "https://cdn.example.com/company-en.mp3",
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
      previewImageUrl: "https://cdn.example.com/halls/cardiology.png",
      audioZhUrl: "https://cdn.example.com/hall-cardiology-zh.mp3",
      audioEnUrl: "https://cdn.example.com/hall-cardiology-en.mp3",
      products: [createProduct(1)]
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

test("main gallery area horizontal swipe switches showrooms like the title strip", async ({ page }) => {
  await registerReleaseRoutes(page, createApiPayload())

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/")

  const swipeHeader = page.locator("[data-swipe-header]")

  await expect(swipeHeader).toHaveAttribute("data-active-category-id", "home")

  const homeHero = page.locator("[data-home-company-entry-card]")
  const homeHeroBox = await homeHero.boundingBox()
  expect(homeHeroBox).not.toBeNull()

  await homeHero.dispatchEvent("pointerdown", {
    bubbles: true,
    cancelable: true,
    pointerId: 1,
    pointerType: "touch",
    clientX: homeHeroBox.x + homeHeroBox.width - 24,
    clientY: homeHeroBox.y + homeHeroBox.height / 2
  })
  await homeHero.dispatchEvent("pointermove", {
    bubbles: true,
    cancelable: true,
    pointerId: 1,
    pointerType: "touch",
    clientX: homeHeroBox.x + homeHeroBox.width - 108,
    clientY: homeHeroBox.y + homeHeroBox.height / 2 + 4
  })
  await homeHero.dispatchEvent("pointerup", {
    bubbles: true,
    cancelable: true,
    pointerId: 1,
    pointerType: "touch",
    clientX: homeHeroBox.x + homeHeroBox.width - 108,
    clientY: homeHeroBox.y + homeHeroBox.height / 2 + 4
  })

  await expect(swipeHeader).toHaveAttribute("data-active-category-id", "cardiology")
  await expect(page.locator("[data-active-category-title]")).toContainText("Cardiology Hall CN")

  const productCard = page.locator("[data-product-card]").first()
  const productCardBox = await productCard.boundingBox()
  expect(productCardBox).not.toBeNull()

  await productCard.dispatchEvent("pointerdown", {
    bubbles: true,
    cancelable: true,
    pointerId: 2,
    pointerType: "touch",
    clientX: productCardBox.x + 24,
    clientY: productCardBox.y + productCardBox.height / 2
  })
  await productCard.dispatchEvent("pointermove", {
    bubbles: true,
    cancelable: true,
    pointerId: 2,
    pointerType: "touch",
    clientX: productCardBox.x + 112,
    clientY: productCardBox.y + productCardBox.height / 2 + 4
  })
  await productCard.dispatchEvent("pointerup", {
    bubbles: true,
    cancelable: true,
    pointerId: 2,
    pointerType: "touch",
    clientX: productCardBox.x + 112,
    clientY: productCardBox.y + productCardBox.height / 2 + 4
  })

  await expect(swipeHeader).toHaveAttribute("data-active-category-id", "home")
})
