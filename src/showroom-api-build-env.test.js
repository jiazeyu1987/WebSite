import { execFileSync } from "node:child_process"
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

describe("showroom production build env", () => {
  it("inlines the public showroom site key, stage, and kiosk release cache defaults into the production bundle", () => {
    const outDir = mkdtempSync(join(tmpdir(), "website-showroom-build-env-"))

    try {
      execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build", "--outDir", outDir, "--emptyOutDir"], {
        cwd: process.cwd(),
        env: {
          ...process.env,
          VITE_SHOWROOM_SITE_KEY: "yingtai-showroom",
          VITE_SHOWROOM_STAGE: "TEST"
        },
        stdio: "pipe"
      })

      const assetsDir = join(outDir, "assets")
      const bundleName = readdirSync(assetsDir).find((name) => /^index-.*\.js$/.test(name))
      expect(bundleName).toBeTruthy()

      const bundleText = readFileSync(join(assetsDir, bundleName), "utf-8")
      expect(bundleText).toContain("yingtai-showroom")
      expect(bundleText).toContain("TEST")
      expect(bundleText).toContain("3221225472")
      expect(bundleText).not.toContain("1073741824")
      expect(bundleText).not.toContain("VITE_SHOWROOM_SITE_KEY")
      expect(bundleText).not.toContain("VITE_SHOWROOM_STAGE")
    } finally {
      rmSync(outDir, { recursive: true, force: true })
    }
  })
})
