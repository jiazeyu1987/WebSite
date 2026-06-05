import { expect, test } from "@playwright/test"
import { registerReleaseRoutes } from "./release-routes.js"

const RUNTIME_VERSION_KEY = "showroom-runtime-client-state-version"

const createWebsiteConfigPayload = () => ({
  company: {
    companyId: 1,
    name: "瑛泰",
    nameEn: "Yingtai Medical",
    homeImageUrl: "https://cdn.example.com/company-home.png",
    subtitleZh: "公司中文讲解",
    subtitleEn: "English company narration",
    audioZhUrl: "https://cdn.example.com/company-zh.mp3",
    audioEnUrl: "https://cdn.example.com/company-en.mp3",
    bilingualPublicFields: [
      {
        fieldCode: "development_history",
        labelZh: "发展历程",
        labelEn: "Development History",
        valueZh: "瑛泰发展历程",
        valueEn: "Yingtai growth history"
      },
      {
        fieldCode: "park_introduction",
        labelZh: "园区介绍",
        labelEn: "Park Introduction",
        valueZh: "三大园区",
        valueEn: "Three industrial hubs"
      },
      {
        fieldCode: "subsidiary_overview",
        labelZh: "子公司概览",
        labelEn: "Subsidiary Overview",
        valueZh: "覆盖多类器械",
        valueEn: "Covering multiple device lines"
      },
      {
        fieldCode: "stock_info",
        labelZh: "上市信息",
        labelEn: "Listing Information",
        valueZh: "暂无公开披露",
        valueEn: "No formal disclosure"
      }
    ]
  },
  showrooms: [
    {
      hallId: 10,
      hallCode: "CARDIOLOGY",
      name: "心内介植入展柜",
      nameEn: "Cardiology Hall",
      description: "心内介展柜中文说明",
      descriptionEn: "Cardiology hall description",
      previewImageUrl: "https://cdn.example.com/halls/cardiology.png",
      audioZhUrl: "https://cdn.example.com/hall-cardiology-zh.mp3",
      audioEnUrl: "https://cdn.example.com/hall-cardiology-en.mp3",
      products: [
        {
          productId: 101,
          productCode: "P-101",
          incompleteFlag: false,
          nameCn: "三通旋塞",
          nameEn: "Stopcock",
          previewImageUrl: "https://cdn.example.com/products/101.png",
          subtitleZh: "产品中文讲解",
          subtitleEn: "Product narration",
          audioZhUrl: "https://cdn.example.com/products/101-zh.mp3",
          audioEnUrl: "https://cdn.example.com/products/101-en.mp3",
          bilingualPublicFields: [
            {
              fieldCode: "target_market",
              labelZh: "目标市场",
              labelEn: "Target Market",
              valueZh: "中国",
              valueEn: "China"
            }
          ]
        }
      ]
    }
  ]
})

test("auto-resets incompatible Website client state on the kiosk root path", async ({ page }) => {
  await registerReleaseRoutes(page, createWebsiteConfigPayload())

  await page.goto("/")
  await expect(page.locator('[data-reference-layout="medical-kiosk"]')).toBeVisible()

  await page.evaluate(async (runtimeVersionKey) => {
    localStorage.setItem(runtimeVersionKey, "legacy-v0")
    localStorage.setItem("medical-kiosk-language", "en")
    localStorage.setItem(
      "medical-kiosk-company-detail-settings",
      JSON.stringify({
        titleFontSize: 1,
        cardTitleFontSize: 1,
        detailTextFontSize: 1,
        imageTextFontSize: 1,
        voiceTextFontSize: 1,
        cardLabelTextColor: "#ff00ff",
        audioVolume: 1
      })
    )
  }, RUNTIME_VERSION_KEY)

  await page.reload()

  await expect(page.locator('[data-reference-layout="medical-kiosk"]')).toBeVisible()
  await page.locator('[data-shift-category="1"]').click()
  await expect(page.locator("[data-product-card]")).toHaveCount(1)
  await expect(page.locator("[data-active-category-title]")).toContainText("心内介植入展柜")

  const runtimeState = await page.evaluate((runtimeVersionKey) => {
    const appRoot = document.querySelector(".kiosk-app")
    return {
      version: localStorage.getItem(runtimeVersionKey),
      companyDetailSettings: localStorage.getItem("medical-kiosk-company-detail-settings"),
      titleFontSizeVariable: appRoot ? getComputedStyle(appRoot).getPropertyValue("--kiosk-company-detail-title-font-size").trim() : ""
    }
  }, RUNTIME_VERSION_KEY)

  expect(runtimeState.version).not.toBe("legacy-v0")
  expect(runtimeState.companyDetailSettings).toBeNull()
  expect(runtimeState.titleFontSizeVariable).toBe("30px")
})

test("serves the kiosk root with entry headers that force browser revalidation", async ({ page }) => {
  await registerReleaseRoutes(page, createWebsiteConfigPayload())

  const response = await page.goto("/")
  expect(response).not.toBeNull()
  expect(response.headers()["cache-control"]).toContain("no-store")
  expect(response.headers()["pragma"]).toBe("no-cache")
})
