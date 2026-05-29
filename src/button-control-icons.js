export const BUTTON_CONTROL_ICON_IDS = Object.freeze([
  "kiosk-language-cn",
  "kiosk-language-eng",
  "audio-muted",
  "audio-on",
  "narration-panel-expand",
  "narration-panel-collapse",
  "narration-play",
  "narration-pause",
  "detail-settings",
  "back-home",
  "back-showroom",
  "reload",
  "previous-showroom",
  "next-showroom",
  "home-hero-entry",
  "product-card",
  "showroom-segment-cn",
  "showroom-segment-en",
  "company-profile-cn",
  "company-profile-en",
  "retry-cn",
  "retry-en"
])

export const BUTTON_CONTROL_ICON_PATHS = Object.freeze(
  Object.fromEntries(BUTTON_CONTROL_ICON_IDS.map((id) => [id, `/button-control-icons/${id}.png`]))
)

const escapeAttribute = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")

const serializeAttributes = (attributes = {}) =>
  Object.entries(attributes)
    .filter(([, value]) => value !== false && value !== null && value !== undefined)
    .map(([name, value]) => (value === true ? name : `${name}="${escapeAttribute(value)}"`))
    .join(" ")

export const getButtonControlIconPath = (iconId) => {
  const path = BUTTON_CONTROL_ICON_PATHS[iconId]

  if (!path) {
    throw new Error(`BUTTON_CONTROL_ICON_UNKNOWN: ${iconId}`)
  }

  return path
}

export const createButtonControlIconMarkup = (iconId, options = {}) => {
  const className = ["button-control-icon", options.className].filter(Boolean).join(" ")
  const attributes = serializeAttributes({
    class: className,
    "data-button-control-icon": iconId,
    src: getButtonControlIconPath(iconId),
    alt: "",
    "aria-hidden": "true",
    decoding: "async",
    ...options.attributes
  })

  return `<img ${attributes} />`
}

export const createButtonControlIconOnlyMarkup = (iconId, label, options = {}) => `
  ${createButtonControlIconMarkup(iconId, options)}
  <span class="button-control-icon__sr">${escapeHtml(label)}</span>
`
