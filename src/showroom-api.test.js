import { describe, expect, it, vi } from "vitest"
import {
  createShowroomScopeKey,
  createDocumentIntegrityPayload,
  createManifestIntegrityPayload,
  createSha256Hex,
  fetchShowroomWebsiteConfigPayload,
  fetchShowroomWebsiteConfig,
  fetchShowroomRuntimeClientSettings,
  mapInstalledReleaseDocumentsToShowroomConfig,
  mapReleaseDocumentPayload,
  mapShowroomWebsiteConfig,
  MAX_LOCAL_CACHE_BYTES,
  MAX_LOCAL_RELEASES,
  saveShowroomRuntimeClientSettings
} from "./showroom-api.js"
import { createMockShowroomReleaseFixture } from "./showroom-release-fixture.js"
import { createMemoryReleaseStorage, createShowroomReleaseRuntime } from "./showroom-release-runtime.js"

const TEST_SCOPE = {
  siteKey: "yingtai-showroom",
  stage: "TEST"
}

const PROD_SCOPE = {
  siteKey: "yingtai-showroom",
  stage: "PROD"
}

const createScopedRouteOptions = ({ siteKey, stage }) => {
  const scopeBase = `/showroom/sites/${encodeURIComponent(siteKey)}/stages/${encodeURIComponent(stage)}`

  return {
    currentEndpoint: `${scopeBase}/release/current`,
    manifestBaseUrl: `${scopeBase}/release`,
    assetBaseUrl: `${scopeBase}/assets`
  }
}

const TEST_ROUTES = createScopedRouteOptions(TEST_SCOPE)

const createTestStorage = () =>
  createMemoryReleaseStorage({
    assetBaseUrl: TEST_ROUTES.assetBaseUrl,
    scopeKey: createShowroomScopeKey(TEST_SCOPE)
  })

const createTestRuntime = (options = {}) =>
  createShowroomReleaseRuntime({
    ...TEST_SCOPE,
    assetBaseUrl: TEST_ROUTES.assetBaseUrl,
    ...options
  })

describe("showroom release cache defaults", () => {
  it("uses kiosk release cache defaults when build env overrides are absent", () => {
    expect(MAX_LOCAL_CACHE_BYTES).toBe(3221225472)
    expect(MAX_LOCAL_RELEASES).toBe(1)
  })
})

describe("showroom runtime client settings", () => {
  it("loads site scoped product item gap settings from the backend envelope", async () => {
    const fetchImpl = vi.fn(async (url, init) => {
      expect(String(url)).toContain("/showroom/display/runtime-client-settings?siteKey=yingtai-showroom&stage=TEST")
      expect(init?.headers?.Accept).toBe("application/json")
      return {
        ok: true,
        text: async () =>
          JSON.stringify({
            code: 0,
            data: {
              companyDetailSettings: {
                productItemHorizontalGap: 24,
                productItemVerticalGap: 18
              }
            }
          })
      }
    })

    await expect(
      fetchShowroomRuntimeClientSettings({
        ...TEST_SCOPE,
        endpoint: "/showroom/display/runtime-client-settings",
        fetchImpl
      })
    ).resolves.toEqual({
      companyDetailSettings: {
        productItemHorizontalGap: 24,
        productItemVerticalGap: 18
      }
    })
  })

  it("saves site scoped product item gap settings with PUT JSON", async () => {
    const fetchImpl = vi.fn(async (url, init) => {
      expect(String(url)).toBe("/showroom/display/runtime-client-settings")
      expect(init?.method).toBe("PUT")
      expect(init?.headers?.Accept).toBe("application/json")
      expect(init?.headers?.["Content-Type"]).toBe("application/json")
      expect(JSON.parse(init?.body)).toEqual({
        siteKey: "yingtai-showroom",
        stage: "TEST",
        companyDetailSettings: {
          productItemHorizontalGap: 30,
          productItemVerticalGap: 20
        }
      })
      return {
        ok: true,
        text: async () =>
          JSON.stringify({
            code: 0,
            data: {
              companyDetailSettings: {
                productItemHorizontalGap: 30,
                productItemVerticalGap: 20
              }
            }
          })
      }
    })

    await expect(
      saveShowroomRuntimeClientSettings({
        ...TEST_SCOPE,
        endpoint: "/showroom/display/runtime-client-settings",
        settings: {
          productItemHorizontalGap: 30,
          productItemVerticalGap: 20
        },
        fetchImpl
      })
    ).resolves.toEqual({
      companyDetailSettings: {
        productItemHorizontalGap: 30,
        productItemVerticalGap: 20
      }
    })
  })
})

const createWebsiteConfigPayload = ({
  releaseLabel = "A",
  sharedCompanyImage = true
} = {}) => {
  const payload = {
  company: {
    companyId: 1,
    name: "瑛泰",
    nameEn: "int-medical",
    homeImageUrl: sharedCompanyImage
      ? "/admin-api/infra/file/28/get/showroom/preview/temp/20260519/company-home-shared.png"
      : `/admin-api/infra/file/28/get/showroom/preview/temp/20260519/company-home-${releaseLabel}.png`,
    subtitleZh: `公司中文讲解 ${releaseLabel}`,
    subtitleEn: `English company narration ${releaseLabel}`,
    audioZhUrl: `/admin-api/infra/file/28/get/showroom/narration/20260522/company-1-zh-${releaseLabel}.wav`,
    audioEnUrl: `/admin-api/infra/file/28/get/showroom/narration/20260521/company-1-en-${releaseLabel}.wav`,
    bilingualPublicFields: [
      {
        fieldCode: "development_history",
        labelZh: "发展历程",
        labelEn: "Development History",
        valueZh: `瑛泰医疗发展历程 ${releaseLabel}`,
        valueEn: `Yingtai growth history ${releaseLabel}`
      },
      {
        fieldCode: "park_introduction",
        labelZh: "园区介绍",
        labelEn: "Park Introduction",
        valueZh: "集团现有上海嘉定总部、山东日照基地、珠海产业基地三大产业基地。",
        valueEn: "Three industrial hubs in Shanghai, Shandong, and Zhuhai."
      }
    ]
  },
  showrooms: [
    {
      hallId: 1,
      hallCode: "hall_01",
      name: "心内介植入展厅",
      nameEn: "Cardiac Intervention Implant Hall",
      description: "",
      descriptionEn: "",
      previewImageUrl: `/admin-api/infra/file/28/get/showroom/preview/temp/20260519/hall-${releaseLabel}.png`,
      audioZhUrl: `/admin-api/infra/file/28/get/showroom/narration/20260522/hall-1-zh-${releaseLabel}.wav`,
      audioEnUrl: `/admin-api/infra/file/28/get/showroom/narration/20260522/hall-1-en-${releaseLabel}.wav`,
      products: [
        {
          productId: 240,
          productCode: `E2E-PUBLISH-${releaseLabel}`,
          nameCn: `发布入口真实验证 ${releaseLabel}`,
          nameEn: `Publish Entry Verification ${releaseLabel}`,
          incompleteFlag: false,
          previewImageUrl: `/admin-api/infra/file/28/get/showroom/preview/temp/20260519/product-${releaseLabel}.png`,
          layoutX: 0,
          layoutY: 0,
          layoutWidth: 1,
          layoutHeight: 1,
          subtitleZh: `发布入口讲解稿 ${releaseLabel}`,
          subtitleEn: `Presentation script for the launch entrance ${releaseLabel}`,
          audioZhUrl: `/admin-api/infra/file/28/get/showroom/narration/20260521/product-240-zh-${releaseLabel}.wav`,
          audioEnUrl: `/admin-api/infra/file/28/get/showroom/narration/20260521/product-240-en-${releaseLabel}.wav`,
          bilingualPublicFields: [
            {
              fieldCode: "name",
              labelZh: "产品名称",
              labelEn: "Product Name",
              valueZh: `发布入口真实验证 ${releaseLabel}`,
              valueEn: `Publish Entry Verification ${releaseLabel}`
            },
            {
              fieldCode: "owner_company_id",
              labelZh: "所属公司",
              labelEn: "Owner Company",
              valueZh: "瑛泰",
              valueEn: "int-medical"
            },
            {
              fieldCode: "product_owner_type",
              labelZh: "产品归属/类型",
              labelEn: "Product Ownership / Type",
              valueZh: "盈泰产品",
              valueEn: "Yingtai Product"
            }
          ],
          attachments: [
            {
              assetType: "image",
              fileId: `image-${releaseLabel}`,
              originalName: `guidewire-${releaseLabel}.png`,
              mimeType: "image/png",
              bytes: 12345,
              displayOrder: 0,
              assetId: `product-240-attachment-image-${releaseLabel}`,
              contentHash: `hash-image-${releaseLabel}`
            },
            {
              assetType: "video",
              fileId: `video-${releaseLabel}`,
              originalName: `guidewire-${releaseLabel}.mp4`,
              mimeType: "video/mp4",
              bytes: 223344,
              displayOrder: 1,
              assetId: `product-240-attachment-video-${releaseLabel}`,
              contentHash: `hash-video-${releaseLabel}`
            },
            {
              assetType: "text",
              fileId: `text-${releaseLabel}`,
              originalName: `guidewire-${releaseLabel}.pdf`,
              mimeType: "application/pdf",
              bytes: 33445,
              displayOrder: 2,
              assetId: `product-240-attachment-text-${releaseLabel}`,
              contentHash: `hash-text-${releaseLabel}`
            }
          ]
        }
      ]
    }
  ]
  }
  for (const showroom of payload.showrooms) {
    Object.defineProperty(showroom, "items", {
      enumerable: true,
      get() {
        return this.products
      }
    })
    for (const product of showroom.products) {
      product.itemType = "PRODUCT"
      product.itemId = product.productId
      product.itemCode = product.productCode
    }
  }
  return payload
}

const createFixtureFetch = (fixture, options = {}) => {
  const routes = fixture.buildRoutes(options.routeOptions ?? TEST_ROUTES)
  const corruptAssetKey = options.corruptAssetKey ?? ""
  const failCurrent = options.failCurrent ?? false

  return vi.fn(async (url) => {
    if (failCurrent && url === routes.currentEndpoint) {
      return new Response(JSON.stringify({ error: { code: "NETWORK_DOWN" } }), {
        status: 503,
        headers: {
          "Content-Type": "application/json"
        }
      })
    }

    if (url === routes.currentEndpoint) {
      return new Response(JSON.stringify(fixture.probe), {
        status: 200,
        headers: {
          "Content-Type": "application/json"
        }
      })
    }

    if (url === routes.manifestUrl) {
      return new Response(JSON.stringify(fixture.manifest), {
        status: 200,
        headers: {
          "Content-Type": "application/json"
        }
      })
    }

    for (const [documentId, documentUrl] of routes.documentUrls.entries()) {
      if (url === documentUrl) {
        return new Response(JSON.stringify(fixture.documents.get(documentId)), {
          status: 200,
          headers: {
            "Content-Type": "application/json"
          }
        })
      }
    }

    for (const [assetKey, assetUrl] of routes.assetUrls.entries()) {
      if (url === assetUrl) {
        const [assetId] = assetKey.split("::")
        const asset = fixture.assets.get(assetId)
        const body =
          corruptAssetKey === assetKey
            ? new Uint8Array([...asset.body.slice(0, Math.max(1, asset.body.length - 1)), 0x31])
            : asset.body
        return new Response(body, {
          status: 200,
          headers: {
            "Content-Type": asset.mimeType
          }
        })
      }
    }

    return new Response("not-found", {
      status: 404
    })
  })
}

describe("mapShowroomWebsiteConfig", () => {
  it("maps company, showroom order, product cards, detail fields, and bilingual audio from one aggregate payload", () => {
    const mapped = mapShowroomWebsiteConfig(createWebsiteConfigPayload())

    expect(mapped.company).toEqual({
      id: "1",
      name: "瑛泰",
      nameEn: "int-medical",
      homeImage: "/admin-api/infra/file/28/get/showroom/preview/temp/20260519/company-home-shared.png",
      subtitleZh: "公司中文讲解 A",
      subtitleEn: "English company narration A",
      audioZh: "/admin-api/infra/file/28/get/showroom/narration/20260522/company-1-zh-A.wav",
      audioEn: "/admin-api/infra/file/28/get/showroom/narration/20260521/company-1-en-A.wav",
      bilingualPublicFields: [
        {
          fieldCode: "development_history",
          labelZh: "发展历程",
          labelEn: "Development History",
          valueZh: "瑛泰医疗发展历程 A",
          valueEn: "Yingtai growth history A"
        },
        {
          fieldCode: "park_introduction",
          labelZh: "园区介绍",
          labelEn: "Park Introduction",
          valueZh: "集团现有上海嘉定总部、山东日照基地、珠海产业基地三大产业基地。",
          valueEn: "Three industrial hubs in Shanghai, Shandong, and Zhuhai."
        }
      ]
    })
    expect(mapped.showrooms[0].products[0].bilingualPublicFields[0].fieldCode).toBe("name")
    expect(mapped.showrooms[0].products[0].bilingualPublicFields[2]).toEqual({
      fieldCode: "product_owner_type",
      labelZh: "持证人",
      labelEn: "License Holder",
      valueZh: "瑛泰医疗",
      valueEn: "int-medical"
    })
    expect(mapped.showrooms[0].products[0].attachments).toEqual([
      {
        assetId: "product-240-attachment-image-A",
        contentHash: "hash-image-A",
        mimeType: "image/png",
        bytes: 12345,
        assetType: "image",
        fileId: "image-A",
        originalName: "guidewire-A.png",
        displayOrder: 0
      },
      {
        assetId: "product-240-attachment-video-A",
        contentHash: "hash-video-A",
        mimeType: "video/mp4",
        bytes: 223344,
        assetType: "video",
        fileId: "video-A",
        originalName: "guidewire-A.mp4",
        displayOrder: 1
      },
      {
        assetId: "product-240-attachment-text-A",
        contentHash: "hash-text-A",
        mimeType: "application/pdf",
        bytes: 33445,
        assetType: "text",
        fileId: "text-A",
        originalName: "guidewire-A.pdf",
        displayOrder: 2
      }
    ])
    expect(mapped.showrooms[0].code).toBe("hall_01")
    expect(mapped.showrooms[0].description).toBe("")
    expect(mapped.showrooms[0].audioZh).toBe(
      "/admin-api/infra/file/28/get/showroom/narration/20260522/hall-1-zh-A.wav"
    )
    expect(mapped.showrooms[0].audioEn).toBe(
      "/admin-api/infra/file/28/get/showroom/narration/20260522/hall-1-en-A.wav"
    )
  })

  it("preserves an explicitly empty product Chinese name from the aggregate payload", () => {
    const payload = createWebsiteConfigPayload()
    payload.showrooms[0].products[0].nameCn = ""
    payload.showrooms[0].products[0].bilingualPublicFields[0].valueZh = ""

    const mapped = mapShowroomWebsiteConfig(payload)

    expect(mapped.showrooms[0].products[0].nameCn).toBe("")
    expect(mapped.showrooms[0].products[0].bilingualPublicFields[0].valueZh).toBe("")
  })

  it("maps published product rectangle layout from the aggregate payload", () => {
    const payload = createWebsiteConfigPayload()
    payload.showrooms[0].products[0].layoutX = 0.25
    payload.showrooms[0].products[0].layoutY = 0
    payload.showrooms[0].products[0].layoutWidth = 0.75
    payload.showrooms[0].products[0].layoutHeight = 1

    const mapped = mapShowroomWebsiteConfig(payload)

    expect(mapped.showrooms[0].products[0].layout).toEqual({ x: 0.25, y: 0, width: 0.75, height: 1 })
  })

  it("fails fast when aggregate payload omits all layout fields", () => {
    const payload = createWebsiteConfigPayload()
    delete payload.showrooms[0].products[0].layoutX
    delete payload.showrooms[0].products[0].layoutY
    delete payload.showrooms[0].products[0].layoutWidth
    delete payload.showrooms[0].products[0].layoutHeight

    expect(() => mapShowroomWebsiteConfig(payload)).toThrow("SHOWROOM_PRODUCT_LAYOUT_MISSING")
  })

  it("fails fast when aggregate payload omits layout for multiple products", () => {
    const payload = createWebsiteConfigPayload()
    const secondProduct = {
      ...payload.showrooms[0].products[0],
      productId: 241,
      productCode: "P-241",
      nameCn: "第二产品",
      nameEn: "Second Product"
    }
    payload.showrooms[0].products = [payload.showrooms[0].products[0], secondProduct]
    for (const product of payload.showrooms[0].products) {
      delete product.layoutX
      delete product.layoutY
      delete product.layoutWidth
      delete product.layoutHeight
    }

    expect(() => mapShowroomWebsiteConfig(payload)).toThrow("SHOWROOM_PRODUCT_LAYOUT_MISSING")
  })

  it("fails fast when aggregate payload omits layout for many products", () => {
    const payload = createWebsiteConfigPayload()
    payload.showrooms[0].products = Array.from({ length: 6 }, (_, index) => ({
      ...payload.showrooms[0].products[0],
      productId: 240 + index,
      productCode: `P-${240 + index}`,
      nameCn: `产品 ${index + 1}`,
      nameEn: `Product ${index + 1}`
    }))
    for (const product of payload.showrooms[0].products) {
      delete product.layoutX
      delete product.layoutY
      delete product.layoutWidth
      delete product.layoutHeight
    }

    expect(() => mapShowroomWebsiteConfig(payload)).toThrow("SHOWROOM_PRODUCT_LAYOUT_MISSING")
  })

  it("fails fast when an aggregate product rectangle layout is partially missing", () => {
    const payload = createWebsiteConfigPayload()
    delete payload.showrooms[0].products[0].layoutWidth

    expect(() => mapShowroomWebsiteConfig(payload)).toThrow("SHOWROOM_PRODUCT_LAYOUT_MISSING")
  })

  it("fails fast when company bilingual detail fields are missing", () => {
    const payload = createWebsiteConfigPayload()
    delete payload.company.bilingualPublicFields

    expect(() => mapShowroomWebsiteConfig(payload)).toThrow("company.bilingualPublicFields is required.")
  })

  it("fails fast when a product detail body is missing from the aggregate payload", () => {
    const payload = createWebsiteConfigPayload()
    delete payload.showrooms[0].products[0].bilingualPublicFields

    expect(() => mapShowroomWebsiteConfig(payload)).toThrow(
      "showrooms[0].items[0].bilingualPublicFields is required."
    )
  })

  it("maps missing product attachments from the aggregate payload to an empty list", () => {
    const payload = createWebsiteConfigPayload()
    delete payload.showrooms[0].products[0].attachments

    const mapped = mapShowroomWebsiteConfig(payload)

    expect(mapped.showrooms[0].products[0].attachments).toEqual([])
  })

  it("maps missing showroom bilingual audio from the aggregate payload to empty strings", () => {
    const payload = createWebsiteConfigPayload()
    delete payload.showrooms[0].audioZhUrl
    delete payload.showrooms[0].audioEnUrl

    const mapped = mapShowroomWebsiteConfig(payload)

    expect(mapped.showrooms[0].audioZh).toBe("")
    expect(mapped.showrooms[0].audioEn).toBe("")
  })
})

describe("fetchShowroomWebsiteConfig", () => {
  it("requires an explicit public site scope before requesting website-config", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ code: 0, data: createWebsiteConfigPayload() }), {
        status: 200,
        headers: {
          "Content-Type": "application/json"
        }
      })
    )

    await expect(fetchShowroomWebsiteConfigPayload({ siteKey: "", stage: "", fetchImpl })).rejects.toMatchObject({
      code: "SHOWROOM_SITE_SELECTOR_REQUIRED"
    })
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it("loads and maps the scoped active release documents only when explicitly requested", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "TEST" })
    })
    const fetchImpl = createFixtureFetch(fixture)

    const mapped = await fetchShowroomWebsiteConfig({
      ...TEST_SCOPE,
      fetchImpl
    })

    const requestedUrls = fetchImpl.mock.calls.map(([url]) => url)
    expect(requestedUrls).toContain(TEST_ROUTES.currentEndpoint)
    expect(requestedUrls).toContain(`${TEST_ROUTES.manifestBaseUrl}/${fixture.probe.releaseId}/manifest`)
    expect(requestedUrls).toContain(`${TEST_ROUTES.manifestBaseUrl}/${fixture.probe.releaseId}/documents/website-index.json`)
    expect(requestedUrls.some((url) => url === "/showroom/display/website-config")).toBe(false)
    expect(requestedUrls.every((url) => String(url).includes("/showroom/sites/yingtai-showroom/stages/TEST/"))).toBe(true)
    expect(mapped.company.homeImage).toContain("/showroom/sites/yingtai-showroom/stages/TEST/assets/company-home-image/")
    expect(mapped.company.subtitleZh).toBe("公司中文讲解 TEST")
    expect(mapped.showrooms[0].products[0].bilingualPublicFields[0].fieldCode).toBe("name")
  })

  it("rejects a custom release current endpoint that does not match the public site scope", async () => {
    const fetchImpl = vi.fn()

    await expect(
      fetchShowroomWebsiteConfigPayload({
        ...TEST_SCOPE,
        endpoint: "/showroom/release/current",
        fetchImpl
      })
    ).rejects.toMatchObject({
      code: "SHOWROOM_RELEASE_SCOPE_MISMATCH"
    })
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it("accepts the live success envelope when the scoped release current returns result instead of a raw payload", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "ENVELOPE" })
    })
    const routeFetch = createFixtureFetch(fixture)
    const fetchImpl = vi.fn(async (url, options) => {
      if (url === TEST_ROUTES.currentEndpoint) {
        return new Response(
          JSON.stringify({
            success: true,
            code: 0,
            result: fixture.probe
          }),
          {
            status: 200,
            headers: {
              "Content-Type": "application/json"
            }
          }
        )
      }

      return routeFetch(url, options)
    })

    const resolved = await fetchShowroomWebsiteConfigPayload({
      ...TEST_SCOPE,
      fetchImpl
    })

    expect(fetchImpl).toHaveBeenCalledWith(TEST_ROUTES.currentEndpoint, {
      headers: {
        Accept: "application/json"
      }
    })
    expect(resolved.company.subtitleZh).toBe("公司中文讲解 ENVELOPE")
  })

  it("accepts the live backend manifest when the declared manifestHash matches current but entry order differs", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "ORDER" })
    })
    fixture.manifest = {
      ...fixture.manifest,
      documents: [...fixture.manifest.documents].reverse(),
      assets: [...fixture.manifest.assets].reverse()
    }

    const mapped = await fetchShowroomWebsiteConfig({
      ...TEST_SCOPE,
      fetchImpl: createFixtureFetch(fixture)
    })

    expect(mapped.company.subtitleZh).toBe("公司中文讲解 ORDER")
  })

})

describe("createShowroomReleaseRuntime", () => {
  it("fails before network access when the public site scope is missing", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ code: 0, data: {} }), {
        status: 200,
        headers: {
          "Content-Type": "application/json"
        }
      })
    )
    const runtime = createShowroomReleaseRuntime({
      siteKey: "",
      stage: "",
      fetchImpl,
      storage: createMemoryReleaseStorage()
    })

    await expect(runtime.start()).rejects.toMatchObject({
      code: "SHOWROOM_SITE_SELECTOR_REQUIRED"
    })
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it("uses site and stage scoped release, document, and asset endpoints", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "TEST" })
    })
    const fetchImpl = createFixtureFetch(fixture, {
      routeOptions: TEST_ROUTES
    })
    const runtime = createTestRuntime({
      fetchImpl,
      storage: createTestStorage()
    })
    let activeConfig = null

    await runtime.start({
      onActiveConfig: (payload) => {
        activeConfig = payload.config
      }
    })

    const requestedUrls = fetchImpl.mock.calls.map(([url]) => url)
    expect(requestedUrls).toContain(TEST_ROUTES.currentEndpoint)
    expect(requestedUrls).toContain(`${TEST_ROUTES.manifestBaseUrl}/${fixture.probe.releaseId}/manifest`)
    expect(requestedUrls).toContain(`${TEST_ROUTES.manifestBaseUrl}/${fixture.probe.releaseId}/documents/website-index.json`)
    expect(requestedUrls.some((url) => url === "/showroom/release/current")).toBe(false)
    expect(requestedUrls.every((url) => String(url).includes("/showroom/sites/yingtai-showroom/stages/TEST/"))).toBe(true)
    expect(activeConfig.company.homeImage).toContain("/showroom/sites/yingtai-showroom/stages/TEST/assets/company-home-image/")
  })

  it("keeps TEST and PROD release metadata isolated even when releaseId matches", async () => {
    const sharedStorage = createMemoryReleaseStorage()
    const releaseId = "20260526T010203Z-shared"
    const testFixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "TEST" }),
      releaseId
    })
    const prodFixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "PROD" }),
      releaseId
    })
    const prodRoutes = createScopedRouteOptions(PROD_SCOPE)

    const testRuntime = createTestRuntime({
      fetchImpl: createFixtureFetch(testFixture, {
        routeOptions: TEST_ROUTES
      }),
      storage: sharedStorage
    })
    await testRuntime.start()

    const prodRuntime = createShowroomReleaseRuntime({
      ...PROD_SCOPE,
      assetBaseUrl: prodRoutes.assetBaseUrl,
      fetchImpl: createFixtureFetch(prodFixture, {
        routeOptions: prodRoutes
      }),
      storage: sharedStorage
    })
    await prodRuntime.start()

    let testBootConfig = null
    await testRuntime.start({
      onActiveConfig: (payload) => {
        testBootConfig = payload.config
      }
    })

    let prodBootConfig = null
    await prodRuntime.start({
      onActiveConfig: (payload) => {
        prodBootConfig = payload.config
      }
    })

    expect(testBootConfig.company.subtitleZh).toBe("公司中文讲解 TEST")
    expect(prodBootConfig.company.subtitleZh).toBe("公司中文讲解 PROD")
    expect((await testRuntime.inspectInstalledState()).activeReleaseId).toBe(releaseId)
    expect((await prodRuntime.inspectInstalledState()).activeReleaseId).toBe(releaseId)
  })

  it("surfaces the backend envelope message when current probe returns a 200 error payload", async () => {
    const runtime = createTestRuntime({
      fetchImpl: vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ code: 401, msg: "账号未登录", data: null }), {
          status: 200,
          headers: {
            "Content-Type": "application/json"
          }
        })
      ),
      storage: createTestStorage()
    })

    await expect(runtime.start()).rejects.toMatchObject({
      message:
        `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: backend returned code 401 (账号未登录) from ${TEST_ROUTES.currentEndpoint}.`
    })
  })

  it("surfaces the backend JSON error body when current probe returns HTTP 500", async () => {
    const runtime = createTestRuntime({
      fetchImpl: vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              code: "SHOWROOM_RELEASE_BROKEN",
              message: "SHOWROOM_RELEASE_BROKEN: current pointer is unreadable."
            }
          }),
          {
            status: 500,
            headers: {
              "Content-Type": "application/json"
            }
          }
        )
      ),
      storage: createTestStorage()
    })

    await expect(runtime.start()).rejects.toMatchObject({
      message:
        `SHOWROOM_RELEASE_CURRENT_UNAVAILABLE: backend returned code SHOWROOM_RELEASE_BROKEN (SHOWROOM_RELEASE_BROKEN: current pointer is unreadable.) from ${TEST_ROUTES.currentEndpoint}.`
    })
  })

  it("fails when the current probe returns a release from another public stage", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "PROD" })
    })
    const runtime = createTestRuntime({
      fetchImpl: vi.fn(async () =>
        new Response(
          JSON.stringify({
            ...fixture.probe,
            siteKey: TEST_SCOPE.siteKey,
            stage: "PROD"
          }),
          {
            status: 200,
            headers: {
              "Content-Type": "application/json"
            }
          }
        )
      ),
      storage: createTestStorage()
    })

    await expect(runtime.start()).rejects.toMatchObject({
      code: "SHOWROOM_RELEASE_SCOPE_MISMATCH"
    })
  })

  it("activates a release without downloading deferred assets in the background", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "A" })
    })
    const storage = createTestStorage()
    const fixtureFetch = createFixtureFetch(fixture)
    const assetUrls = new Set(fixture.buildRoutes(TEST_ROUTES).assetUrls.values())
    const fetchImpl = vi.fn(async (url, init) => {
      if (assetUrls.has(url)) {
        throw new Error(`UNEXPECTED_DEFERRED_ASSET_FETCH: ${url}`)
      }
      return fixtureFetch(url, init)
    })
    const runtime = createTestRuntime({
      deferAssetInstall: true,
      fetchImpl,
      storage,
      syncConcurrency: 1
    })
    const statuses = []
    let activePayload = null

    await runtime.start({
      onActiveConfig: (payload) => {
        activePayload = payload
      },
      onStatus: (status) => {
        statuses.push(status)
      }
    })
    await Promise.resolve()
    await Promise.resolve()

    const installedState = await runtime.inspectInstalledState()
    const requestedUrls = fetchImpl.mock.calls.map(([url]) => url)

    expect(activePayload.activeReleaseId).toBe(fixture.probe.releaseId)
    expect(activePayload.config.company.subtitleZh).toBe("公司中文讲解 A")
    expect(activePayload.config.company.homeImage).toContain(
      `${TEST_ROUTES.assetBaseUrl}/company-home-image/`
    )
    expect(statuses.map((status) => status.phase)).toContain("ready")
    expect(statuses.map((status) => status.phase)).not.toContain("update-failed")
    expect(installedState.activeReleaseId).toBe(fixture.probe.releaseId)
    expect(installedState.syncFailure).toBeNull()
    expect(await storage.inspectAssetKeys()).toEqual([])
    expect(requestedUrls.some((url) => assetUrls.has(url))).toBe(false)
  })

  it("installs the first release only after manifest, documents, and assets verify successfully", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "A" })
    })
    const storage = createTestStorage()
    const runtime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage
    })
    const statuses = []
    let activeConfig = null
    let activeReleaseId = ""

    await runtime.start({
      onActiveConfig: (payload) => {
        activeConfig = payload.config
        activeReleaseId = payload.activeReleaseId
      },
      onStatus: (status) => {
        statuses.push(status.phase)
      }
    })

    const installedState = await runtime.inspectInstalledState()

    expect(activeReleaseId).toBe(fixture.probe.releaseId)
    expect(activeConfig.company.subtitleZh).toBe("公司中文讲解 A")
    expect(activeConfig.showrooms[0].products[0].subtitleEn).toBe("Presentation script for the launch entrance A")
    expect(activeConfig.showrooms[0].products[0].bilingualPublicFields[2]).toEqual({
      fieldCode: "product_owner_type",
      labelZh: "持证人",
      labelEn: "License Holder",
      valueZh: "瑛泰医疗",
      valueEn: "int-medical"
    })
    expect(activeConfig.showrooms[0].products[0].attachments).toEqual([
      {
        assetId: "product-240-attachment-image-A",
        contentHash: fixture.assets.get("product-240-attachment-image-A").contentHash,
        mimeType: "image/png",
        bytes: fixture.assets.get("product-240-attachment-image-A").bytes,
        assetType: "image",
        fileId: "image-A",
        originalName: "guidewire-A.png",
        displayOrder: 0,
        url: `${TEST_ROUTES.assetBaseUrl}/product-240-attachment-image-A/${fixture.assets.get("product-240-attachment-image-A").contentHash}`
      },
      {
        assetId: "product-240-attachment-video-A",
        contentHash: fixture.assets.get("product-240-attachment-video-A").contentHash,
        mimeType: "video/mp4",
        bytes: fixture.assets.get("product-240-attachment-video-A").bytes,
        assetType: "video",
        fileId: "video-A",
        originalName: "guidewire-A.mp4",
        displayOrder: 1,
        url: `${TEST_ROUTES.assetBaseUrl}/product-240-attachment-video-A/${fixture.assets.get("product-240-attachment-video-A").contentHash}`
      },
      {
        assetId: "product-240-attachment-text-A",
        contentHash: fixture.assets.get("product-240-attachment-text-A").contentHash,
        mimeType: "application/pdf",
        bytes: fixture.assets.get("product-240-attachment-text-A").bytes,
        assetType: "text",
        fileId: "text-A",
        originalName: "guidewire-A.pdf",
        displayOrder: 2,
        url: `${TEST_ROUTES.assetBaseUrl}/product-240-attachment-text-A/${fixture.assets.get("product-240-attachment-text-A").contentHash}`
      }
    ])
    expect(installedState.activeReleaseId).toBe(fixture.probe.releaseId)
    expect(installedState.releases).toHaveLength(1)
    expect(installedState.releases[0].state).toBe("active")
    expect(statuses).toEqual(["checking", "downloading", "verifying", "ready"])
  })

  it("maps product detail attachments from release documents and includes them in document integrity", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "A" })
    })
    const detailDocument = fixture.documents.get("product-detail-240")

    const mapped = mapReleaseDocumentPayload(detailDocument)
    const mutated = {
      ...detailDocument,
      attachments: detailDocument.attachments.map((attachment, index) =>
        index === 0 ? { ...attachment, originalName: "changed-name.png" } : attachment
      )
    }

    expect(mapped.attachments.map((attachment) => attachment.assetType)).toEqual(["image", "video", "text"])
    expect(mapped.attachments[1]).toMatchObject({
      assetId: "product-240-attachment-video-A",
      fileId: "video-A",
      originalName: "guidewire-A.mp4",
      mimeType: "video/mp4",
      displayOrder: 1
    })
    expect(fixture.manifest.assets.map((asset) => asset.assetType)).toEqual(
      expect.arrayContaining(["image", "audio", "video", "text"])
    )
    expect(createDocumentIntegrityPayload(mutated)).not.toBe(createDocumentIntegrityPayload(detailDocument))
  })

  it("maps product detail attachments published as external file URL references", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "URL-ATTACHMENT" })
    })
    const detailDocument = structuredClone(fixture.documents.get("product-detail-240"))
    const externalUrl =
      "/admin-api/infra/file/28/get/showroom/product-attachments/20260708/guidewire-url-attachment.mp4"
    detailDocument.attachments = [
      {
        assetType: "video",
        assetId: "product-240-attachment-video-url",
        contentHash: "hash-video-url",
        fileId: "uploaded-video-1",
        originalName: "guidewire-url-attachment.mp4",
        mimeType: "video/mp4",
        bytes: 223344,
        displayOrder: 0,
        url: externalUrl
      }
    ]
    detailDocument.contentHash = await createSha256Hex(createDocumentIntegrityPayload(detailDocument))
    fixture.documents.set("product-detail-240", detailDocument)
    fixture.manifest.documents = fixture.manifest.documents.map((entry) =>
      entry.documentId === "product-detail-240"
        ? {
            ...entry,
            contentHash: detailDocument.contentHash,
            bytes: new TextEncoder().encode(JSON.stringify(detailDocument)).byteLength
          }
        : entry
    )
    fixture.manifest.manifestHash = await createSha256Hex(createManifestIntegrityPayload(fixture.manifest))
    fixture.probe.manifestHash = fixture.manifest.manifestHash
    const storage = createTestStorage()
    const fetchImpl = createFixtureFetch(fixture)
    let activeConfig = null

    await createTestRuntime({
      fetchImpl,
      storage
    }).start({
      onActiveConfig: (payload) => {
        activeConfig = payload.config
      }
    })

    const requestedUrls = fetchImpl.mock.calls.map(([url]) => url)
    expect(mapReleaseDocumentPayload(detailDocument).attachments[0]).toMatchObject({
      assetType: "video",
      assetId: "product-240-attachment-video-url",
      contentHash: "hash-video-url",
      fileId: "uploaded-video-1",
      originalName: "guidewire-url-attachment.mp4",
      mimeType: "video/mp4",
      bytes: 223344,
      displayOrder: 0,
      url: externalUrl
    })
    expect(activeConfig.showrooms[0].products[0].attachments[0]).toMatchObject({
      assetType: "video",
      assetId: "product-240-attachment-video-url",
      contentHash: "hash-video-url",
      fileId: "uploaded-video-1",
      originalName: "guidewire-url-attachment.mp4",
      url: externalUrl
    })
    expect(requestedUrls.some((url) => url.includes("uploaded-video-1"))).toBe(false)
  })

  it("maps product rectangle layout from release documents into the installed showroom config", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "LAYOUT" })
    })
    const websiteIndex = mapReleaseDocumentPayload(fixture.documents.get("website-index"))
    const runtime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage: createTestStorage()
    })
    let activeConfig = null

    await runtime.start({
      onActiveConfig: (payload) => {
        activeConfig = payload.config
      }
    })

    expect(websiteIndex.showrooms[0].items[0].layout).toEqual({ x: 0, y: 0, width: 1, height: 1 })
    expect(activeConfig.showrooms[0].products[0].layout).toEqual({ x: 0, y: 0, width: 1, height: 1 })
  })

  it("maps mixed product and award items from release documents into the installed showroom config", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "AWARD" })
    })
    const websiteIndexDocument = fixture.documents.get("website-index")
    websiteIndexDocument.showrooms[0].items = [
      ...websiteIndexDocument.showrooms[0].items,
      {
        itemType: "AWARD",
        itemId: "88",
        itemCode: "AWARD-088",
        nameCn: "年度创新奖",
        nameEn: "Annual Innovation Award",
        issuer: "上海市科学技术委员会",
        awardDateText: "2026",
        previewImage: websiteIndexDocument.showrooms[0].items[0].previewImage,
        layoutX: 0.1,
        layoutY: 0.1,
        layoutWidth: 0.4,
        layoutHeight: 0.4,
        detailDocumentId: "award-detail-88"
      }
    ]
    fixture.documents.set("award-detail-88", {
      documentId: "award-detail-88",
      kind: "award-detail",
      releaseId: fixture.probe.releaseId,
      contentHash: "hash-award-detail-88",
      awardId: "88",
      nameCn: "年度创新奖",
      nameEn: "Annual Innovation Award",
      descriptionZh: "奖项中文讲解",
      descriptionEn: "Award narration",
      issuer: "上海市科学技术委员会",
      awardDateText: "2026",
      audioZh: websiteIndexDocument.company.audioZh,
      audioEn: websiteIndexDocument.company.audioEn
    })
    const websiteIndex = mapReleaseDocumentPayload(websiteIndexDocument)

    const activeConfig = await mapInstalledReleaseDocumentsToShowroomConfig({
      websiteIndex,
      productDetails: {
        "product-detail-240": mapReleaseDocumentPayload(fixture.documents.get("product-detail-240")),
        "award-detail-88": mapReleaseDocumentPayload(fixture.documents.get("award-detail-88"))
      },
      assetUrlResolver: async (asset) => `/assets/${asset.assetId}/${asset.contentHash}`
    })

    expect(activeConfig.showrooms[0].products).toHaveLength(2)
    expect(activeConfig.showrooms[0].products[1]).toMatchObject({
      itemType: "AWARD",
      id: "88",
      code: "AWARD-088",
      nameCn: "年度创新奖",
      issuer: "上海市科学技术委员会",
      awardDateText: "2026",
      subtitleZh: "奖项中文讲解",
      subtitleEn: "Award narration"
    })
  })

  it("maps released product collections without mixed items into the installed showroom config", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "PRODUCTS" })
    })
    const websiteIndexDocument = fixture.documents.get("website-index")
    websiteIndexDocument.showrooms[0].products = websiteIndexDocument.showrooms[0].items.map((item) => ({
      productId: item.itemId,
      productCode: item.itemCode,
      nameCn: item.nameCn,
      nameEn: item.nameEn,
      incompleteFlag: item.incompleteFlag,
      previewImage: item.previewImage,
      detailDocumentId: item.detailDocumentId
    }))
    delete websiteIndexDocument.showrooms[0].items
    const websiteIndex = mapReleaseDocumentPayload(websiteIndexDocument)

    const activeConfig = await mapInstalledReleaseDocumentsToShowroomConfig({
      websiteIndex,
      productDetails: {
        "product-detail-240": mapReleaseDocumentPayload(fixture.documents.get("product-detail-240"))
      },
      assetUrlResolver: async (asset) => `/assets/${asset.assetId}/${asset.contentHash}`
    })

    expect(websiteIndex.showrooms[0].items[0]).toMatchObject({
      itemType: "PRODUCT",
      itemId: "240",
      itemCode: "E2E-PUBLISH-PRODUCTS",
      layout: {
        x: 0,
        y: 0,
        width: 1,
        height: 1
      }
    })
    expect(activeConfig.showrooms[0].products[0].bilingualPublicFields[2]).toEqual({
      fieldCode: "product_owner_type",
      labelZh: "持证人",
      labelEn: "License Holder",
      valueZh: "瑛泰医疗",
      valueEn: "int-medical"
    })
  })

  it("fails fast when release website-index omits mixed items and product collections", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "NO-ITEMS" })
    })
    const websiteIndexDocument = fixture.documents.get("website-index")
    delete websiteIndexDocument.showrooms[0].items

    expect(() => mapReleaseDocumentPayload(websiteIndexDocument)).toThrow(
      "showrooms[0].items or showrooms[0].products is required."
    )
  })

  it("fails fast when release website-index omits all layout fields", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "LEGACY-LAYOUT" })
    })
    const websiteIndexDocument = fixture.documents.get("website-index")
    delete websiteIndexDocument.showrooms[0].items[0].layoutX
    delete websiteIndexDocument.showrooms[0].items[0].layoutY
    delete websiteIndexDocument.showrooms[0].items[0].layoutWidth
    delete websiteIndexDocument.showrooms[0].items[0].layoutHeight

    expect(() => mapReleaseDocumentPayload(websiteIndexDocument)).toThrow("SHOWROOM_PRODUCT_LAYOUT_MISSING")
  })

  it("fails fast when release website-index omits layout for multiple products", async () => {
    const websiteConfig = createWebsiteConfigPayload({ releaseLabel: "LEGACY-MULTI-LAYOUT" })
    websiteConfig.showrooms[0].products.push({
      ...websiteConfig.showrooms[0].products[0],
      productId: 241,
      productCode: "P-241",
      nameCn: "第二产品",
      nameEn: "Second Product"
    })
    const fixture = await createMockShowroomReleaseFixture({ websiteConfig })
    const websiteIndexDocument = fixture.documents.get("website-index")
    for (const product of websiteIndexDocument.showrooms[0].items) {
      delete product.layoutX
      delete product.layoutY
      delete product.layoutWidth
      delete product.layoutHeight
    }

    expect(() => mapReleaseDocumentPayload(websiteIndexDocument)).toThrow("SHOWROOM_PRODUCT_LAYOUT_MISSING")
  })

  it("fails fast when release website-index omits layout for many products", async () => {
    const websiteConfig = createWebsiteConfigPayload({ releaseLabel: "LEGACY-GRID-LAYOUT" })
    websiteConfig.showrooms[0].products = Array.from({ length: 6 }, (_, index) => ({
      ...websiteConfig.showrooms[0].products[0],
      productId: 240 + index,
      productCode: `P-${240 + index}`,
      nameCn: `产品 ${index + 1}`,
      nameEn: `Product ${index + 1}`
    }))
    const fixture = await createMockShowroomReleaseFixture({ websiteConfig })
    const websiteIndexDocument = fixture.documents.get("website-index")
    for (const product of websiteIndexDocument.showrooms[0].items) {
      delete product.layoutX
      delete product.layoutY
      delete product.layoutWidth
      delete product.layoutHeight
    }

    expect(() => mapReleaseDocumentPayload(websiteIndexDocument)).toThrow("SHOWROOM_PRODUCT_LAYOUT_MISSING")
  })

  it("installs a release when a product detail document omits attachments", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "LEGACY" })
    })
    const detailDocument = fixture.documents.get("product-detail-240")
    delete detailDocument.attachments
    detailDocument.contentHash = await createSha256Hex(createDocumentIntegrityPayload(detailDocument))
    fixture.manifest.documents = fixture.manifest.documents.map((entry) =>
      entry.documentId === detailDocument.documentId
        ? {
            ...entry,
            contentHash: detailDocument.contentHash,
            bytes: new TextEncoder().encode(JSON.stringify(detailDocument)).byteLength
          }
        : entry
    )
    fixture.manifest.manifestHash = await createSha256Hex(createManifestIntegrityPayload(fixture.manifest))
    fixture.probe.manifestHash = fixture.manifest.manifestHash

    const runtime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage: createTestStorage()
    })
    let activeConfig = null

    await runtime.start({
      onActiveConfig: (payload) => {
        activeConfig = payload.config
      }
    })

    expect(activeConfig.showrooms[0].products[0].attachments).toEqual([])
  })

  it("installs a release when the website index omits showroom audio assets", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "NO-HALL-AUDIO" })
    })
    const websiteIndex = fixture.documents.get("website-index")
    delete websiteIndex.showrooms[0].audioZh
    delete websiteIndex.showrooms[0].audioEn
    websiteIndex.contentHash = await createSha256Hex(createDocumentIntegrityPayload(websiteIndex))
    fixture.manifest.documents = fixture.manifest.documents.map((entry) =>
      entry.documentId === websiteIndex.documentId
        ? {
            ...entry,
            contentHash: websiteIndex.contentHash,
            bytes: new TextEncoder().encode(JSON.stringify(websiteIndex)).byteLength
          }
        : entry
    )
    fixture.manifest.manifestHash = await createSha256Hex(createManifestIntegrityPayload(fixture.manifest))
    fixture.probe.manifestHash = fixture.manifest.manifestHash

    const runtime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage: createTestStorage()
    })
    let activeConfig = null

    await runtime.start({
      onActiveConfig: (payload) => {
        activeConfig = payload.config
      }
    })

    expect(activeConfig.showrooms[0].audioZh).toBe("")
    expect(activeConfig.showrooms[0].audioEn).toBe("")
  })

  it("installs a release when a product Chinese name is explicitly empty", async () => {
    const websiteConfig = createWebsiteConfigPayload({ releaseLabel: "EMPTY-CN" })
    websiteConfig.showrooms[0].products[0].nameCn = ""
    websiteConfig.showrooms[0].products[0].bilingualPublicFields[0].valueZh = ""
    const fixture = await createMockShowroomReleaseFixture({ websiteConfig })
    const runtime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage: createTestStorage()
    })
    let activeConfig = null

    await runtime.start({
      onActiveConfig: (payload) => {
        activeConfig = payload.config
      }
    })

    expect(activeConfig.showrooms[0].products[0].nameCn).toBe("")
    expect(activeConfig.showrooms[0].products[0].bilingualPublicFields[0].valueZh).toBe("")
  })

  it("accepts the live backend manifest when the declared manifestHash matches the current probe but manifest entry order differs", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "A" })
    })
    fixture.manifest = {
      ...fixture.manifest,
      documents: [...fixture.manifest.documents].reverse(),
      assets: [...fixture.manifest.assets].reverse()
    }

    const runtime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage: createTestStorage()
    })

    let activeReleaseId = ""
    await runtime.start({
      onActiveConfig: (payload) => {
        activeReleaseId = payload.activeReleaseId
      }
    })

    expect(activeReleaseId).toBe(fixture.probe.releaseId)
  })

  it("keeps the current active release and records the failure when a new asset fails verification", async () => {
    const storage = createTestStorage()
    const fixtureA = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "A" }),
      releaseId: "20260523T101500Z-a1b2c3d4e5f6"
    })
    const fixtureB = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "B" }),
      releaseId: "20260523T111500Z-f6e5d4c3b2a1"
    })

    const runtimeA = createTestRuntime({
      fetchImpl: createFixtureFetch(fixtureA),
      storage
    })
    await runtimeA.start()

    const corruptAssetKey = Array.from(fixtureB.buildRoutes(TEST_ROUTES).assetUrls.keys()).find((key) =>
      key.startsWith("product-240-audio-en::")
    )
    const runtimeB = createTestRuntime({
      fetchImpl: createFixtureFetch(fixtureB, { corruptAssetKey }),
      storage
    })

    let readyConfig = null
    let failureStatus = null

    await runtimeB.start({
      onActiveConfig: (payload) => {
        readyConfig = payload.config
      },
      onStatus: (status) => {
        if (status.phase === "update-failed") {
          failureStatus = status
        }
      }
    })
    const installedState = await runtimeB.inspectInstalledState()

    expect(readyConfig.company.subtitleZh).toBe("公司中文讲解 A")
    expect(failureStatus.failureCode).toBe("SHOWROOM_RELEASE_ASSET_HASH_MISMATCH")
    expect(failureStatus.message).toContain(`当前仍运行 release ${fixtureA.probe.releaseId}`)
    expect(failureStatus.message).toContain(`目标 release ${fixtureB.probe.releaseId}`)
    expect(failureStatus.message).toContain("assetId=product-240-audio-en")
    expect(failureStatus.message).toContain("contentHash=")
    expect(failureStatus.failureDetails).toMatchObject({
      releaseId: fixtureB.probe.releaseId,
      assetId: "product-240-audio-en"
    })
    expect(installedState.activeReleaseId).toBe(fixtureA.probe.releaseId)
    expect(installedState.syncFailure?.targetReleaseId).toBe(fixtureB.probe.releaseId)
    expect(installedState.syncFailure?.failureCode).toBe("SHOWROOM_RELEASE_ASSET_HASH_MISMATCH")
    expect(installedState.syncFailure?.failureDetails).toMatchObject({
      releaseId: fixtureB.probe.releaseId,
      assetId: "product-240-audio-en"
    })
  })

  it("fails fast when current probing fails instead of rendering a stale cached release", async () => {
    const storage = createTestStorage()
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "A" })
    })

    const installerRuntime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage
    })
    await installerRuntime.start()

    const offlineRuntime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixture, { failCurrent: true }),
      storage
    })

    const activations = []
    let failureStatus = null
    await expect(
      offlineRuntime.start({
        onActiveConfig: (payload) => {
          activations.push(payload)
        },
        onStatus: (status) => {
          if (status.phase === "update-failed") {
            failureStatus = status
          }
        }
      })
    ).rejects.toMatchObject({
      code: "NETWORK_DOWN",
      message: expect.stringContaining("SHOWROOM_RELEASE_CURRENT_UNAVAILABLE")
    })

    expect(activations).toHaveLength(0)
    expect(failureStatus?.message ?? "").toContain("更新失败")
    expect((await offlineRuntime.inspectInstalledState()).activeReleaseId).toBe(fixture.probe.releaseId)
  })

  it("repairs an active release when a cached image asset is missing locally", async () => {
    const storage = createTestStorage()
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "A" })
    })

    await createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage
    }).start()

    const companyImage = fixture.manifest.assets.find((asset) => asset.assetId === "company-home-image")
    await storage.deleteAsset(companyImage.assetId, companyImage.contentHash)
    expect(await storage.inspectAssetKeys()).not.toContain(`${companyImage.assetId}::${companyImage.contentHash}`)

    const fetchImpl = createFixtureFetch(fixture)
    const statuses = []
    let activeConfig = null
    await createTestRuntime({
      fetchImpl,
      storage
    }).start({
      onActiveConfig: (payload) => {
        activeConfig = payload.config
      },
      onStatus: (status) => {
        statuses.push(status.phase)
      }
    })

    const requestedUrls = fetchImpl.mock.calls.map(([url]) => url)
    expect(statuses).toContain("cache-corrupted")
    expect(requestedUrls).toContain(`${TEST_ROUTES.assetBaseUrl}/${companyImage.assetId}/${companyImage.contentHash}`)
    expect(activeConfig.company.homeImage).toContain(`${TEST_ROUTES.assetBaseUrl}/${companyImage.assetId}/`)
    expect(await storage.inspectAssetKeys()).toContain(`${companyImage.assetId}::${companyImage.contentHash}`)
  })

  it("repairs an active release when the cached website index omits mixed items", async () => {
    const storage = createTestStorage()
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "A" })
    })

    await createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage
    }).start()

    const cachedWebsiteIndex = structuredClone(fixture.documents.get("website-index"))
    delete cachedWebsiteIndex.showrooms[0].items
    await storage.putDocument(fixture.probe.releaseId, cachedWebsiteIndex)

    const fetchImpl = createFixtureFetch(fixture)
    const statuses = []
    let activeConfig = null
    await createTestRuntime({
      fetchImpl,
      storage
    }).start({
      onActiveConfig: (payload) => {
        activeConfig = payload.config
      },
      onStatus: (status) => {
        statuses.push(status.phase)
      }
    })

    const requestedUrls = fetchImpl.mock.calls.map(([url]) => url)
    expect(statuses).toContain("cache-corrupted")
    expect(requestedUrls).toContain(TEST_ROUTES.currentEndpoint)
    expect(requestedUrls).toContain(fixture.buildRoutes(TEST_ROUTES).manifestUrl)
    expect(activeConfig.showrooms[0].products).toHaveLength(1)
  })

  it("normalizes old product owner fields from an already installed release document", async () => {
    const storage = createTestStorage()
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "A" })
    })

    await createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage
    }).start()
    await storage.putDocument(fixture.probe.releaseId, fixture.documents.get("product-detail-240"))

    const runtime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage
    })

    let bootConfig = null
    await runtime.start({
      onActiveConfig: (payload) => {
        bootConfig = payload.config
      }
    })

    const ownerField = bootConfig.showrooms[0].products[0].bilingualPublicFields[2]
    expect(ownerField).toEqual({
      fieldCode: "product_owner_type",
      labelZh: "持证人",
      labelEn: "License Holder",
      valueZh: "瑛泰医疗",
      valueEn: "int-medical"
    })
  })

  it("boots an installed release when the cached website index omits showroom audio assets", async () => {
    const storage = createTestStorage()
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "CACHED-NO-HALL-AUDIO" })
    })

    await createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage
    }).start()
    const cachedWebsiteIndex = structuredClone(fixture.documents.get("website-index"))
    delete cachedWebsiteIndex.showrooms[0].audioZh
    delete cachedWebsiteIndex.showrooms[0].audioEn
    await storage.putDocument(fixture.probe.releaseId, cachedWebsiteIndex)

    const runtime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage
    })
    let bootConfig = null

    await runtime.start({
      onActiveConfig: (payload) => {
        bootConfig = payload.config
      }
    })

    expect(bootConfig.showrooms[0].audioZh).toBe("")
    expect(bootConfig.showrooms[0].audioEn).toBe("")
  })

  it("fails fast on the first install when the configured local quota cannot fit the full release", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "A" })
    })
    const runtime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage: createTestStorage(),
      maxLocalCacheBytes: fixture.probe.installBytes - 1
    })

    await expect(runtime.start()).rejects.toMatchObject({
      code: "SHOWROOM_RELEASE_QUOTA_EXCEEDED"
    })
  })

  it("clears non-active failed install remnants before the quota precheck", async () => {
    const storage = createTestStorage()
    const failedFixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "failed" }),
      releaseId: "20260525T010000Z-failed"
    })
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "B" }),
      releaseId: "20260525T020000Z-b2"
    })
    await storage.putRelease({
      ...failedFixture.probe,
      manifest: failedFixture.manifest,
      manifestBytes: JSON.stringify(failedFixture.manifest).length,
      state: "staging",
      installedAt: "2026-05-25T01:00:00Z",
      lastVerifiedAt: "",
      failureAt: "",
      failureCode: "",
      failedStep: ""
    })

    const runtime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage,
      maxLocalCacheBytes: fixture.probe.installBytes + 1
    })

    await runtime.start()

    const installedState = await runtime.inspectInstalledState()
    expect(installedState.activeReleaseId).toBe(fixture.probe.releaseId)
    expect(installedState.releases.map((release) => release.releaseId)).toEqual([fixture.probe.releaseId])
  })

  it("retains at most two verified releases and preserves shared asset hashes during GC", async () => {
    const storage = createTestStorage()
    const fixtureA = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "A", sharedCompanyImage: true }),
      releaseId: "20260523T101500Z-a1"
    })
    const fixtureB = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "B", sharedCompanyImage: true }),
      releaseId: "20260523T111500Z-b2"
    })
    const fixtureC = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "C", sharedCompanyImage: true }),
      releaseId: "20260523T121500Z-c3"
    })

    await createTestRuntime({
      fetchImpl: createFixtureFetch(fixtureA),
      storage,
      maxLocalReleases: 2
    }).start()
    await createTestRuntime({
      fetchImpl: createFixtureFetch(fixtureB),
      storage,
      maxLocalReleases: 2
    }).start()
    await createTestRuntime({
      fetchImpl: createFixtureFetch(fixtureC),
      storage,
      maxLocalReleases: 2
    }).start()

    const installedState = await createTestRuntime({
      fetchImpl: createFixtureFetch(fixtureC),
      storage,
      maxLocalReleases: 2
    }).inspectInstalledState()
    const assetKeys = await storage.inspectAssetKeys()

    expect(installedState.activeReleaseId).toBe(fixtureC.probe.releaseId)
    expect(installedState.releases).toHaveLength(2)
    expect(installedState.releases.map((release) => release.releaseId)).toEqual([
      fixtureC.probe.releaseId,
      fixtureB.probe.releaseId
    ])
    expect(assetKeys.filter((key) => key.startsWith("company-home-image::"))).toHaveLength(1)
  })

  it("removes assets that are no longer referenced after release retention deletes old records", async () => {
    const storage = createTestStorage()
    const fixtureA = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "A", sharedCompanyImage: false }),
      releaseId: "20260601T030434Z-be276b74dfa8-428f69663d1f"
    })
    const fixtureB = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "B", sharedCompanyImage: false }),
      releaseId: "20260601T053334Z-be276b74dfa8-428f69663d1f"
    })

    await createTestRuntime({
      fetchImpl: createFixtureFetch(fixtureA),
      storage,
      maxLocalReleases: 1
    }).start()
    await createTestRuntime({
      fetchImpl: createFixtureFetch(fixtureB),
      storage,
      maxLocalReleases: 1
    }).start()

    const fixtureBAssetKeys = new Set(fixtureB.manifest.assets.map((asset) => `${asset.assetId}::${asset.contentHash}`))
    const assetKeys = await storage.inspectAssetKeys()
    const orphanedKeys = assetKeys.filter((key) => !fixtureBAssetKeys.has(key))
    const installedState = await createTestRuntime({
      fetchImpl: createFixtureFetch(fixtureB),
      storage
    }).inspectInstalledState()

    expect(installedState.releases).toHaveLength(1)
    expect(orphanedKeys).toEqual([])
  })

  it("recomputes quota after pruning stale target assets from an old failed browser state", async () => {
    const storage = createTestStorage()
    const fixtureA = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "A", sharedCompanyImage: false }),
      releaseId: "20260601T030434Z-be276b74dfa8-428f69663d1f"
    })
    const fixtureB = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "B", sharedCompanyImage: false }),
      releaseId: "20260601T053334Z-be276b74dfa8-428f69663d1f"
    })

    await createTestRuntime({
      fetchImpl: createFixtureFetch(fixtureA),
      storage
    }).start()

    const fixtureAAssetKeys = new Set(fixtureA.manifest.assets.map((asset) => `${asset.assetId}::${asset.contentHash}`))
    const orphanedTargetAssets = fixtureB.manifest.assets.filter((asset) => !fixtureAAssetKeys.has(`${asset.assetId}::${asset.contentHash}`))
    for (const asset of orphanedTargetAssets) {
      await storage.putAsset(asset, fixtureB.assets.get(asset.assetId).body)
    }

    const orphanedTargetBytes = orphanedTargetAssets.reduce((total, asset) => total + asset.bytes, 0)
    const maxLocalCacheBytes = fixtureA.probe.installBytes + fixtureB.probe.installBytes - orphanedTargetBytes + 1
    const runtime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixtureB),
      storage,
      maxLocalCacheBytes
    })
    let activeReleaseId = ""
    let failureStatus = null

    await runtime.start({
      onActiveConfig: (payload) => {
        activeReleaseId = payload.activeReleaseId
      },
      onStatus: (status) => {
        if (status.phase === "update-failed") {
          failureStatus = status
        }
      }
    })

    const installedState = await runtime.inspectInstalledState()
    const assetKeys = await storage.inspectAssetKeys()

    expect(activeReleaseId).toBe(fixtureA.probe.releaseId)
    expect(installedState.activeReleaseId).toBe(fixtureA.probe.releaseId)
    expect(failureStatus.failureCode).toBe("SHOWROOM_RELEASE_QUOTA_EXCEEDED")
    expect(assetKeys.some((key) => orphanedTargetAssets.some((asset) => key === `${asset.assetId}::${asset.contentHash}`))).toBe(false)
  })

  it("repairs a browser asset cache that throws an internal Cache.put error during install", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "CACHE-PUT" })
    })
    let shouldFailCachePut = true
    let repairCount = 0
    const backingStorage = createTestStorage()
    const storage = {
      withScope(nextScopeKey, overrides = {}) {
        const scopedStorage = backingStorage.withScope(nextScopeKey, overrides)
        return {
          ...scopedStorage,
          async putAsset(asset, bytes) {
            if (shouldFailCachePut) {
              shouldFailCachePut = false
              throw new Error("Failed to execute 'put' on 'Cache': Unexpected internal error.")
            }
            await scopedStorage.putAsset(asset, bytes)
          },
          async repairAssetStorageAfterWriteFailure() {
            repairCount += 1
            return true
          }
        }
      }
    }
    const runtime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage
    })
    let activeReleaseId = ""

    await runtime.start({
      onActiveConfig: (payload) => {
        activeReleaseId = payload.activeReleaseId
      }
    })

    const installedState = await runtime.inspectInstalledState()
    const assetKeys = await backingStorage.withScope(createShowroomScopeKey(TEST_SCOPE)).inspectAssetKeys()

    expect(repairCount).toBe(1)
    expect(activeReleaseId).toBe(fixture.probe.releaseId)
    expect(installedState.activeReleaseId).toBe(fixture.probe.releaseId)
    expect(assetKeys).toHaveLength(fixture.manifest.assets.length)
  })

  it("retries browser asset storage repair when the first repair attempt still cannot store the asset", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "CACHE-PUT-SECOND-REPAIR" })
    })
    const targetAsset = fixture.manifest.assets.find((asset) => asset.assetId === "product-240-audio-zh")
    let failedTargetWrites = 0
    const repairAttempts = []
    const backingStorage = createTestStorage()
    const storage = {
      withScope(nextScopeKey, overrides = {}) {
        const scopedStorage = backingStorage.withScope(nextScopeKey, overrides)
        return {
          ...scopedStorage,
          async putAsset(asset, bytes) {
            if (asset.assetId === targetAsset.assetId && failedTargetWrites < 2) {
              failedTargetWrites += 1
              throw new Error(
                failedTargetWrites === 1
                  ? "Failed to execute 'put' on 'Cache': Unexpected internal error."
                  : "IndexedDB transaction aborted while storing asset bytes."
              )
            }
            await scopedStorage.putAsset(asset, bytes)
          },
          async repairAssetStorageAfterWriteFailure(_error, options = {}) {
            repairAttempts.push(options.attempt)
            return options.attempt <= 2
          }
        }
      }
    }
    const runtime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage,
      syncConcurrency: 1
    })
    let activeReleaseId = ""

    await runtime.start({
      onActiveConfig: (payload) => {
        activeReleaseId = payload.activeReleaseId
      }
    })

    const installedState = await runtime.inspectInstalledState()
    const assetKeys = await backingStorage.withScope(createShowroomScopeKey(TEST_SCOPE)).inspectAssetKeys()

    expect(repairAttempts).toEqual([1, 2])
    expect(failedTargetWrites).toBe(2)
    expect(activeReleaseId).toBe(fixture.probe.releaseId)
    expect(installedState.activeReleaseId).toBe(fixture.probe.releaseId)
    expect(assetKeys).toHaveLength(fixture.manifest.assets.length)
  })

  it("keeps polling after start and switches to a newer release without a manual reload", async () => {
    const storage = createTestStorage()
    const fixtureA = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "A" }),
      releaseId: "20260524T101500Z-a1"
    })
    const fixtureB = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "B" }),
      releaseId: "20260524T111500Z-b2"
    })
    const scheduledTasks = []
    const scheduleSync = vi.fn((callback, delayMs) => {
      const task = { callback, delayMs, cancelled: false }
      scheduledTasks.push(task)
      return task
    })
    const cancelScheduledSync = vi.fn((task) => {
      if (task) {
        task.cancelled = true
      }
    })
    let activeFixture = fixtureA
    const fetchA = createFixtureFetch(fixtureA)
    const fetchB = createFixtureFetch(fixtureB)
    const fetchImpl = vi.fn((url, init) => (activeFixture === fixtureA ? fetchA : fetchB)(url, init))
    const activations = []

    const runtime = createTestRuntime({
      fetchImpl,
      storage,
      pollIntervalMs: 1000,
      scheduleSync,
      cancelScheduledSync
    })

    await runtime.start({
      onActiveConfig: (payload) => {
        activations.push(payload)
      }
    })

    expect(activations).toHaveLength(1)
    expect(activations[0].activeReleaseId).toBe(fixtureA.probe.releaseId)
    expect(scheduledTasks).toHaveLength(1)
    expect(scheduledTasks[0].delayMs).toBe(1000)

    activeFixture = fixtureB
    const firstScheduledTask = scheduledTasks.shift()
    await firstScheduledTask.callback()

    expect(activations).toHaveLength(2)
    expect(activations[1].activeReleaseId).toBe(fixtureB.probe.releaseId)
    expect(activations[1].config.company.subtitleZh).toBe("公司中文讲解 B")
    expect((await runtime.inspectInstalledState()).activeReleaseId).toBe(fixtureB.probe.releaseId)
  })

  it("installs a new release with shared cached assets when only documents add disk usage", async () => {
    const storage = createTestStorage()
    const websiteConfigA = createWebsiteConfigPayload({ releaseLabel: "A" })
    const websiteConfigB = structuredClone(websiteConfigA)
    websiteConfigB.company.subtitleZh = "公司中文讲解 B"
    websiteConfigB.showrooms[0].products[0].subtitleZh = "发布入口讲解稿 B"
    const fixtureA = await createMockShowroomReleaseFixture({
      websiteConfig: websiteConfigA,
      releaseId: "20260524T163700Z-e03a7b68bf1a",
      publishedAt: "2026-05-24T16:37:00Z"
    })
    const fixtureB = await createMockShowroomReleaseFixture({
      websiteConfig: websiteConfigB,
      releaseId: "20260524T163916Z-e03a7b68bf1a",
      publishedAt: "2026-05-24T16:39:17Z"
    })
    const fixtureBAssetBytes = Array.from(fixtureB.assets.values()).reduce((total, asset) => total + asset.bytes, 0)
    const fixtureBNonAssetBytes = fixtureB.probe.installBytes - fixtureBAssetBytes
    const maxLocalCacheBytes = fixtureA.probe.installBytes + fixtureBNonAssetBytes + 1

    await createTestRuntime({
      fetchImpl: createFixtureFetch(fixtureA),
      storage,
      maxLocalCacheBytes
    }).start()

    let activeConfig = null
    let activeReleaseId = ""
    const updatedRuntime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixtureB),
      storage,
      maxLocalCacheBytes
    })
    await updatedRuntime.start({
      onActiveConfig: (payload) => {
        activeConfig = payload.config
        activeReleaseId = payload.activeReleaseId
      }
    })

    expect(activeReleaseId).toBe(fixtureB.probe.releaseId)
    expect(activeConfig.company.subtitleZh).toBe("公司中文讲解 B")
    expect((await updatedRuntime.inspectInstalledState()).activeReleaseId).toBe(fixtureB.probe.releaseId)
  })

  it("cancels the pending poll when runtime is disposed", async () => {
    const fixture = await createMockShowroomReleaseFixture({
      websiteConfig: createWebsiteConfigPayload({ releaseLabel: "A" })
    })
    const scheduledTasks = []
    const scheduleSync = vi.fn((callback, delayMs) => {
      const task = { callback, delayMs, cancelled: false }
      scheduledTasks.push(task)
      return task
    })
    const cancelScheduledSync = vi.fn((task) => {
      if (task) {
        task.cancelled = true
      }
    })

    const runtime = createTestRuntime({
      fetchImpl: createFixtureFetch(fixture),
      storage: createTestStorage(),
      pollIntervalMs: 1000,
      scheduleSync,
      cancelScheduledSync
    })

    await runtime.start()
    runtime.dispose()

    expect(scheduledTasks).toHaveLength(1)
    expect(cancelScheduledSync).toHaveBeenCalledWith(scheduledTasks[0])
    expect(scheduledTasks[0].cancelled).toBe(true)
  })
})
