import { describe, expect, it } from "vitest"
import configFactory from "../vite.config.js"

describe("vite.config.js", () => {
  it("serves the Website shell with no-store entry headers in both dev and preview", async () => {
    const config = await configFactory({ mode: "test" })

    expect(config.server?.headers?.["Cache-Control"]).toContain("no-store")
    expect(config.server?.headers?.Pragma).toBe("no-cache")
    expect(config.preview?.headers?.["Cache-Control"]).toContain("no-store")
    expect(config.preview?.headers?.Pragma).toBe("no-cache")
  })

  it("proxies local showroom release and runtime settings endpoints to the backend", async () => {
    const config = await configFactory({ mode: "test" })

    expect(config.server?.proxy?.["/showroom/sites"]?.target).toBe("http://127.0.0.1:48081")
    expect(config.server?.proxy?.["/showroom/display"]?.target).toBe("http://127.0.0.1:48081")
  })
})
