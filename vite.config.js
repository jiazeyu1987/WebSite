import { defineConfig, loadEnv } from "vite"
import { createMockShowroomWebsiteConfig } from "./src/showroom-website-config.mock.js"
import { createMockShowroomReleaseFixture } from "./src/showroom-release-fixture.js"
import { createScopedShowroomRouteOptions } from "./src/showroom-api.js"

export default defineConfig(async ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "")
  const backendOrigin = env.VITE_SHOWROOM_BACKEND_ORIGIN || "http://127.0.0.1:48081"
  const useMockShowroom = env.VITE_SHOWROOM_USE_MOCK === "true"
  const entryShellHeaders = {
    "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
    Pragma: "no-cache",
    Expires: "0"
  }
  const mockRouteOptions = useMockShowroom
    ? createScopedShowroomRouteOptions({
        siteKey: env.VITE_SHOWROOM_SITE_KEY,
        stage: env.VITE_SHOWROOM_STAGE
      })
    : null
  const mockFixture = useMockShowroom
    ? await createMockShowroomReleaseFixture({
        websiteConfig: createMockShowroomWebsiteConfig()
      })
    : null
  const mockRoutes = mockFixture?.buildRoutes(mockRouteOptions)
  const proxy = {
    "/admin-api/infra/file": {
      target: backendOrigin,
      changeOrigin: true
    }
  }

  if (!useMockShowroom) {
    proxy["/showroom/sites"] = {
      target: backendOrigin,
      changeOrigin: true
    }
    proxy["/showroom/display"] = {
      target: backendOrigin,
      changeOrigin: true
    }
  }

  return {
    server: {
      headers: entryShellHeaders,
      middlewareMode: false,
      configureServer(server) {
        if (!useMockShowroom) {
          return
        }

        server.middlewares.use((req, res, next) => {
          if (!mockFixture || !mockRoutes || !req.url) {
            next()
            return
          }

          if (req.url === mockRoutes.currentEndpoint) {
            res.setHeader("Content-Type", "application/json; charset=utf-8")
            res.end(JSON.stringify(mockFixture.probe))
            return
          }

          if (req.url === mockRoutes.manifestUrl) {
            res.setHeader("Content-Type", "application/json; charset=utf-8")
            res.end(JSON.stringify(mockFixture.manifest))
            return
          }

          for (const [documentId, documentUrl] of mockRoutes.documentUrls.entries()) {
            if (req.url === documentUrl) {
              res.setHeader("Content-Type", "application/json; charset=utf-8")
              res.end(JSON.stringify(mockFixture.documents.get(documentId)))
              return
            }
          }

          for (const [assetKey, assetUrl] of mockRoutes.assetUrls.entries()) {
            if (req.url === assetUrl) {
              const asset = mockFixture.assets.get(assetKey.split("::")[0])
              res.setHeader("Content-Type", asset.mimeType)
              res.end(Buffer.from(asset.body))
              return
            }
          }

          next()
        })
      },
      proxy
    },
    preview: {
      headers: entryShellHeaders
    }
  }
})
