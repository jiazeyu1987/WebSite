import { createMockShowroomReleaseFixture } from "../src/showroom-release-fixture.js"

export const registerReleaseRoutes = async (
  page,
  websiteConfig,
  {
    releaseId = "20260523T101500Z-a1b2c3d4e5f6",
    publishedAt = "2026-05-23T10:15:00Z",
    overrideAsset = null,
    overrideDocument = null,
    failCurrent = false
  } = {}
) => {
  const fixture = await createMockShowroomReleaseFixture({
    websiteConfig,
    releaseId,
    publishedAt
  })
  const routes = fixture.buildRoutes()

  await page.route("**/showroom/release/current", async (route) => {
    if (failCurrent) {
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({
          error: {
            code: "SHOWROOM_RELEASE_UNAVAILABLE",
            message: "Release current probe is unavailable.",
            retryable: true
          }
        })
      })
      return
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(fixture.probe)
    })
  })

  await page.route("**/showroom/release/*/manifest", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(fixture.manifest)
    })
  })

  await page.route("**/showroom/release/*/documents/*.json", async (route) => {
    const requestUrl = route.request().url()
    for (const [documentId, documentUrl] of routes.documentUrls.entries()) {
      if (requestUrl.endsWith(documentUrl)) {
        const documentPayload = fixture.documents.get(documentId)
        const overridden = typeof overrideDocument === "function" ? overrideDocument(documentId, documentPayload) : null
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(overridden ?? documentPayload)
        })
        return
      }
    }

    await route.continue()
  })

  await page.route("**/showroom/assets/*/*", async (route) => {
    const requestUrl = route.request().url()

    for (const [assetKey, assetUrl] of routes.assetUrls.entries()) {
      if (requestUrl.endsWith(assetUrl)) {
        const [assetId] = assetKey.split("::")
        const asset = fixture.assets.get(assetId)
        const overridden = typeof overrideAsset === "function" ? overrideAsset(assetKey, asset) : null
        const responseAsset = overridden ?? asset

        await route.fulfill({
          status: 200,
          contentType: responseAsset.mimeType,
          body: Buffer.from(responseAsset.body)
        })
        return
      }
    }

    await route.continue()
  })

  return fixture
}
