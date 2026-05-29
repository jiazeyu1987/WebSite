// @vitest-environment jsdom

import { readFileSync } from "node:fs"
import { beforeEach, describe, expect, it } from "vitest"
import { createRuntimePlaybackButtonMarkup } from "./runtime-playback-button.js"

const runtimePlaybackStylesheet = readFileSync("src/runtime-playback-button.css", "utf-8")

const mountPlaybackButton = ({ isPlaying = false, size = "hero" } = {}) => {
  document.head.innerHTML = ""
  document.body.innerHTML = ""

  const style = document.createElement("style")
  style.textContent = runtimePlaybackStylesheet
  document.head.append(style)

  const host = document.createElement("div")
  host.style.width = "396px"
  host.innerHTML = createRuntimePlaybackButtonMarkup({
    isPlaying,
    label: isPlaying ? "Pause narration" : "Play narration",
    size,
    buttonAttributes: {
      "data-test-playback": true
    }
  })
  document.body.append(host)

  return host.querySelector("[data-test-playback]")
}

describe("runtime playback button styles", () => {
  beforeEach(() => {
    document.head.innerHTML = ""
    document.body.innerHTML = ""
  })

  it("renders every play button size as the blue reference pill with a centered white icon", () => {
    for (const size of ["hero", "panel", "mobile"]) {
      const button = mountPlaybackButton({ size })

      expect(button).not.toBeNull()
      expect(button?.getAttribute("aria-label")).toBe("Play narration")
      expect(button?.getAttribute("title")).toBe("Play narration")
      expect(button?.querySelector("[data-playback-icon]")?.getAttribute("data-icon-state")).toBe("play")
      expect(button?.querySelector("[data-button-control-icon]")).toBeNull()

      const buttonStyle = window.getComputedStyle(button)
      const iconWrapStyle = window.getComputedStyle(button.querySelector(".runtime-playback-button__icon-wrap"))
      const iconStyle = window.getComputedStyle(button.querySelector("[data-playback-icon]"))

      expect(buttonStyle.backgroundColor).toBe("rgb(37, 88, 167)")
      expect(buttonStyle.color).toBe("rgb(255, 255, 255)")
      expect(buttonStyle.borderTopWidth).toBe("0px")
      expect(buttonStyle.borderTopLeftRadius).toBe("999px")
      expect(buttonStyle.borderTopRightRadius).toBe("999px")
      expect(buttonStyle.borderBottomRightRadius).toBe("999px")
      expect(buttonStyle.borderBottomLeftRadius).toBe("999px")
      expect(buttonStyle.boxShadow).toBe("none")
      expect(buttonStyle.justifyContent).toBe("center")
      expect(iconWrapStyle.color).toBe("rgb(255, 255, 255)")
      expect(iconWrapStyle.filter).toBe("none")
      expect(iconStyle.display).toBe("block")
      expect(iconStyle.fill).toBe("currentColor")
    }
  })

  it("keeps the pause state in the same blue reference pill treatment", () => {
    const button = mountPlaybackButton({ isPlaying: true })

    expect(button).not.toBeNull()
    expect(button?.getAttribute("aria-label")).toBe("Pause narration")
    expect(button?.querySelector("[data-playback-icon]")?.getAttribute("data-icon-state")).toBe("pause")
    expect(button?.querySelector("[data-button-control-icon]")).toBeNull()
    expect(button?.querySelectorAll("[data-playback-icon] rect")).toHaveLength(2)

    const buttonStyle = window.getComputedStyle(button)

    expect(buttonStyle.backgroundColor).toBe("rgb(37, 88, 167)")
    expect(buttonStyle.color).toBe("rgb(255, 255, 255)")
  })
})
