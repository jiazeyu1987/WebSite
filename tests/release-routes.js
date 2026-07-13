import { createMockShowroomReleaseFixture } from "../src/showroom-release-fixture.js"

export const registerReleaseRoutes = async (
  page,
  websiteConfig,
  {
    siteKey = "yingtai-showroom",
    stage = "TEST",
    releaseId = "20260523T101500Z-a1b2c3d4e5f6",
    publishedAt = "2026-05-23T10:15:00Z",
    overrideAsset = null,
    overrideDocument = null,
    runtimeClientSettings = {
      companyDetailSettings: {
        productItemHorizontalGap: 12,
        productItemVerticalGap: 12
      }
    },
    failRuntimeClientSettings = false,
    failCurrent = false
  } = {}
) => {
  const fixture = await createMockShowroomReleaseFixture({
    websiteConfig,
    releaseId,
    publishedAt
  })
  const scopeBase = `/showroom/sites/${encodeURIComponent(siteKey)}/stages/${encodeURIComponent(stage)}`
  const routes = fixture.buildRoutes({
    currentEndpoint: `${scopeBase}/release/current`,
    manifestBaseUrl: `${scopeBase}/release`,
    assetBaseUrl: `${scopeBase}/assets`
  })
  let savedRuntimeClientSettings = runtimeClientSettings

  await page.route("**/showroom/display/runtime-client-settings**", async (route) => {
    if (failRuntimeClientSettings) {
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({
          error: {
            code: "SHOWROOM_RUNTIME_CLIENT_SETTINGS_UNAVAILABLE",
            message: "Runtime client settings are unavailable."
          }
        })
      })
      return
    }

    if (route.request().method().toUpperCase() === "PUT") {
      const body = route.request().postDataJSON()
      savedRuntimeClientSettings = {
        companyDetailSettings: {
          productItemHorizontalGap: body?.companyDetailSettings?.productItemHorizontalGap ?? 12,
          productItemVerticalGap: body?.companyDetailSettings?.productItemVerticalGap ?? 12
        }
      }
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        code: 0,
        data: savedRuntimeClientSettings
      })
    })
  })

  await page.route("**/showroom/sites/*/stages/*/release/current", async (route) => {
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

  await page.route("**/showroom/sites/*/stages/*/release/*/manifest", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(fixture.manifest)
    })
  })

  await page.route("**/showroom/sites/*/stages/*/release/*/documents/*.json", async (route) => {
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

  await page.route("**/showroom/sites/*/stages/*/assets/*/*", async (route) => {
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
