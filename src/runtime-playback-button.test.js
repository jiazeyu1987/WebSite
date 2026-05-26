// @vitest-environment jsdom

import { readFileSync } from "node:fs"
import { beforeEach, describe, expect, it } from "vitest"
import { createRuntimePlaybackButtonMarkup } from "./runtime-playback-button.js"

const runtimePlaybackStylesheet = readFileSync("src/runtime-playback-button.css", "utf-8")

const mountPlaybackButton = ({ isPlaying = false } = {}) => {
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
    size: "hero",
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

  it("renders the play button as a blue pill with a centered white icon", () => {
    const button = mountPlaybackButton()

    expect(button).not.toBeNull()
    expect(button?.getAttribute("aria-label")).toBe("Play narration")
    expect(button?.getAttribute("title")).toBe("Play narration")
    expect(button?.querySelector("[data-playback-icon]")?.getAttribute("data-icon-state")).toBe("play")

    const buttonStyle = window.getComputedStyle(button)
    const iconWrapStyle = window.getComputedStyle(button.querySelector(".runtime-playback-button__icon-wrap"))

    expect(buttonStyle.backgroundColor).toBe("rgb(37, 88, 167)")
    expect(buttonStyle.color).toBe("rgb(255, 255, 255)")
    expect(buttonStyle.borderTopWidth).toBe("0px")
    expect(buttonStyle.borderTopLeftRadius).toBe("999px")
    expect(buttonStyle.boxShadow).toBe("none")
    expect(buttonStyle.justifyContent).toBe("center")
    expect(iconWrapStyle.color).toBe("rgb(255, 255, 255)")
    expect(iconWrapStyle.filter).toBe("none")
  })

  it("keeps the pause state inside the same blue pill treatment", () => {
    const button = mountPlaybackButton({ isPlaying: true })

    expect(button).not.toBeNull()
    expect(button?.getAttribute("aria-label")).toBe("Pause narration")
    expect(button?.querySelector("[data-playback-icon]")?.getAttribute("data-icon-state")).toBe("pause")

    const buttonStyle = window.getComputedStyle(button)

    expect(buttonStyle.backgroundColor).toBe("rgb(37, 88, 167)")
    expect(buttonStyle.color).toBe("rgb(255, 255, 255)")
  })
})
