const escapeAttribute = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")

const serializeAttributes = (attributes = {}) =>
  Object.entries(attributes)
    .filter(([, value]) => value !== false && value !== null && value !== undefined)
    .map(([name, value]) => (value === true ? name : `${name}="${escapeAttribute(value)}"`))
    .join(" ")

export const createRuntimePlaybackIconMarkup = (isPlaying, extraAttributes = {}) => {
  const attributes = serializeAttributes({
    "data-playback-icon": true,
    "data-icon-state": isPlaying ? "pause" : "play",
    ...extraAttributes
  })

  if (isPlaying) {
    return `
      <svg class="runtime-playback-button__icon" viewBox="0 0 48 48" aria-hidden="true" ${attributes}>
        <rect x="14" y="11.5" width="7.5" height="25" rx="3.25" />
        <rect x="26.5" y="11.5" width="7.5" height="25" rx="3.25" />
      </svg>
    `
  }

  return `
    <svg class="runtime-playback-button__icon" viewBox="0 0 48 48" aria-hidden="true" ${attributes}>
      <path d="M18 13.5l17 10.5-17 10.5z" />
    </svg>
  `
}

export const createRuntimePlaybackButtonMarkup = ({
  isPlaying,
  label,
  className = "",
  size = "panel",
  buttonAttributes = {},
  iconAttributes = {}
}) => {
  const buttonClasses = ["runtime-playback-button", `runtime-playback-button--${size}`, className].filter(Boolean).join(" ")
  const attributes = serializeAttributes({
    type: "button",
    "aria-label": label,
    title: label,
    ...buttonAttributes
  })

  return `
    <button class="${buttonClasses}" ${attributes}>
      <span class="runtime-playback-button__icon-wrap" aria-hidden="true">
        ${createRuntimePlaybackIconMarkup(isPlaying, iconAttributes)}
      </span>
    </button>
  `
}
