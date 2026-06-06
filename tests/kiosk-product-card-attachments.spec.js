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
      audioZhUrl: "https://cdn.example.com/hall-cardiology-zh.mp3",
      audioEnUrl: "https://cdn.example.com/hall-cardiology-en.mp3",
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
          attachments: [
            {
              assetType: "text",
              fileId: "brochure-101",
              originalName: "guidewire-brochure.pdf",
              mimeType: "application/pdf",
              displayOrder: 0
            }
          ],
          bilingualPublicFields: [
            {
              fieldCode: "target_market",
              labelZh: "目标市场",
              labelEn: "Target Market",
              valueZh: "心内",
              valueEn: "Cardiology"
            }
          ]
        },
        {
          productId: 102,
          productCode: "P-102",
          incompleteFlag: false,
          nameCn: "Plain Catheter CN",
          nameEn: "Plain Catheter",
          previewImageUrl: "https://cdn.example.com/product-102.png",
          subtitleZh: "Chinese product narration two",
          subtitleEn: "English product narration two",
          audioZhUrl: "https://cdn.example.com/product-102-zh.mp3",
          audioEnUrl: "https://cdn.example.com/product-102-en.mp3",
          attachments: [],
          bilingualPublicFields: [
            {
              fieldCode: "target_market",
              labelZh: "目标市场",
              labelEn: "Target Market",
              valueZh: "神内",
              valueEn: "Neurology"
            }
          ]
        }
      ]
    }
  ]
})

test("product cards with attachments render a gold border while plain cards do not", async ({ page }) => {
  await registerReleaseRoutes(page, createWebsiteConfigPayload())

  await page.goto("/")
  await page.locator('[data-shift-category="1"]').click()

  const cardWithAttachment = page.locator('[data-product-id="101"]')
  await expect(cardWithAttachment).toHaveAttribute("data-product-has-attachments", "true")
  await expect(cardWithAttachment).toHaveClass(/kiosk-card--has-attachments/)
  await expect(cardWithAttachment).toHaveCSS("border-top-color", "rgb(242, 182, 0)")
  await expect(cardWithAttachment).toHaveCSS("border-top-width", "2px")

  const plainCard = page.locator('[data-product-id="102"]')
  await expect(plainCard).not.toHaveClass(/kiosk-card--has-attachments/)
  await expect(plainCard).not.toHaveAttribute("data-product-has-attachments", "true")
  await expect(plainCard).not.toHaveCSS("border-top-color", "rgb(242, 182, 0)")
})
