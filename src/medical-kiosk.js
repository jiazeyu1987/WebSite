import {
  fetchShowroomRuntimeClientSettings,
  fetchShowroomWebsiteConfig,
  SHOWROOM_SITE_KEY,
  SHOWROOM_STAGE,
  saveShowroomRuntimeClientSettings
} from "./showroom-api.js"
import { createShowroomReleaseRuntime } from "./showroom-release-runtime.js"
import { formatCompanyIntroductionSections, resolveCompanyDetailFields } from "./company-detail-fields.js"
import { createRuntimePlaybackButtonMarkup } from "./runtime-playback-button.js"
import { createButtonControlIconMarkup, createButtonControlIconOnlyMarkup } from "./button-control-icons.js"

const KIOSK_LANGUAGE_STORAGE_KEY = "medical-kiosk-language"
const KIOSK_COMPANY_DETAIL_SETTINGS_STORAGE_KEY = "medical-kiosk-company-detail-settings"
const KIOSK_LAST_OPENED_HALL_STORAGE_KEY = "medical-kiosk-last-opened-hall"
const KIOSK_WIN7_ATTACHMENT_LOCAL_PATHS_STORAGE_KEY = "medical-kiosk-win7-attachment-local-paths"
const KIOSK_LANGUAGES = new Set(["zh", "en"])
const KIOSK_PRODUCT_BU_FIELD_CODE = "pipeline_layout"
const KIOSK_BU_LAYOUT_COLUMNS = Object.freeze({
  desktop: 4,
  medium: 3,
  narrow: 2
})
const KIOSK_BU_LAYOUT_TITLE_ROW_UNITS = 0.42
const KIOSK_BU_LAYOUT_TITLE_GAP_UNITS = 0.1
const KIOSK_BU_LAYOUT_GROUP_GAP_UNITS = 0.18
const WIN7_SHELL_EXIT_SIGNAL = "win7_exit_requested"
const WIN7_NATIVE_COMMAND_PREFIX = "win7_native_command "
const WIN7_NATIVE_OPEN_RESULT_EVENT = "win7_native_open_result"
const MAX_ATTACHMENT_TOKEN_LENGTH = 160
const ATTACHMENT_TOKEN_HASH_SUFFIX_LENGTH = 16
const KIOSK_PRODUCT_ITEM_HORIZONTAL_GAP_CSS = "var(--kiosk-product-item-horizontal-gap, 8px)"
const KIOSK_PRODUCT_ITEM_VERTICAL_GAP_CSS = "var(--kiosk-product-item-vertical-gap, 8px)"

const COMPANY_DETAIL_SETTING_DEFINITIONS = {
  titleFontSize: {
    min: 1,
    max: 40,
    defaultValue: 30,
    cssVariable: "--kiosk-company-detail-title-font-size",
    unit: "px"
  },
  cardTitleFontSize: {
    min: 1,
    max: 24,
    defaultValue: 13,
    cssVariable: "--kiosk-company-detail-card-title-font-size",
    unit: "px"
  },
  detailTextFontSize: {
    min: 1,
    max: 28,
    defaultValue: 16,
    cssVariable: "--kiosk-company-detail-body-font-size",
    unit: "px"
  },
  imageTextFontSize: {
    min: 1,
    max: 64,
    defaultValue: 44,
    cssVariable: "--kiosk-title-strip-text-font-size",
    unit: "px"
  },
  voiceTextFontSize: {
    min: 1,
    max: 36,
    defaultValue: 15,
    cssVariable: "--kiosk-voice-text-font-size",
    unit: "px"
  },
  productCardImageScale: {
    min: 0.1,
    max: 2,
    step: 0.1,
    defaultValue: 1.4,
    cssVariable: "--kiosk-product-card-image-scale",
    unit: ""
  },
  productItemHorizontalGap: {
    min: 0,
    max: 48,
    defaultValue: 8,
    cssVariable: "--kiosk-product-item-horizontal-gap",
    unit: "px"
  },
  productItemVerticalGap: {
    min: 0,
    max: 48,
    defaultValue: 8,
    cssVariable: "--kiosk-product-item-vertical-gap",
    unit: "px"
  },
  cardLabelTextColor: {
    defaultValue: "#1d59d8",
    cssVariable: "--kiosk-product-card-label-color",
    unit: "color"
  },
  audioVolume: {
    min: 0,
    max: 100,
    defaultValue: 100,
    unit: "%"
  }
}

const COMPANY_DETAIL_SETTING_KEYS = Object.keys(COMPANY_DETAIL_SETTING_DEFINITIONS)
const COMPANY_DETAIL_STYLE_SETTING_KEYS = COMPANY_DETAIL_SETTING_KEYS.filter(
  (key) => Boolean(COMPANY_DETAIL_SETTING_DEFINITIONS[key].cssVariable)
)
const LEGACY_COMPANY_DETAIL_SETTING_SCHEMAS = [
  ["titleFontSize", "cardTitleFontSize", "detailTextFontSize", "audioVolume"],
  ["titleFontSize", "cardTitleFontSize", "detailTextFontSize", "imageTextFontSize", "audioVolume"],
  [
    "titleFontSize",
    "cardTitleFontSize",
    "detailTextFontSize",
    "imageTextFontSize",
    "voiceTextFontSize",
    "cardLabelTextColor",
    "audioVolume"
  ],
  [
    "titleFontSize",
    "cardTitleFontSize",
    "detailTextFontSize",
    "imageTextFontSize",
    "voiceTextFontSize",
    "productCardImageScale",
    "cardLabelTextColor",
    "audioVolume"
  ]
]

const SHOWROOM_TITLE_ICON_BY_HALL_CODE = {
  cardiology: "/kiosk-hall-icons/cardiology.svg",
  neurology: "/kiosk-hall-icons/neurology.svg",
  peripheral: "/kiosk-hall-icons/peripheral.svg",
  orthopedic: "/kiosk-hall-icons/orthopedic.svg",
  urology: "/kiosk-hall-icons/urology.svg",
  nonvascular: "/kiosk-hall-icons/nonvascular.svg",
  prefabrication: "/kiosk-hall-icons/prefabrication.svg"
}

const KIOSK_COPY = {
  zh: {
    languageLabel: "语言切换",
    languageZh: "中文",
    languageEn: "English",
    homeTitle: "首页",
    homeHeroAria: "打开公司详情",
    swipeHeaderAria: "左右滑动或点击切换展厅",
    swipeHeaderHint: "左右滑动或点击切换展厅",
    previousHallAria: "切换到上一个展厅",
    nextHallAria: "切换到下一个展厅",
    loadingAriaLabel: "正在加载展厅数据",
    errorTitle: "展厅数据加载失败",
    retryLabel: "重新加载",
    companyDetailEyebrow: "公司详情",
    companyDetailBack: "返回首页",
    companyDetailCardsTitle: "公司介绍",
    companyDetailNarrationTitle: "语音讲解文案",
    companyDetailEmptyTitle: "暂无公司公开信息",
    companyDetailEmptyBody: "当前公司未发布可展示的公开字段。",
    companyDetailSettingsLabel: "详情设置",
    companyDetailSettingsTitle: "公司详情设置",
    companyDetailTitleFontSizeLabel: "标题文字大小",
    companyDetailCardTitleFontSizeLabel: "卡片标题文字大小",
    companyDetailBodyFontSizeLabel: "详情文字大小",
    companyDetailImageTextFontSizeLabel: "图片文字大小",
    companyDetailVoiceTextFontSizeLabel: "讲解栏文字大小",
    companyDetailProductCardImageScaleLabel: "产品卡片图片缩放",
    companyDetailProductItemHorizontalGapLabel: "产品横向间距",
    companyDetailProductItemVerticalGapLabel: "产品纵向间距",
    companyDetailCardLabelColorLabel: "产品文字颜色",
    companyDetailAudioVolumeLabel: "语音音量",
    voiceTitle: "公开讲解",
    voiceMuteLabel: "静音",
    voiceUnmuteLabel: "开声",
    voiceExpandLabel: "展开讲解",
    voiceCollapseLabel: "收起讲解",
    voicePlayLabel: "播放讲解",
    voiceStopLabel: "停止讲解",
    voicePauseLabel: "暂停讲解",
    voiceIdle: "点击播放语音讲解",
    voicePlaying: "正在播放语音讲解",
    voicePaused: "已暂停",
    voiceFailedPrefix: "播放失败：",
    voiceUnavailable: "当前页面没有可播放的公开语音。",
    hallEmptyBody: "当前展厅未发布公开描述。",
    productLoadingTitle: "正在加载产品详情",
    productErrorTitle: "产品详情加载失败",
    productBackLabel: "返回展厅",
    productSummaryEyebrow: "产品详情",
    awardSummaryEyebrow: "奖项详情",
    productFieldsTitle: "产品详细信息",
    awardFieldsTitle: "奖项讲解",
    productFieldsEmpty: "当前产品未发布公开详细字段。",
    awardFieldsEmpty: "当前奖项未发布讲解。",
    productAttachmentsTitle: "附件资料",
    productAttachmentsEmpty: "当前产品未发布附件资料。",
    productAttachmentImageLabel: "图片",
    productAttachmentVideoLabel: "视频",
    productAttachmentTextLabel: "文本",
    productAttachmentShellOnly:
      "附件资料只能在 Win7 展厅客户端中调用电脑默认软件打开，当前浏览器环境不支持打开本地发布资产。",
    productAttachmentOpenFailed: "附件打开失败。",
    productAttachmentDownloadProgress: "正在下载附件",
    companyTagLabel: "公司展示",
    productCodeLabel: "产品编码",
    awardCodeLabel: "奖项编码",
    awardIssuerLabel: "颁发单位",
    awardDateLabel: "日期/期限",
    buLayoutToggleLabel: "BU重排",
    buLayoutRestoreLabel: "恢复原图",
    buLayoutUncategorizedLabel: "未分类"
  },
  en: {
    languageLabel: "Language toggle",
    languageZh: "中文",
    languageEn: "English",
    homeTitle: "Home",
    homeHeroAria: "Open company detail",
    swipeHeaderAria: "Swipe or click to switch halls",
    swipeHeaderHint: "Swipe or click to switch halls",
    previousHallAria: "Switch to previous hall",
    nextHallAria: "Switch to next hall",
    loadingAriaLabel: "Loading showroom data",
    errorTitle: "Failed to load showroom data",
    retryLabel: "Reload",
    companyDetailEyebrow: "Company Detail",
    companyDetailBack: "Back to home",
    companyDetailCardsTitle: "Company Profile",
    companyDetailNarrationTitle: "Narration Script",
    companyDetailEmptyTitle: "No public company information",
    companyDetailEmptyBody: "The current company has not published any public fields.",
    companyDetailSettingsLabel: "Detail settings",
    companyDetailSettingsTitle: "Company detail settings",
    companyDetailTitleFontSizeLabel: "Title text size",
    companyDetailCardTitleFontSizeLabel: "Card title text size",
    companyDetailBodyFontSizeLabel: "Detail text size",
    companyDetailImageTextFontSizeLabel: "Image text size",
    companyDetailVoiceTextFontSizeLabel: "Narration text size",
    companyDetailProductCardImageScaleLabel: "Product card image scale",
    companyDetailProductItemHorizontalGapLabel: "Product horizontal gap",
    companyDetailProductItemVerticalGapLabel: "Product vertical gap",
    companyDetailCardLabelColorLabel: "Product text color",
    companyDetailAudioVolumeLabel: "Narration volume",
    voiceTitle: "Public narration",
    voiceMuteLabel: "Mute audio",
    voiceUnmuteLabel: "Unmute audio",
    voiceExpandLabel: "Expand narration",
    voiceCollapseLabel: "Collapse narration",
    voicePlayLabel: "Play narration",
    voiceStopLabel: "Stop narration",
    voicePauseLabel: "Pause narration",
    voiceIdle: "Press to play narration",
    voicePlaying: "Playing narration",
    voicePaused: "Paused",
    voiceFailedPrefix: "Playback failed: ",
    voiceUnavailable: "No public narration audio is available for this screen.",
    hallEmptyBody: "No public hall description has been published.",
    productLoadingTitle: "Loading product detail",
    productErrorTitle: "Failed to load product detail",
    productBackLabel: "Back to hall",
    productSummaryEyebrow: "Product Detail",
    awardSummaryEyebrow: "Award Detail",
    productFieldsTitle: "Product Details",
    awardFieldsTitle: "Award Narration",
    productFieldsEmpty: "No public product detail fields have been published.",
    awardFieldsEmpty: "No public award narration has been published.",
    productAttachmentsTitle: "Attachments",
    productAttachmentsEmpty: "No product attachments have been published.",
    productAttachmentImageLabel: "Image",
    productAttachmentVideoLabel: "Video",
    productAttachmentTextLabel: "Text",
    productAttachmentShellOnly:
      "Attachments can only be opened by the Win7 showroom client through the computer default application. This browser cannot open local release assets.",
    productAttachmentOpenFailed: "Failed to open attachment.",
    productAttachmentDownloadProgress: "Downloading attachment",
    companyTagLabel: "Company display",
    productCodeLabel: "Product code",
    awardCodeLabel: "Award code",
    awardIssuerLabel: "Issuer",
    awardDateLabel: "Date / Term",
    buLayoutToggleLabel: "BU Layout",
    buLayoutRestoreLabel: "Original Layout",
    buLayoutUncategorizedLabel: "Uncategorized"
  }
}

const resolveLanguage = (value) => (KIOSK_LANGUAGES.has(value) ? value : "zh")
const isEnglish = (language) => language === "en"
const getUiCopy = (language) => KIOSK_COPY[language] ?? KIOSK_COPY.zh

const readPersistedLanguage = (storage) => resolveLanguage(storage?.getItem(KIOSK_LANGUAGE_STORAGE_KEY) ?? "zh")
const persistLanguage = (storage, language) => storage?.setItem(KIOSK_LANGUAGE_STORAGE_KEY, language)
const readPersistedHallKey = (storage) => {
  const rawValue = storage?.getItem(KIOSK_LAST_OPENED_HALL_STORAGE_KEY)
  if (rawValue === null || typeof rawValue === "undefined") {
    return "home"
  }
  if (typeof rawValue !== "string") {
    throw new Error("KIOSK_LAST_OPENED_HALL_INVALID: saved hall key must be a string.")
  }

  const value = rawValue.trim().toLowerCase()
  if (value === "") {
    throw new Error("KIOSK_LAST_OPENED_HALL_INVALID: saved hall key must not be empty.")
  }

  return value
}
const persistHallKey = (storage, hallKey) => storage?.setItem(KIOSK_LAST_OPENED_HALL_STORAGE_KEY, hallKey)

const readPersistedWin7AttachmentLocalPaths = (storage) => {
  const rawValue = storage?.getItem(KIOSK_WIN7_ATTACHMENT_LOCAL_PATHS_STORAGE_KEY)
  if (!rawValue) {
    return {}
  }

  try {
    const parsedValue = JSON.parse(rawValue)
    if (!parsedValue || typeof parsedValue !== "object" || Array.isArray(parsedValue)) {
      throw new Error("KIOSK_WIN7_ATTACHMENT_LOCAL_PATHS_INVALID: saved local paths must be an object.")
    }

    return Object.fromEntries(
      Object.entries(parsedValue).filter(
        ([key, value]) =>
          typeof key === "string" && key.trim() !== "" && typeof value === "string" && value.trim() !== ""
      )
    )
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("KIOSK_WIN7_ATTACHMENT_LOCAL_PATHS_INVALID")) {
      throw error
    }

    throw new Error("KIOSK_WIN7_ATTACHMENT_LOCAL_PATHS_INVALID: saved local paths JSON is invalid.")
  }
}

const persistWin7AttachmentLocalPaths = (storage, localPaths) => {
  storage?.setItem(KIOSK_WIN7_ATTACHMENT_LOCAL_PATHS_STORAGE_KEY, JSON.stringify(localPaths))
}

const getDefaultCompanyDetailSettings = () =>
  Object.fromEntries(
    COMPANY_DETAIL_SETTING_KEYS.map((key) => [key, COMPANY_DETAIL_SETTING_DEFINITIONS[key].defaultValue])
  )

const assertCompanyDetailSettingsStorage = (storage) => {
  if (!storage || typeof storage.getItem !== "function" || typeof storage.setItem !== "function") {
    throw new Error("KIOSK_COMPANY_DETAIL_SETTINGS_STORAGE_UNAVAILABLE: localStorage is required for detail settings.")
  }
}

const parseCompanyDetailSettingValue = (key, value) => {
  const definition = COMPANY_DETAIL_SETTING_DEFINITIONS[key]

  if (!definition) {
    throw new Error(`KIOSK_COMPANY_DETAIL_SETTINGS_INVALID: unknown setting ${key}.`)
  }

  if (definition.unit === "color") {
    if (typeof value !== "string" || !/^#[0-9a-fA-F]{6}$/.test(value)) {
      throw new Error(`KIOSK_COMPANY_DETAIL_SETTINGS_INVALID: ${key} must be a hex color.`)
    }

    return value.toLowerCase()
  }

  const numberValue = Number(value)
  const step = Number(definition.step ?? 1)

  if (!Number.isFinite(numberValue)) {
    throw new Error(
      `KIOSK_COMPANY_DETAIL_SETTINGS_INVALID: ${key} must be a number from ${definition.min} to ${definition.max}.`
    )
  }

  const normalizedStepCount = (numberValue - definition.min) / step

  if (
    numberValue < definition.min ||
    numberValue > definition.max ||
    Math.abs(normalizedStepCount - Math.round(normalizedStepCount)) > 1e-9
  ) {
    throw new Error(
      `KIOSK_COMPANY_DETAIL_SETTINGS_INVALID: ${key} must be a number from ${definition.min} to ${definition.max} in increments of ${step}.`
    )
  }

  return numberValue
}

const normalizeCompanyDetailSettings = (value) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("KIOSK_COMPANY_DETAIL_SETTINGS_INVALID: saved detail settings must be an object.")
  }

  for (const key of Object.keys(value)) {
    if (!COMPANY_DETAIL_SETTING_DEFINITIONS[key]) {
      throw new Error(`KIOSK_COMPANY_DETAIL_SETTINGS_INVALID: unknown setting ${key}.`)
    }
  }

  const normalizedValue = { ...value }
  const missingKeys = COMPANY_DETAIL_SETTING_KEYS.filter((key) => !(key in normalizedValue))

  if (missingKeys.length > 0) {
    const savedKeys = Object.keys(normalizedValue)
    const legacySchema = LEGACY_COMPANY_DETAIL_SETTING_SCHEMAS.find(
      (schema) => savedKeys.length === schema.length && schema.every((key) => key in normalizedValue)
    )

    if (!legacySchema) {
      throw new Error("KIOSK_COMPANY_DETAIL_SETTINGS_INVALID: saved detail settings do not match a supported legacy schema.")
    }

    for (const key of missingKeys) {
      normalizedValue[key] = COMPANY_DETAIL_SETTING_DEFINITIONS[key].defaultValue
    }
  }

  return Object.fromEntries(
    COMPANY_DETAIL_SETTING_KEYS.map((key) => [key, parseCompanyDetailSettingValue(key, normalizedValue[key])])
  )
}

const readPersistedCompanyDetailSettings = (storage) => {
  assertCompanyDetailSettingsStorage(storage)

  const rawValue = storage.getItem(KIOSK_COMPANY_DETAIL_SETTINGS_STORAGE_KEY)

  if (rawValue === null) {
    return getDefaultCompanyDetailSettings()
  }

  try {
    const savedSettings = JSON.parse(rawValue)
    const normalizedSettings = normalizeCompanyDetailSettings(savedSettings)

    if (JSON.stringify(savedSettings) !== JSON.stringify(normalizedSettings)) {
      persistCompanyDetailSettings(storage, normalizedSettings)
    }

    return normalizedSettings
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("KIOSK_COMPANY_DETAIL_SETTINGS_INVALID")) {
      throw error
    }

    throw new Error("KIOSK_COMPANY_DETAIL_SETTINGS_INVALID: saved detail settings JSON is invalid.")
  }
}

const persistCompanyDetailSettings = (storage, settings) => {
  assertCompanyDetailSettingsStorage(storage)
  storage.setItem(KIOSK_COMPANY_DETAIL_SETTINGS_STORAGE_KEY, JSON.stringify(normalizeCompanyDetailSettings(settings)))
}

const createCompanyDetailSettingsStyle = (settings) =>
  COMPANY_DETAIL_STYLE_SETTING_KEYS.map((key) => {
    const definition = COMPANY_DETAIL_SETTING_DEFINITIONS[key]
    const value = parseCompanyDetailSettingValue(key, settings[key])
    return `${definition.cssVariable}: ${value}${definition.unit === "px" ? definition.unit : ""};`
  }).join(" ")

const getCompanyName = (company, language) => (isEnglish(language) ? company.nameEn : company.name)
const getCompanySubtitle = (company, language) => (isEnglish(language) ? company.subtitleEn : company.subtitleZh)
const getCompanyAudioSrc = (company, language) => (isEnglish(language) ? company.audioEn : company.audioZh)
const getHallName = (hall, language) => (isEnglish(language) ? hall.nameEn : hall.name)
const getHallDescription = (hall, language) => (isEnglish(language) ? hall.descriptionEn : hall.description)
const getHallAudioSrc = (hall, language) => (isEnglish(language) ? hall.audioEn : hall.audioZh)
const getProductName = (product, language) => (isEnglish(language) ? product.nameEn : product.nameCn)
const getProductSubtitle = (product, language) => (isEnglish(language) ? product.subtitleEn : product.subtitleZh)
const getProductAudioSrc = (product, language) => (isEnglish(language) ? product.audioEn : product.audioZh)

const PRODUCT_ATTACHMENT_TYPES = ["image", "video", "text"]

const getProductAttachmentTypeLabel = (assetType, copy) => {
  if (assetType === "image") {
    return copy.productAttachmentImageLabel
  }

  if (assetType === "video") {
    return copy.productAttachmentVideoLabel
  }

  if (assetType === "text") {
    return copy.productAttachmentTextLabel
  }

  throw new Error(`KIOSK_PRODUCT_ATTACHMENT_UNSUPPORTED_TYPE: ${assetType}`)
}

const getProductAttachments = (product) => {
  if (!Array.isArray(product.attachments)) {
    throw new Error(`KIOSK_PRODUCT_ATTACHMENTS_REQUIRED: product ${product.id} attachments must be an array.`)
  }

  return product.attachments
}

const formatProductAttachmentSize = (bytes) => {
  if (typeof bytes !== "number" || !Number.isInteger(bytes) || bytes < 0) {
    throw new Error("KIOSK_PRODUCT_ATTACHMENT_SIZE_INVALID: attachment bytes must be a non-negative integer.")
  }

  if (bytes < 1024) {
    return `${bytes} B`
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`
  }

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

const requireAttachmentCommandString = (value, label) => {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`KIOSK_PRODUCT_ATTACHMENT_COMMAND_INVALID: ${label} is required.`)
  }

  return value.trim()
}

const hashAttachmentToken32 = (token, seed) => {
  let hash = seed >>> 0
  for (let index = 0; index < token.length; index += 1) {
    hash = Math.imul((hash ^ token.charCodeAt(index)) >>> 0, 0x01000193) >>> 0
  }
  return hash.toString(16).padStart(8, "0")
}

const createAttachmentTokenHashSuffix = (token) =>
  `${hashAttachmentToken32(token, 0x811c9dc5)}${hashAttachmentToken32(token, 0x1b873593)}`.slice(
    0,
    ATTACHMENT_TOKEN_HASH_SUFFIX_LENGTH
  )

const boundAttachmentTokenLength = (token) => {
  if (token.length <= MAX_ATTACHMENT_TOKEN_LENGTH) {
    return token
  }

  const suffix = createAttachmentTokenHashSuffix(token)
  const prefixLength = MAX_ATTACHMENT_TOKEN_LENGTH - suffix.length - 1
  return `${token.slice(0, prefixLength)}-${suffix}`
}

const sanitizeAttachmentToken = (value, label) => {
  const token = requireAttachmentCommandString(value, label).replace(/[^A-Za-z0-9._-]/g, "-")
  if (token === "" || token === "." || token === "..") {
    throw new Error(`KIOSK_PRODUCT_ATTACHMENT_COMMAND_INVALID: ${label} is invalid.`)
  }

  return boundAttachmentTokenLength(token)
}

const resolveAttachmentAssetUrl = (attachment) => requireAttachmentCommandString(attachment.assetUrl ?? attachment.url, "assetUrl")

const parseInfraFileAssetDescriptor = (assetUrl) => {
  const cleanUrl = assetUrl.split(/[?#]/, 1)[0]
  const marker = "/admin-api/infra/file/"
  const markerIndex = cleanUrl.indexOf(marker)
  if (markerIndex === -1) {
    return null
  }

  const tail = cleanUrl.slice(markerIndex + marker.length)
  const getMarkerIndex = tail.indexOf("/get/")
  if (getMarkerIndex <= 0 || getMarkerIndex + "/get/".length >= tail.length) {
    return null
  }

  const assetId = tail.slice(0, getMarkerIndex)
  const path = tail.slice(getMarkerIndex + "/get/".length)
  return {
    assetId,
    contentHash: `admin-api-infra-file-${assetId}-${path}`
  }
}

const resolveAttachmentAssetDescriptor = (attachment) => {
  const assetUrl = resolveAttachmentAssetUrl(attachment)
  const infraDescriptor = parseInfraFileAssetDescriptor(assetUrl)
  if (infraDescriptor) {
    return {
      assetId: sanitizeAttachmentToken(infraDescriptor.assetId, "assetId"),
      contentHash: sanitizeAttachmentToken(infraDescriptor.contentHash, "contentHash"),
      assetUrl
    }
  }

  return {
    assetId: sanitizeAttachmentToken(attachment.assetId ?? attachment.fileId, "assetId"),
    contentHash: sanitizeAttachmentToken(attachment.contentHash ?? assetUrl, "contentHash"),
    assetUrl
  }
}

const resolveAttachmentAssetId = (attachment) => resolveAttachmentAssetDescriptor(attachment).assetId

const resolveAttachmentContentHash = (attachment) => resolveAttachmentAssetDescriptor(attachment).contentHash

const createWin7OpenReleaseAssetCommand = (attachment, options = {}) => {
  const command = {
    command: "openReleaseAsset",
    requestId: `open-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    assetId: resolveAttachmentAssetId(attachment),
    contentHash: resolveAttachmentContentHash(attachment),
    assetUrl: resolveAttachmentAssetDescriptor(attachment).assetUrl,
    originalName: requireAttachmentCommandString(attachment.originalName, "originalName"),
    mimeType: requireAttachmentCommandString(attachment.mimeType, "mimeType"),
    assetType: requireAttachmentCommandString(attachment.assetType, "assetType"),
    bytes: formatProductAttachmentSize(attachment.bytes) && attachment.bytes
  }

  if (typeof options.localPath === "string" && options.localPath.trim() !== "") {
    command.localPath = options.localPath.trim()
  }

  return command
}

const getAttachmentCacheKey = (attachment) =>
  `${resolveAttachmentAssetId(attachment)}::${resolveAttachmentContentHash(attachment)}`

const HIDDEN_PRODUCT_DETAIL_FIELD_CODES = new Set(["core_selling_points", "model_specification"])

const getVisibleBilingualFields = (fields, language) => {
  if (!Array.isArray(fields)) {
    return []
  }

  const english = isEnglish(language)

  return fields
    .filter((field) => !HIDDEN_PRODUCT_DETAIL_FIELD_CODES.has(field?.fieldCode))
    .filter((field) => typeof field.valueZh === "string" && field.valueZh.trim() !== "")
    .map((field) => {
      const value = english ? field.valueEn : field.valueZh
      if (english && (typeof value !== "string" || value.trim() === "")) {
        throw new Error(
          `KIOSK_PRODUCT_TRANSLATION_MISSING: product field ${field.fieldCode ?? field.labelZh ?? "<unknown>"} English value is required.`
        )
      }

      return {
        label: english ? field.labelEn : field.labelZh,
        value
      }
    })
}

const findBilingualField = (fields, fieldCode) =>
  Array.isArray(fields) ? fields.find((field) => field?.fieldCode === fieldCode) ?? null : null

const readBilingualFieldValue = (field, language) => {
  if (!field || typeof field !== "object") {
    return ""
  }

  const primary = language === "en" ? field.valueEn : field.valueZh
  const secondary = language === "en" ? field.valueZh : field.valueEn

  if (typeof primary === "string" && primary.trim() !== "") {
    return primary.trim()
  }

  if (typeof secondary === "string" && secondary.trim() !== "") {
    return secondary.trim()
  }

  return ""
}

const getProductBuLabel = (product, language) => {
  const label = readBilingualFieldValue(findBilingualField(product?.bilingualPublicFields, KIOSK_PRODUCT_BU_FIELD_CODE), language)
  return label !== "" ? label : getUiCopy(language).buLayoutUncategorizedLabel
}

const groupHallProductsByBu = (products, language) => {
  const groups = new Map()
  const uncategorizedLabel = getUiCopy(language).buLayoutUncategorizedLabel

  for (const product of products) {
    if (product?.itemType === "AWARD") {
      continue
    }

    const label = getProductBuLabel(product, language)
    const groupedProducts = groups.get(label) ?? []
    groupedProducts.push(product)
    groups.set(label, groupedProducts)
  }

  return Array.from(groups.entries())
    .map(([label, groupedProducts]) => ({
      label,
      products: [...groupedProducts].sort((left, right) =>
        String(left?.code ?? "").localeCompare(String(right?.code ?? ""), undefined, { numeric: true, sensitivity: "base" })
      )
    }))
    .sort((left, right) => {
      if (left.label === uncategorizedLabel && right.label !== uncategorizedLabel) {
        return 1
      }

      if (right.label === uncategorizedLabel && left.label !== uncategorizedLabel) {
        return -1
      }

      return left.label.localeCompare(right.label, language === "en" ? "en" : "zh-Hans-CN")
    })
}

const resolveBuLayoutViewportMode = (root) => {
  const view = root.ownerDocument?.defaultView ?? null
  const rootWidth = root.getBoundingClientRect?.().width ?? 0
  const viewportWidth = rootWidth > 0 ? rootWidth : view?.innerWidth ?? 1280

  if (viewportWidth <= 768) {
    return "narrow"
  }

  if (viewportWidth <= 1280) {
    return "medium"
  }

  return "desktop"
}

const getBuLayoutColumnCount = (viewportMode) => KIOSK_BU_LAYOUT_COLUMNS[viewportMode] ?? KIOSK_BU_LAYOUT_COLUMNS.desktop

const buildBuLayoutRects = (groupedProducts, viewportMode) => {
  const columns = getBuLayoutColumnCount(viewportMode)
  const normalizedGroups = []
  let cursorUnits = 0

  for (const group of groupedProducts) {
    const rowCount = Math.max(1, Math.ceil(group.products.length / columns))
    const titleStart = cursorUnits
    const productStart = titleStart + KIOSK_BU_LAYOUT_TITLE_ROW_UNITS + KIOSK_BU_LAYOUT_TITLE_GAP_UNITS

    normalizedGroups.push({
      label: group.label,
      titleRect: {
        x: 0,
        yUnits: titleStart,
        width: 1,
        heightUnits: KIOSK_BU_LAYOUT_TITLE_ROW_UNITS
      },
      products: group.products.map((product, index) => {
        const row = Math.floor(index / columns)
        const column = index % columns

        return {
          product,
          rect: {
            x: column / columns,
            yUnits: productStart + row,
            width: 1 / columns,
            heightUnits: 1
          }
        }
      })
    })

    cursorUnits = productStart + rowCount + KIOSK_BU_LAYOUT_GROUP_GAP_UNITS
  }

  const totalUnits = Math.max(cursorUnits - (normalizedGroups.length > 0 ? KIOSK_BU_LAYOUT_GROUP_GAP_UNITS : 0), 1)

  return {
    columns,
    totalUnits,
    aspectRatio: `${columns} / ${Number(totalUnits.toFixed(4))}`,
    groups: normalizedGroups.map((group) => ({
      label: group.label,
      titleRect: {
        x: group.titleRect.x,
        y: group.titleRect.yUnits / totalUnits,
        width: group.titleRect.width,
        height: group.titleRect.heightUnits / totalUnits
      },
      products: group.products.map(({ product, rect }) => ({
        product,
        rect: {
          x: rect.x,
          y: rect.yUnits / totalUnits,
          width: rect.width,
          height: rect.heightUnits / totalUnits
        }
      }))
    }))
  }
}

const getHallIconSrc = (hall) => {
  const hallCode = typeof hall?.code === "string" ? hall.code.trim().toLowerCase() : ""
  return SHOWROOM_TITLE_ICON_BY_HALL_CODE[hallCode] ?? null
}

const getActiveCategoryId = (hall) => {
  if (!hall) {
    return "home"
  }

  const hallCode = typeof hall.code === "string" ? hall.code.trim().toLowerCase() : ""
  return hallCode !== "" ? hallCode : String(hall.id)
}

const resolveHallSlotByCategoryKey = (config, categoryKey) => {
  if (categoryKey === "home") {
    return 0
  }

  const hallIndex = config.showrooms.findIndex((hall) => getActiveCategoryId(hall) === categoryKey)
  if (hallIndex === -1) {
    throw new Error(`KIOSK_LAST_OPENED_HALL_NOT_FOUND: saved hall '${categoryKey}' is not present in current showroom config.`)
  }

  return hallIndex + 1
}

const findHallSlotByCategoryKey = (config, categoryKey) => {
  if (categoryKey === "home") {
    return 0
  }

  const hallIndex = config.showrooms.findIndex((hall) => getActiveCategoryId(hall) === categoryKey)
  return hallIndex === -1 ? -1 : hallIndex + 1
}

const splitParagraphs = (text) => {
  if (typeof text !== "string") {
    return []
  }

  return text
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter((line) => line !== "")
}

const createWaveMarkup = (isActive) => `
  <div class="kiosk-voice__wave" data-wave-active="${isActive ? "true" : "false"}" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span><span></span>
  </div>
`

const createVoicePreviewMarkup = (lines) => `
  <div class="kiosk-voice__preview" data-voice-preview>
    <p>${lines[0] ?? ""}</p>
  </div>
`

const createLanguageTextBadgeMarkup = (language) => {
  const iconId = language === "en" ? "kiosk-language-eng" : "kiosk-language-cn"

  return createButtonControlIconMarkup(iconId, { className: "kiosk-icon-button__icon" })
}

const createSpeakerIconMarkup = (isMuted) => {
  const iconId = isMuted ? "audio-muted" : "audio-on"

  return createButtonControlIconMarkup(iconId, { className: "kiosk-icon-button__icon" })
}

const createSettingsIconMarkup = () => `
  ${createButtonControlIconMarkup("detail-settings", { className: "kiosk-icon-button__icon" })}
`

const createLanguageToggleMarkup = (language) => {
  const copy = getUiCopy(language)
  const nextLanguage = language === "zh" ? "en" : "zh"

  return `
    <button
      class="kiosk-icon-button kiosk-icon-button--language"
      type="button"
      data-language-toggle-button
      data-language-option="${nextLanguage}"
      data-language-current="${language}"
      aria-label="${copy.languageLabel}"
      title="${copy.languageLabel}"
    >
      ${createLanguageTextBadgeMarkup(language)}
    </button>
  `
}

const createActiveCategoryTitleMarkup = (title, iconSrc) => {
  if (!iconSrc) {
    return `<span class="kiosk-title-strip__title-copy">${title}</span>`
  }

  return `
    <span class="kiosk-title-strip__title-badge">
      <img
        class="kiosk-title-strip__icon"
        data-active-category-icon
        src="${iconSrc}"
        alt=""
        aria-hidden="true"
      />
      <span class="kiosk-title-strip__title-copy">${title}</span>
    </span>
  `
}

const createHomeHeroMarkup = (company, language, copy) => `
  <section class="kiosk-gallery kiosk-gallery--home-hero" data-gallery-scroll-region aria-label="${getCompanyName(company, language)}">
    <div class="kiosk-gallery__hero-stage">
      <button class="kiosk-home-hero" type="button" data-home-company-entry-card aria-label="${copy.homeHeroAria}">
        <img
          class="kiosk-home-hero__image"
          data-home-hero-image
          src="${company.homeImage}"
          alt="${getCompanyName(company, language)}"
        />
        <span class="kiosk-home-hero__entry-icon" aria-hidden="true">
          ${createButtonControlIconMarkup("home-hero-entry", { className: "kiosk-home-hero__entry-icon-image" })}
        </span>
      </button>
    </div>
  </section>
`

const createCompanyIntroductionSectionMarkup = (section, index) => `
  <section
    class="kiosk-company-detail__introduction-section"
    data-company-detail-introduction-section
    data-company-detail-introduction-section-index="${index}"
  >
    <h4 class="kiosk-company-detail__introduction-section-title" data-company-detail-introduction-section-title>${section.label}</h4>
    <p class="kiosk-company-detail__introduction-section-body" data-company-detail-introduction-section-body>${section.value}</p>
  </section>
`

const getCompanyDetailSettingLabel = (copy, key) => {
  if (key === "titleFontSize") {
    return copy.companyDetailTitleFontSizeLabel
  }

  if (key === "cardTitleFontSize") {
    return copy.companyDetailCardTitleFontSizeLabel
  }

  if (key === "detailTextFontSize") {
    return copy.companyDetailBodyFontSizeLabel
  }

  if (key === "imageTextFontSize") {
    return copy.companyDetailImageTextFontSizeLabel
  }

  if (key === "voiceTextFontSize") {
    return copy.companyDetailVoiceTextFontSizeLabel
  }

  if (key === "productCardImageScale") {
    return copy.companyDetailProductCardImageScaleLabel
  }

  if (key === "productItemHorizontalGap") {
    return copy.companyDetailProductItemHorizontalGapLabel
  }

  if (key === "productItemVerticalGap") {
    return copy.companyDetailProductItemVerticalGapLabel
  }

  if (key === "cardLabelTextColor") {
    return copy.companyDetailCardLabelColorLabel
  }

  if (key === "audioVolume") {
    return copy.companyDetailAudioVolumeLabel
  }

  throw new Error(`KIOSK_COMPANY_DETAIL_SETTINGS_INVALID: unknown setting ${key}.`)
}

const createCompanyDetailSettingMarkup = (copy, settings, key) => {
  const definition = COMPANY_DETAIL_SETTING_DEFINITIONS[key]
  const value = parseCompanyDetailSettingValue(key, settings[key])
  const label = getCompanyDetailSettingLabel(copy, key)
  const inputType = definition.unit === "color" ? "color" : "range"
  const rangeAttributes =
    definition.unit === "color"
      ? "data-company-setting-color"
      : `
        min="${definition.min}"
        max="${definition.max}"
        step="${definition.step ?? 1}"
        data-company-setting-slider
      `

  return `
    <label class="kiosk-company-detail__setting">
      <span class="kiosk-company-detail__setting-label">
        <span>${label}</span>
        <output data-company-setting-value="${key}">${value}${definition.unit === "color" ? "" : definition.unit}</output>
      </span>
      <input
        class="kiosk-company-detail__setting-slider${definition.unit === "color" ? " kiosk-company-detail__setting-color" : ""}"
        type="${inputType}"
        value="${value}"
        ${rangeAttributes}
        data-company-setting="${key}"
        aria-label="${label}"
      />
    </label>
  `
}

const createCompanyDetailSettingsPanelMarkup = (state) => {
  const copy = getUiCopy(state.language)
  const hiddenAttribute = state.isCompanyDetailSettingsOpen ? "" : "hidden"

  return `
    <section
      class="kiosk-company-detail__settings-panel"
      id="company-detail-settings-panel"
      data-company-detail-settings-panel
      aria-label="${copy.companyDetailSettingsTitle}"
      ${hiddenAttribute}
    >
      <div class="kiosk-company-detail__settings-grid">
        ${COMPANY_DETAIL_SETTING_KEYS.map((key) =>
          createCompanyDetailSettingMarkup(copy, state.companyDetailSettings, key)
        ).join("")}
      </div>
    </section>
  `
}

const createCompanyDetailMarkup = (company, state) => {
  const copy = getUiCopy(state.language)
  const companyName = getCompanyName(company, state.language)
  const visibleFields = resolveCompanyDetailFields(company, state.language)
  const companyIntroductionSections = formatCompanyIntroductionSections(visibleFields)
  const playbackFailureMarkup =
    state.playbackStatus === "failed"
      ? `<p class="kiosk-detail__state kiosk-company-detail__playback-hint" data-speaking-state>${state.playbackMessage}</p>`
      : ""

  return `
    <section class="kiosk-company-detail" data-company-detail-panel>
      <header class="kiosk-detail__header kiosk-company-detail__headerbar">
        <button
          class="kiosk-detail__back kiosk-company-detail__back"
          type="button"
          data-company-back
          aria-label="${copy.companyDetailBack}"
          title="${copy.companyDetailBack}"
        >
          ${createButtonControlIconOnlyMarkup("back-home", copy.companyDetailBack, {
            className: "kiosk-action-button__icon"
          })}
        </button>
        <h2 class="kiosk-company-detail__title kiosk-company-detail__header-title" data-company-detail-title>${companyName}</h2>
        <div class="kiosk-company-detail__header-actions">
          <button
            class="kiosk-icon-button kiosk-company-detail__settings-toggle"
            type="button"
            data-company-detail-settings-toggle
            aria-expanded="${state.isCompanyDetailSettingsOpen ? "true" : "false"}"
            aria-controls="company-detail-settings-panel"
            aria-label="${copy.companyDetailSettingsLabel}"
            title="${copy.companyDetailSettingsLabel}"
          >
            ${createSettingsIconMarkup()}
          </button>
          ${playbackFailureMarkup}
        </div>
      </header>
      ${createCompanyDetailSettingsPanelMarkup(state)}
      <div class="kiosk-company-detail__reference-layout" data-company-detail-reference-layout>
        <div class="kiosk-company-detail__reference-column kiosk-company-detail__reference-column--left">
          <article class="kiosk-detail__hero kiosk-company-detail__media-card" data-company-detail-media-card>
            <div class="kiosk-detail__hero-stage kiosk-company-detail__image-wrap">
              <div class="kiosk-detail__hero-glow"></div>
              <img class="kiosk-detail__hero-image kiosk-company-detail__image" src="${company.homeImage}" alt="${companyName}" />
            </div>
          </article>
        </div>
        <div class="kiosk-company-detail__reference-column kiosk-company-detail__reference-column--right">
          ${
            companyIntroductionSections.length > 0
              ? `
                <section class="kiosk-detail__description kiosk-company-detail__cards-panel" data-company-detail-cards-panel="right">
                  <div class="kiosk-detail__description-header">
                    <h3 class="kiosk-detail__description-title">${copy.companyDetailCardsTitle}</h3>
                  </div>
                  <div class="kiosk-company-detail__introduction-scroll" data-company-detail-introduction-panel>
                    <div class="kiosk-company-detail__introduction" data-company-detail-introduction>
                      ${companyIntroductionSections.map((section, index) => createCompanyIntroductionSectionMarkup(section, index)).join("")}
                    </div>
                  </div>
                </section>
              `
              : `
                <section
                  class="kiosk-company-detail__empty kiosk-company-detail__cards-panel"
                  data-company-detail-cards-panel="right"
                  data-company-detail-empty
                >
                  <div class="kiosk-detail__description-header">
                    <h3>${copy.companyDetailEmptyTitle}</h3>
                  </div>
                  <p>${copy.companyDetailEmptyBody}</p>
                </section>
              `
          }
        </div>
      </div>
    </section>
  `
}

const createBuLayoutToggleMarkup = (copy, isBuLayoutEnabled) => {
  const label = isBuLayoutEnabled ? copy.buLayoutRestoreLabel : copy.buLayoutToggleLabel

  return `
    <button
      class="kiosk-title-strip__action-button"
      type="button"
      data-bu-layout-toggle
      data-bu-layout-enabled="${isBuLayoutEnabled ? "true" : "false"}"
      aria-pressed="${isBuLayoutEnabled ? "true" : "false"}"
      aria-label="${label}"
      title="${label}"
    >
      ${label}
    </button>
  `
}

const requireProductLayout = (product) => {
  const layout = product?.layout
  if (!layout || typeof layout !== "object") {
    throw new Error(`KIOSK_PRODUCT_LAYOUT_MISSING: product ${product?.id ?? "<missing>"} layout is required.`)
  }

  for (const field of ["x", "y", "width", "height"]) {
    if (typeof layout[field] !== "number" || !Number.isFinite(layout[field])) {
      throw new Error(`KIOSK_PRODUCT_LAYOUT_INVALID: product ${product?.id ?? "<missing>"} layout.${field} is required.`)
    }
  }

  if (layout.width <= 0 || layout.height <= 0 || layout.x < 0 || layout.y < 0 || layout.x + layout.width > 1 || layout.y + layout.height > 1) {
    throw new Error(`KIOSK_PRODUCT_LAYOUT_INVALID: product ${product?.id ?? "<missing>"} layout rectangle is invalid.`)
  }

  return layout
}

const formatLayoutPercent = (value) => `${Number((value * 100).toFixed(6))}%`

const createCanvasRectStyle = (layout) => {
  return [
    `left: ${formatLayoutPercent(layout.x)}`,
    `top: ${formatLayoutPercent(layout.y)}`,
    `width: ${formatLayoutPercent(layout.width)}`,
    `height: ${formatLayoutPercent(layout.height)}`
  ].join("; ")
}

const createProductCanvasRectStyle = (layout) => {
  const left = formatLayoutPercent(layout.x)
  const top = formatLayoutPercent(layout.y)
  const width = formatLayoutPercent(layout.width)
  const height = formatLayoutPercent(layout.height)

  return [
    `left: calc(${left} + (${KIOSK_PRODUCT_ITEM_HORIZONTAL_GAP_CSS} / 2))`,
    `top: calc(${top} + (${KIOSK_PRODUCT_ITEM_VERTICAL_GAP_CSS} / 2))`,
    `width: calc(${width} - ${KIOSK_PRODUCT_ITEM_HORIZONTAL_GAP_CSS})`,
    `height: calc(${height} - ${KIOSK_PRODUCT_ITEM_VERTICAL_GAP_CSS})`
  ].join("; ")
}

const createProductLayoutStyle = (product) => createProductCanvasRectStyle(requireProductLayout(product))

const createProductCardMarkup = (product, language, options = {}) => {
  const hasAttachments = getProductAttachments(product).length > 0
  const layoutStyle = options.style ?? createProductLayoutStyle(product)
  const layoutKind = options.layoutKind ?? "canvas-rect"
  return `
  <article
    class="kiosk-card${hasAttachments ? " kiosk-card--has-attachments" : ""}"
    data-product-card
    data-item-type="${product.itemType ?? "PRODUCT"}"
    data-product-id="${product.id}"
    data-product-layout="${layoutKind}"
    style="${layoutStyle}"
    ${hasAttachments ? 'data-product-has-attachments="true"' : ""}
    aria-label="${getProductName(product, language)}"
  >
    <div class="kiosk-card__glow"></div>
    <div class="kiosk-card__art">
      <img class="kiosk-card__image" src="${product.previewImageUrl}" alt="${getProductName(product, language)}" />
    </div>
    <span class="kiosk-card__label" data-product-card-label>${getProductName(product, language)}</span>
  </article>
`
}

const getAwardGroupLabel = (award, language) => {
  const awardDateText = typeof award?.awardDateText === "string" ? award.awardDateText.trim() : ""
  if (awardDateText === "") {
    return getUiCopy(language).buLayoutUncategorizedLabel
  }

  const yearMatch = awardDateText.match(/\b(19|20)\d{2}\b/)
  if (yearMatch) {
    return yearMatch[0]
  }

  return awardDateText
}

const groupAwardsForRender = (awards, language) => {
  const groups = new Map()
  const fallbackLabel = getUiCopy(language).buLayoutUncategorizedLabel

  for (const award of awards) {
    const groupLabel = getAwardGroupLabel(award, language)
    const bucket = groups.get(groupLabel) ?? []
    bucket.push(award)
    groups.set(groupLabel, bucket)
  }

  return Array.from(groups.entries())
    .map(([label, items]) => ({
      label,
      awards: [...items].sort((left, right) =>
        getProductName(left, language).localeCompare(getProductName(right, language), undefined, {
          numeric: true,
          sensitivity: "base"
        })
      )
    }))
    .sort((left, right) => {
      if (left.label === fallbackLabel && right.label !== fallbackLabel) {
        return 1
      }

      if (right.label === fallbackLabel && left.label !== fallbackLabel) {
        return -1
      }

      return right.label.localeCompare(left.label, undefined, {
        numeric: true,
        sensitivity: "base"
      })
    })
}

const createAwardCardMarkup = (award, language) => `
  <article
    class="kiosk-award-card"
    data-award-card
    data-item-type="${award.itemType ?? "AWARD"}"
    data-product-id="${award.id}"
    aria-label="${getProductName(award, language)}"
  >
    <div class="kiosk-award-card__art">
      <img class="kiosk-award-card__image" src="${award.previewImageUrl}" alt="${getProductName(award, language)}" />
    </div>
    <div class="kiosk-award-card__label">
      <span class="kiosk-award-card__title">${getProductName(award, language)}</span>
    </div>
  </article>
`

const createAwardsWallMarkup = (awards, language) => {
  if (!Array.isArray(awards) || awards.length === 0) {
    return ""
  }

  const groups = groupAwardsForRender(awards, language)

  return `
    <section class="kiosk-awards-wall" data-awards-wall aria-label="${language === "en" ? "Awards honor wall" : "奖项荣誉墙"}">
      ${groups
        .map(
          (group) => `
            <section class="kiosk-awards-wall__group" data-award-group="${group.label}">
              <header class="kiosk-awards-wall__group-header">
                <h3 class="kiosk-awards-wall__group-title">${group.label}</h3>
              </header>
              <div class="kiosk-awards-wall__grid">
                ${group.awards.map((award) => createAwardCardMarkup(award, language)).join("")}
              </div>
            </section>
          `
        )
        .join("")}
    </section>
  `
}

const resolveGalleryCardsForRender = (hall, state) => {
  if (!state.isBuLayoutEnabled) {
    return {
      layoutMode: "canvas",
      products: hall.products,
      awards: []
    }
  }

  return {
    layoutMode: "bu-grid",
    awards: hall.products.filter((product) => product?.itemType === "AWARD"),
    buLayout: buildBuLayoutRects(
      groupHallProductsByBu(hall.products.filter((product) => product?.itemType !== "AWARD"), state.language),
      state.galleryViewportMode
    )
  }
}

const createBuGroupMarkup = (group, language) => `
  <div class="kiosk-gallery__bu-group" data-bu-group="${group.label}" style="${createCanvasRectStyle(group.titleRect)}">
    <span class="kiosk-gallery__bu-group-pill">${group.label}</span>
  </div>
  ${group.products
    .map(({ product, rect }) =>
      createProductCardMarkup(product, language, {
        style: createProductCanvasRectStyle(rect),
        layoutKind: "bu-grid-rect"
      })
    )
    .join("")}
`

const createGalleryMarkup = (hall, state) => {
  const galleryCards = resolveGalleryCardsForRender(hall, state)

  if (galleryCards.layoutMode === "bu-grid") {
    return `
      <section class="kiosk-gallery" data-gallery-scroll-region aria-label="${getHallName(hall, state.language)}">
        <div class="kiosk-gallery__bu-layout" data-gallery-layout="bu-grid">
          <div
            class="kiosk-gallery__grid kiosk-gallery__grid--canvas kiosk-gallery__grid--bu"
            style="aspect-ratio: ${galleryCards.buLayout.aspectRatio};"
          >
            ${galleryCards.buLayout.groups.map((group) => createBuGroupMarkup(group, state.language)).join("")}
          </div>
          ${createAwardsWallMarkup(galleryCards.awards, state.language)}
        </div>
      </section>
    `
  }

  return `
    <section class="kiosk-gallery" data-gallery-scroll-region aria-label="${getHallName(hall, state.language)}">
      <div class="kiosk-gallery__bu-layout" data-gallery-layout="canvas">
        <div class="kiosk-gallery__grid kiosk-gallery__grid--canvas">
          ${galleryCards.products
            .map((product) => createProductCardMarkup(product, state.language))
            .join("")}
        </div>
        ${createAwardsWallMarkup(galleryCards.awards, state.language)}
      </div>
    </section>
  `
}

const createProductAttachmentGroupMarkup = (attachments, assetType, copy) => {
  const groupItems = attachments.filter((item) => item.attachment.assetType === assetType)
  if (groupItems.length === 0) {
    return ""
  }

  return `
    <div class="kiosk-detail__attachment-group" data-product-attachment-group="${assetType}">
      <h4 class="kiosk-detail__attachment-group-title">${getProductAttachmentTypeLabel(assetType, copy)}</h4>
      <div class="kiosk-detail__attachment-list">
        ${groupItems
          .map(
            ({ attachment, index }) => `
              <button
                type="button"
                class="kiosk-detail__attachment-item"
                data-product-attachment-index="${index}"
                data-product-attachment-asset-id="${attachment.assetId}"
              >
                <span class="kiosk-detail__attachment-type">${getProductAttachmentTypeLabel(attachment.assetType, copy)}</span>
                <span class="kiosk-detail__attachment-name">${attachment.originalName}</span>
                <span class="kiosk-detail__attachment-size">${formatProductAttachmentSize(attachment.bytes)}</span>
              </button>
            `
          )
          .join("")}
      </div>
    </div>
  `
}

const createProductAttachmentsMarkup = (product, state) => {
  const copy = getUiCopy(state.language)
  const attachments = getProductAttachments(product).map((attachment, index) => ({ attachment, index }))
  if (attachments.length === 0) {
    return ""
  }

  const errorMarkup =
    state.productAttachmentOpenErrorMessage.trim() !== ""
      ? `<p class="kiosk-detail__attachment-error" data-product-attachment-error>${state.productAttachmentOpenErrorMessage}</p>`
      : ""
  const progress = state.productAttachmentDownloadProgress
  const progressMarkup =
    progress && typeof progress.percent === "number"
      ? `<p class="kiosk-detail__attachment-progress" data-product-attachment-progress>${copy.productAttachmentDownloadProgress}：${progress.percent}%</p>
        <progress class="kiosk-detail__attachment-progress-bar" data-product-attachment-progress-bar max="100" value="${progress.percent}"></progress>`
      : progress
        ? `<p class="kiosk-detail__attachment-progress" data-product-attachment-progress>${copy.productAttachmentDownloadProgress}</p>`
        : ""

  return `
    <section class="kiosk-detail__attachments" data-product-attachments-section>
      <div class="kiosk-detail__description-header">
        <h3 class="kiosk-detail__description-title" data-product-attachments-title>${copy.productAttachmentsTitle}</h3>
      </div>
      ${errorMarkup}
      ${progressMarkup}
      ${PRODUCT_ATTACHMENT_TYPES.map((assetType) => createProductAttachmentGroupMarkup(attachments, assetType, copy)).join("")}
    </section>
  `
}

const createProductDetailMarkup = (hall, product, state, voiceLines, hasAudio) => {
  const copy = getUiCopy(state.language)
  const detail = product
  const isAward = product.itemType === "AWARD"
  const productName = getProductName(product, state.language)
  const hallTitle = getHallName(hall, state.language)
  const visibleFields = isAward
    ? [
        { label: copy.awardIssuerLabel, value: product.issuer },
        { label: copy.awardDateLabel, value: product.awardDateText },
        {
          label: state.language === "en" ? copy.awardFieldsTitle : copy.awardFieldsTitle,
          value: state.language === "en" ? product.subtitleEn : product.subtitleZh
        }
      ].filter((field) => typeof field.value === "string" && field.value.trim() !== "")
    : getVisibleBilingualFields(detail?.bilingualPublicFields, state.language)
  const playbackFailureMarkup =
    state.playbackStatus === "failed"
      ? `<p class="kiosk-detail__state" data-speaking-state>${state.playbackMessage}</p>`
      : ""

  return `
    <section class="kiosk-detail" data-product-detail-id="${product.id}" data-item-type="${product.itemType ?? "PRODUCT"}">
      <div class="kiosk-detail__layout" data-product-detail-layout>
        <div class="kiosk-detail__main" data-product-detail-main>
          <article class="kiosk-detail__hero">
            <div class="kiosk-detail__hero-stage">
              <div class="kiosk-detail__hero-glow"></div>
              <div class="kiosk-detail__art">
                <img class="kiosk-detail__hero-image" src="${product.previewImageUrl}" alt="${productName}" />
              </div>
            </div>
            <div class="kiosk-detail__copy" data-product-summary-content>
              <p class="kiosk-detail__eyebrow">${isAward ? copy.awardSummaryEyebrow : copy.productSummaryEyebrow} / ${hallTitle}</p>
              <h2 class="kiosk-detail__title" data-product-detail-title>${productName}</h2>
              <div class="kiosk-detail__tags" data-product-tags>
                <span class="kiosk-detail__tag" data-product-tag>${hallTitle}</span>
                <span class="kiosk-detail__tag" data-product-tag>${isAward ? copy.awardCodeLabel : copy.productCodeLabel}: ${product.code}</span>
              </div>
              ${createProductAttachmentsMarkup(product, state)}
            </div>
          </article>
          <section class="kiosk-detail__description" data-product-description-panel>
            <div class="kiosk-detail__description-header">
              <h3 class="kiosk-detail__description-title" data-product-description-title>${isAward ? copy.awardFieldsTitle : copy.productFieldsTitle}</h3>
              ${createWaveMarkup(state.playbackStatus === "playing" && !state.isMuted)}
            </div>
            <div class="kiosk-detail__description-copy">
              ${
                visibleFields.length > 0
                  ? visibleFields
                      .map(
                        (field, index) => `
                          <p data-product-description-line data-product-field-index="${index}">
                            <strong>${field.label}</strong>: ${field.value}
                          </p>
                        `
                      )
                      .join("")
                  : `<p data-product-description-line>${isAward ? copy.awardFieldsEmpty : copy.productFieldsEmpty}</p>`
              }
            </div>
          </section>
        </div>
        <aside class="kiosk-detail__narration-panel" data-product-detail-narration-panel>
          ${playbackFailureMarkup}
          <div class="kiosk-detail__voice-slot" data-product-detail-voice-panel>
            ${createVoicePanelMarkup(state, voiceLines, hasAudio)}
          </div>
        </aside>
      </div>
    </section>
  `
}

const createVoicePanelMarkup = (state, lines, hasAudio) => {
  const copy = getUiCopy(state.language)
  const isExpanded = state.isVoicePanelExpanded
  const shouldRenderVoicePanelPlaybackInHeader = hasAudio
  const shouldRenderCompanyDetailPlayback = state.screen === "company"
  const panelPlaybackMarkup = createRuntimePlaybackButtonMarkup({
    isPlaying: state.playbackStatus === "playing",
    label: state.playbackStatus === "playing" ? copy.voicePauseLabel : copy.voicePlayLabel,
    className: "kiosk-detail__speak",
    size: "panel",
    buttonAttributes: {
      "data-speech-toggle": true,
      ...(shouldRenderCompanyDetailPlayback ? { "data-company-detail-playback-button": true } : {})
    },
    iconAttributes: shouldRenderCompanyDetailPlayback ? { "data-company-detail-playback-icon": true } : {}
  })

  return `
    <aside
      class="kiosk-voice"
      data-active-category-id="${state.activeCategoryId}"
      data-voice-panel
      data-voice-panel-expanded="${isExpanded ? "true" : "false"}"
    >
      <div class="kiosk-voice__header">
        <div
          class="kiosk-voice__toggle-slot${shouldRenderVoicePanelPlaybackInHeader ? " kiosk-voice__toggle-slot--product-playback" : ""}"
          data-voice-panel-toggle-slot
        >
          ${shouldRenderVoicePanelPlaybackInHeader ? panelPlaybackMarkup : ""}
          <button
            class="kiosk-voice__panel-toggle"
            type="button"
            data-voice-panel-toggle
            aria-expanded="${isExpanded ? "true" : "false"}"
            aria-label="${isExpanded ? copy.voiceCollapseLabel : copy.voiceExpandLabel}"
            title="${isExpanded ? copy.voiceCollapseLabel : copy.voiceExpandLabel}"
          >
            ${createButtonControlIconOnlyMarkup(
              isExpanded ? "narration-panel-collapse" : "narration-panel-expand",
              isExpanded ? copy.voiceCollapseLabel : copy.voiceExpandLabel,
              { className: "kiosk-voice__panel-toggle-icon" }
            )}
          </button>
        </div>
        <div class="kiosk-voice__header-tools" data-voice-panel-controls>
          ${createLanguageToggleMarkup(state.language)}
          ${
            hasAudio
              ? `
                <button
                  class="kiosk-icon-button kiosk-icon-button--audio ${state.isMuted ? "is-muted" : "is-unmuted"}"
                  type="button"
                  data-speech-mute-toggle
                  data-audio-state="${state.isMuted ? "muted" : "unmuted"}"
                  aria-label="${state.isMuted ? copy.voiceUnmuteLabel : copy.voiceMuteLabel}"
                  title="${state.isMuted ? copy.voiceUnmuteLabel : copy.voiceMuteLabel}"
                >
                  ${createSpeakerIconMarkup(state.isMuted)}
                </button>
              `
              : ""
          }
          ${hasAudio ? createWaveMarkup(state.playbackStatus === "playing" && !state.isMuted) : ""}
        </div>
      </div>
      ${createVoicePreviewMarkup(lines)}
      <div class="kiosk-voice__copy" data-voice-copy>
        ${lines.map((line) => `<p>${line}</p>`).join("")}
      </div>
    </aside>
  `
}

const createLoadingMarkup = (language, status, showStatus) => {
  const copy = getUiCopy(language)
  const message = String(status?.message || "正在读取本地内容并连接内容服务器…").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

  return `
    <section class="kiosk-company-detail kiosk-company-detail--loading" data-screen="kiosk-loading">
      <div
        class="kiosk-loading-indicator"
        data-loading-indicator
        role="status"
        aria-live="polite"
        aria-label="${copy.loadingAriaLabel}"
      ></div>
      ${showStatus ? `<div class="kiosk-loading-copy"><p data-loading-status role="status">${message}</p><p>首次使用需要下载完整内容，请保持联网；全部校验完成后即可离线使用。</p></div>` : ""}
    </section>
  `
}

const createErrorMarkup = (language, errorMessage) => {
  const copy = getUiCopy(language)

  return `
    <section class="kiosk-company-detail" data-screen="kiosk-error">
      <header class="kiosk-company-detail__header">
        <p class="kiosk-detail__eyebrow">Showroom Runtime</p>
        <h2 class="kiosk-company-detail__title">${copy.errorTitle}</h2>
        <p class="kiosk-company-detail__copy" data-kiosk-error-message>${errorMessage}</p>
      </header>
      <button
        class="kiosk-company-detail__retry"
        type="button"
        data-retry-load
        aria-label="${copy.retryLabel}"
        title="${copy.retryLabel}"
      >
        ${createButtonControlIconOnlyMarkup(isEnglish(language) ? "retry-en" : "retry-cn", copy.retryLabel, {
          className: "kiosk-action-button__icon"
        })}
      </button>
    </section>
  `
}

const shouldRenderRuntimeStatus = (status) => Boolean(status?.message) && status.tone === "error"

const createRuntimeStatusMarkup = (status) => {
  if (!shouldRenderRuntimeStatus(status)) {
    return ""
  }

  return `
    <p class="kiosk-runtime-status kiosk-runtime-status--${status.tone ?? "info"}" data-runtime-status>
      ${status.message}
    </p>
  `
}

const resolveReadyViewData = (state) => {
  const copy = getUiCopy(state.language)
  const company = state.config.company
  const hall = state.activeHallSlot === 0 ? null : state.config.showrooms[state.activeHallSlot - 1]
  const product = hall?.products.find((item) => item.id === state.selectedProductId) ?? null
  const activeCategoryTitle = hall ? getHallName(hall, state.language) : copy.homeTitle
  const activeIconSrc = hall ? getHallIconSrc(hall) : null
  const currentVoiceLines = hall
    ? state.screen === "product" && product
      ? splitParagraphs(getProductSubtitle(product, state.language))
      : splitParagraphs(getHallDescription(hall, state.language))
    : splitParagraphs(getCompanySubtitle(company, state.language))
  const voiceLines =
    currentVoiceLines.length > 0 ? currentVoiceLines : hall ? [copy.hallEmptyBody] : [getCompanySubtitle(company, state.language)]
  const hasAudio = state.audioSource !== ""
  const kioskScreen = state.screen === "product" ? "detail" : "gallery"
  const isProductDetail = state.screen === "product" && Boolean(hall && product)

  return {
    copy,
    company,
    hall,
    product,
    activeCategoryId: state.activeCategoryId,
    activeCategoryTitle,
    activeIconSrc,
    isBuLayoutEnabled: state.isBuLayoutEnabled,
    voiceLines,
    hasAudio,
    kioskScreen,
    isProductDetail
  }
}

const createReadyHeaderLeftButtonMarkup = (copy, isProductDetail) =>
  isProductDetail
    ? `
      <button
        class="kiosk-title-strip__nav kiosk-title-strip__nav--left kiosk-title-strip__back"
        type="button"
        data-back-to-gallery
        aria-label="${copy.productBackLabel}"
        title="${copy.productBackLabel}"
      >
        ${createButtonControlIconOnlyMarkup("back-showroom", copy.productBackLabel, {
          className: "kiosk-title-strip__nav-icon"
        })}
      </button>
    `
    : `
      <button
        class="kiosk-title-strip__nav kiosk-title-strip__nav--left"
        type="button"
        data-shift-category="-1"
        aria-label="${copy.previousHallAria}"
      >
        ${createButtonControlIconMarkup("previous-showroom", { className: "kiosk-title-strip__nav-icon" })}
      </button>
    `

const createReadyHeaderMarkup = ({
  copy,
  activeCategoryId,
  activeCategoryTitle,
  activeIconSrc,
  isProductDetail,
  isBuLayoutEnabled
}) => `
  <div class="kiosk-header__halo kiosk-header__halo--left"></div>
  <div class="kiosk-header__halo kiosk-header__halo--right"></div>
  <div
    class="kiosk-title-strip"
    data-swipe-header
    data-active-category-id="${activeCategoryId}"
    data-swipe-dragging="false"
    data-swipe-axis="idle"
    style="--kiosk-swipe-shift: 0px;"
    tabindex="0"
    role="group"
    aria-label="${copy.swipeHeaderAria}"
  >
    ${createReadyHeaderLeftButtonMarkup(copy, isProductDetail)}
    <div class="kiosk-title-strip__center">
      <p class="kiosk-title-strip__title" data-active-category-title>${createActiveCategoryTitleMarkup(activeCategoryTitle, activeIconSrc)}</p>
    </div>
    ${
      isProductDetail
        ? ""
        : `
          <button
            class="kiosk-title-strip__nav kiosk-title-strip__nav--right"
            type="button"
            data-shift-category="1"
            aria-label="${copy.nextHallAria}"
          >
            ${createButtonControlIconMarkup("next-showroom", { className: "kiosk-title-strip__nav-icon" })}
          </button>
        `
    }
  </div>
`

const createReadyScreenMarkup = (state, { company, hall, product, voiceLines, hasAudio }) =>
  state.screen === "company"
    ? createCompanyDetailMarkup(company, state)
    : state.screen === "product" && hall && product
      ? createProductDetailMarkup(hall, product, state, voiceLines, hasAudio)
      : hall
        ? createGalleryMarkup(hall, state)
        : createHomeHeroMarkup(company, state.language, getUiCopy(state.language))

const createReadyMarkup = (state) => {
  const readyView = resolveReadyViewData(state)
  const { copy, voiceLines, hasAudio, kioskScreen } = readyView

  return `
    <div class="kiosk-shell" data-reference-layout="medical-kiosk" data-kiosk-screen="${kioskScreen}">
      <header class="kiosk-header" data-kiosk-header-region>
        ${createReadyHeaderMarkup(readyView)}
      </header>
      <div data-runtime-status-region>${createRuntimeStatusMarkup(state.runtimeStatus)}</div>
      <main class="kiosk-content" data-responsive-layout="swipe-title landscape-sidebar portrait-bottom-panel">
        <div data-kiosk-screen-region>
          ${createReadyScreenMarkup(state, readyView)}
        </div>
        ${
          state.screen === "product"
            ? ""
            : `
              <section>
                <div style="display:grid; gap:16px;" data-kiosk-voice-region>
                  ${createVoicePanelMarkup(state, voiceLines, hasAudio)}
                </div>
              </section>
            `
        }
      </main>
    </div>
  `
}

const createAppMarkup = (state) => `
  <div
    class="kiosk-app"
    data-load-state="${state.loadState}"
    data-language-current="${state.language}"
    style="${createCompanyDetailSettingsStyle(state.companyDetailSettings)}"
  >
    ${
      state.loadState === "loading"
        ? createLoadingMarkup(state.language, state.runtimeStatus, state.showLoadingStatus)
        : state.loadState === "error"
          ? createErrorMarkup(state.language, state.errorMessage)
          : createReadyMarkup(state)
    }
  </div>
`

const resolveAudioFactory = (options) => {
  const createAudio = options.createAudio ?? ((src) => new Audio(src))

  if (typeof createAudio !== "function") {
    throw new Error("Kiosk audio factory is required.")
  }

  return createAudio
}

const resolveHostUserAgent = (root, options) =>
  options.hostUserAgent ?? root.ownerDocument?.defaultView?.navigator?.userAgent ?? ""

const isWin7ShellHost = (userAgent) => userAgent.includes("YingtaiShowroomClient.Win7.Native/")

const resolveWin7ExitRequest = (root, options) => {
  if (typeof options.onWin7ExitRequested === "function") {
    return options.onWin7ExitRequested
  }

  return () => {
    root.ownerDocument?.defaultView?.console?.log(WIN7_SHELL_EXIT_SIGNAL)
  }
}

export const createMedicalKioskApp = (root, options = {}) => {
  if (!root) {
    throw new Error("Kiosk root element is required.")
  }

  const storage = options.storage ?? root.ownerDocument?.defaultView?.localStorage ?? null
  const persistedLanguage = readPersistedLanguage(storage)
  const persistedCompanyDetailSettings = readPersistedCompanyDetailSettings(storage)
  const win7AttachmentLocalPaths = readPersistedWin7AttachmentLocalPaths(storage)
  const createAudio = resolveAudioFactory(options)
  const hostUserAgent = resolveHostUserAgent(root, options)
  const shellExitEnabled = isWin7ShellHost(hostUserAgent)
  const requestWin7ShellExit = resolveWin7ExitRequest(root, options)
  const loadWebsiteConfig =
    options.loadWebsiteConfig ??
    (() =>
      fetchShowroomWebsiteConfig({
        siteKey: options.siteKey,
        stage: options.stage,
        endpoint: options.websiteConfigEndpoint,
        fetchImpl: options.fetchImpl
      }))
  const runtimeClientSettingsSiteKey = options.siteKey ?? SHOWROOM_SITE_KEY
  const runtimeClientSettingsStage = options.stage ?? SHOWROOM_STAGE
  const shouldUseRemoteCompanyDetailSettings =
    typeof options.loadCompanyDetailSettings === "function" ||
    (!options.loadWebsiteConfig &&
      !options.releaseRuntime &&
      Boolean(runtimeClientSettingsSiteKey && runtimeClientSettingsStage))
  const loadCompanyDetailSettings =
    options.loadCompanyDetailSettings ??
    (shouldUseRemoteCompanyDetailSettings
      ? () =>
          fetchShowroomRuntimeClientSettings({
            siteKey: runtimeClientSettingsSiteKey,
            stage: runtimeClientSettingsStage,
            endpoint: options.runtimeClientSettingsEndpoint,
            fetchImpl: options.fetchImpl
          })
      : null)
  const saveCompanyDetailSettings =
    options.saveCompanyDetailSettings ??
    (shouldUseRemoteCompanyDetailSettings
      ? (settings) =>
          saveShowroomRuntimeClientSettings({
            siteKey: runtimeClientSettingsSiteKey,
            stage: runtimeClientSettingsStage,
            endpoint: options.runtimeClientSettingsEndpoint,
            settings,
            fetchImpl: options.fetchImpl
          })
      : null)
  const releaseRuntime = options.loadWebsiteConfig
    ? null
    : options.releaseRuntime ??
      createShowroomReleaseRuntime({
        ...options,
        deferAssetInstall: options.deferAssetInstall ?? true
      })

  const swipeState = {
    active: false,
    pointerId: null,
    pointerType: "",
    surface: null,
    feedbackSurface: null,
    axis: "idle",
    startX: 0,
    startY: 0,
    suppressClick: false,
    dragOffset: 0
  }
  const browseScrollPositions = new Map()
  let hostAttachmentOpenSequence = 0
  const hiddenExitState = {
    homeTitleTapCount: 0
  }

  const state = {
    showLoadingStatus: options.showLoadingStatus === true,
    loadState: "loading",
    errorMessage: "",
    config: null,
    language: persistedLanguage,
    activeHallSlot: 0,
    activeCategoryId: "home",
    screen: "home",
    selectedProductId: null,
    isCompanyDetailSettingsOpen: false,
    companyDetailSettings: persistedCompanyDetailSettings,
    isMuted: false,
    isVoicePanelExpanded: false,
    playbackStatus: "idle",
    playbackErrorMessage: "",
    playbackMessage: getUiCopy(persistedLanguage).voiceIdle,
    productAttachmentOpenErrorMessage: "",
    productAttachmentDownloadProgress: null,
    audioSource: "",
    activeAudio: null,
    runtimeStatus: null,
    isBuLayoutEnabled: false,
    galleryViewportMode: "desktop"
  }

  const getCurrentBrowseCategoryKey = () => {
    if (!state.config || state.activeHallSlot === 0) {
      return "home"
    }

    return getActiveCategoryId(state.config.showrooms[state.activeHallSlot - 1])
  }

  const persistBrowseLocation = () => {
    persistHallKey(storage, getCurrentBrowseCategoryKey())
  }

  const resetBuLayoutState = () => {
    state.isBuLayoutEnabled = false
  }

  const resetHiddenExitState = () => {
    hiddenExitState.homeTitleTapCount = 0
  }

  const logCompanyDetailSettingsLocalOnly = (operation, error) => {
    const consoleRef = root.ownerDocument?.defaultView?.console ?? globalThis.console
    if (typeof consoleRef?.info === "function") {
      consoleRef.info(
        `SHOWROOM_RUNTIME_CLIENT_SETTINGS_${operation}_LOCAL_ONLY: backend settings unavailable; applied local client settings.`,
        error
      )
    }
  }

  const applyLoadedCompanyDetailSettings = (payload) => {
    const remoteSettings =
      payload && typeof payload === "object" && "companyDetailSettings" in payload
        ? payload.companyDetailSettings
        : payload

    if (!remoteSettings || typeof remoteSettings !== "object" || Array.isArray(remoteSettings)) {
      return
    }

    state.companyDetailSettings = normalizeCompanyDetailSettings({
      ...state.companyDetailSettings,
      ...remoteSettings
    })
    persistCompanyDetailSettings(storage, state.companyDetailSettings)
  }

  const loadRemoteCompanyDetailSettings = async () => {
    if (typeof loadCompanyDetailSettings !== "function") {
      return
    }

    try {
      applyLoadedCompanyDetailSettings(await loadCompanyDetailSettings())
    } catch (error) {
      logCompanyDetailSettingsLocalOnly("LOAD", error)
    }
  }

  const maybeRequestWin7ShellExit = (target) => {
    if (!(target instanceof Element) || !shellExitEnabled) {
      resetHiddenExitState()
      return false
    }

    if (target.closest("[data-shift-category], [data-language-option], [data-home-company-entry-card]")) {
      resetHiddenExitState()
      return false
    }

    const titleElement = target.closest("[data-active-category-title]")
    const swipeHeader = target.closest("[data-swipe-header]")
    const isHomeTitleRegion =
      state.activeCategoryId === "home" &&
      (titleElement instanceof HTMLElement ||
        (swipeHeader instanceof HTMLElement && swipeHeader.getAttribute("data-active-category-id") === "home"))

    if (!isHomeTitleRegion) {
      resetHiddenExitState()
      return false
    }

    hiddenExitState.homeTitleTapCount += 1
    if (hiddenExitState.homeTitleTapCount < 5) {
      return true
    }

    resetHiddenExitState()
    requestWin7ShellExit()
    return true
  }

  const activateLoadedConfig = (config) => {
    const shouldPreserveCurrentScreen = state.loadState === "ready" && Boolean(state.config)
    const previousScreen = state.screen
    const previousSelectedProductId = state.selectedProductId
    const previousCategoryKey = shouldPreserveCurrentScreen ? getCurrentBrowseCategoryKey() : readPersistedHallKey(storage)
    const nextActiveHallSlot = shouldPreserveCurrentScreen
      ? findHallSlotByCategoryKey(config, previousCategoryKey)
      : resolveHallSlotByCategoryKey(config, previousCategoryKey)

    if (nextActiveHallSlot === -1) {
      throw new Error(
        `KIOSK_ACTIVE_HALL_NOT_FOUND: active hall '${previousCategoryKey}' is not present in refreshed showroom config.`
      )
    }

    state.config = config
    state.activeHallSlot = nextActiveHallSlot
    resetBuLayoutState()

    if (shouldPreserveCurrentScreen && previousScreen === "product") {
      const hall = getActiveHall()
      const productExists = hall?.products.some((item) => item.id === previousSelectedProductId) ?? false

      if (!productExists) {
        throw new Error(
          `KIOSK_ACTIVE_PRODUCT_NOT_FOUND: active product '${previousSelectedProductId}' is not present in refreshed showroom config.`
        )
      }

      state.screen = "product"
      state.selectedProductId = previousSelectedProductId
    } else if (shouldPreserveCurrentScreen && previousScreen === "company") {
      state.screen = "company"
      state.selectedProductId = null
    } else {
      state.screen = state.activeHallSlot === 0 ? "home" : "gallery"
      state.selectedProductId = null
    }

    persistBrowseLocation()
  }

  const showLoadError = (error) => {
    state.loadState = "error"
    state.errorMessage = error instanceof Error ? error.message : "SHOWROOM_APP_CONFIG_UNAVAILABLE: unknown error."
    render()
  }

  const destroyAudio = () => {
    if (!state.activeAudio) {
      return
    }

    if (typeof state.activeAudio.pause === "function") {
      state.activeAudio.pause()
    }

    if ("currentTime" in state.activeAudio) {
      state.activeAudio.currentTime = 0
    }

    state.activeAudio = null
  }

  const resetPlaybackState = () => {
    state.playbackStatus = "idle"
    state.playbackErrorMessage = ""
  }

  const applyCompanyDetailSettingsToAppRoot = (appRoot) => {
    if (!(appRoot instanceof HTMLElement)) {
      return
    }

    for (const key of COMPANY_DETAIL_STYLE_SETTING_KEYS) {
      const definition = COMPANY_DETAIL_SETTING_DEFINITIONS[key]
      const value = parseCompanyDetailSettingValue(key, state.companyDetailSettings[key])
      appRoot.style.setProperty(definition.cssVariable, `${value}${definition.unit === "px" ? definition.unit : ""}`)
    }

    const cardLabelDefinition = COMPANY_DETAIL_SETTING_DEFINITIONS.cardLabelTextColor
    const cardLabelColor = parseCompanyDetailSettingValue("cardLabelTextColor", state.companyDetailSettings.cardLabelTextColor)
    const effectiveCardLabelColor = cardLabelColor === cardLabelDefinition.defaultValue ? "#ffffff" : cardLabelColor

    appRoot.style.setProperty("--kiosk-product-card-label-effective-color", effectiveCardLabelColor)
  }

  const updateCompanyDetailSettingOutputs = () => {
    for (const key of COMPANY_DETAIL_SETTING_KEYS) {
      const definition = COMPANY_DETAIL_SETTING_DEFINITIONS[key]
      const value = parseCompanyDetailSettingValue(key, state.companyDetailSettings[key])
      const output = root.querySelector(`[data-company-setting-value="${key}"]`)

      if (output instanceof HTMLElement) {
        output.textContent = `${value}${definition.unit === "color" ? "" : definition.unit}`
      }
    }
  }

  const applyCompanyDetailSettingsToView = () => {
    applyCompanyDetailSettingsToAppRoot(root.querySelector(".kiosk-app"))
    updateCompanyDetailSettingOutputs()
  }

  const getConfiguredAudioVolume = () =>
    parseCompanyDetailSettingValue("audioVolume", state.companyDetailSettings.audioVolume) / 100

  const applyAudioVolume = (audio) => {
    if (!audio || !("volume" in audio)) {
      throw new Error("KIOSK_AUDIO_VOLUME_UNAVAILABLE: audio controller must expose writable volume.")
    }

    audio.volume = getConfiguredAudioVolume()
  }

  const updateCompanyDetailSetting = (key, rawValue) => {
    const nextValue = parseCompanyDetailSettingValue(key, rawValue)

    state.companyDetailSettings = {
      ...state.companyDetailSettings,
      [key]: nextValue
    }

    persistCompanyDetailSettings(storage, state.companyDetailSettings)
    applyCompanyDetailSettingsToView()
    if (typeof saveCompanyDetailSettings === "function") {
      void Promise.resolve(saveCompanyDetailSettings(state.companyDetailSettings)).catch((error) => {
        logCompanyDetailSettingsLocalOnly("SAVE", error)
      })
    }

    if (key === "audioVolume" && state.activeAudio) {
      applyAudioVolume(state.activeAudio)
    }
  }


  const getActiveHall = () => {
    if (!state.config || state.activeHallSlot === 0) {
      return null
    }

    return state.config.showrooms[state.activeHallSlot - 1] ?? null
  }

  const getSelectedProduct = () => getActiveHall()?.products.find((item) => item.id === state.selectedProductId) ?? null

  const sendWin7NativeCommand = (command) => {
    root.ownerDocument?.defaultView?.console?.log(`${WIN7_NATIVE_COMMAND_PREFIX}${JSON.stringify(command)}`)
  }

  const win7AttachmentCacheKeys = new Set()
  const win7AttachmentCachePromises = new Map()
  const win7AttachmentOpenRequestCacheKeys = new Map()
  let activeWin7AttachmentCacheKey = ""
  let activeWin7AttachmentOpenToken = 0

  const setWin7AttachmentLocalPath = (cacheKey, localPath) => {
    win7AttachmentLocalPaths[cacheKey] = localPath
    persistWin7AttachmentLocalPaths(storage, win7AttachmentLocalPaths)
  }

  const clearWin7AttachmentLocalPath = (cacheKey) => {
    if (cacheKey in win7AttachmentLocalPaths) {
      delete win7AttachmentLocalPaths[cacheKey]
      persistWin7AttachmentLocalPaths(storage, win7AttachmentLocalPaths)
    }
  }

  const setWin7AttachmentDownloadProgress = (cacheKey, loadedBytes, totalBytes) => {
    const percent =
      Number.isFinite(totalBytes) && totalBytes > 0
        ? Math.max(0, Math.min(100, Math.round((loadedBytes / totalBytes) * 100)))
        : null
    state.productAttachmentDownloadProgress = { cacheKey, percent }
    render()
  }

  const clearWin7AttachmentDownloadProgress = (cacheKey) => {
    if (state.productAttachmentDownloadProgress?.cacheKey === cacheKey) {
      state.productAttachmentDownloadProgress = null
    }
  }

  const readWin7AttachmentResponseBody = async (response, attachment, cacheKey) => {
    const totalBytes = Number.isFinite(attachment.bytes) && attachment.bytes > 0 ? attachment.bytes : null
    const reader =
      response.body && typeof response.body.getReader === "function" ? response.body.getReader() : null

    setWin7AttachmentDownloadProgress(cacheKey, 0, totalBytes)

    if (reader) {
      let loadedBytes = 0
      for (;;) {
        const chunk = await reader.read()
        if (chunk.done) {
          break
        }
        loadedBytes += chunk.value?.byteLength ?? 0
        setWin7AttachmentDownloadProgress(cacheKey, loadedBytes, totalBytes)
      }
      return
    }

    if (typeof response.arrayBuffer === "function") {
      await response.arrayBuffer()
      setWin7AttachmentDownloadProgress(cacheKey, totalBytes ?? 1, totalBytes ?? 1)
      return
    }

    throw new Error("KIOSK_PRODUCT_ATTACHMENT_CACHE_FAILED: asset response body is not readable.")
  }

  const shouldRetryWin7LocalPathOpen = (detail) =>
    typeof detail.message === "string" &&
    detail.message.includes("LOCAL_RELEASE_ASSET_LOCAL_PATH_MISSING")

  const ensureWin7AttachmentCached = async (attachment) => {
    const cacheKey = getAttachmentCacheKey(attachment)
    if (win7AttachmentCacheKeys.has(cacheKey)) {
      return
    }

    const pendingCache = win7AttachmentCachePromises.get(cacheKey)
    if (pendingCache) {
      await pendingCache
      return
    }

    const assetUrl = resolveAttachmentAssetUrl(attachment)
    const cachePromise = (async () => {
      const response = await root.ownerDocument?.defaultView?.fetch?.(assetUrl, { cache: "reload" })
      if (!response || response.ok !== true) {
        throw new Error(`KIOSK_PRODUCT_ATTACHMENT_CACHE_FAILED: asset request failed with HTTP ${response?.status ?? 0}.`)
      }

      await readWin7AttachmentResponseBody(response, attachment, cacheKey)

      win7AttachmentCacheKeys.add(cacheKey)
    })()

    win7AttachmentCachePromises.set(cacheKey, cachePromise)
    try {
      await cachePromise
    } finally {
      win7AttachmentCachePromises.delete(cacheKey)
      clearWin7AttachmentDownloadProgress(cacheKey)
    }
  }

  const sendWin7OpenAttachmentCommand = (attachment, options = {}) => {
    const cacheKey = getAttachmentCacheKey(attachment)
    const command = createWin7OpenReleaseAssetCommand(attachment, options)
    const openToken = options.openToken ?? activeWin7AttachmentOpenToken
    win7AttachmentOpenRequestCacheKeys.set(command.requestId, {
      attachment,
      cacheKey,
      openToken,
      usedLocalPath: typeof command.localPath === "string" && command.localPath.trim() !== ""
    })
    sendWin7NativeCommand(command)
    render()
  }

  const openWin7ProductAttachment = (attachment, options = {}) => {
    const cacheKey = getAttachmentCacheKey(attachment)
    const storedLocalPath = typeof win7AttachmentLocalPaths[cacheKey] === "string" ? win7AttachmentLocalPaths[cacheKey] : ""
    const openToken = activeWin7AttachmentOpenToken + 1

    activeWin7AttachmentOpenToken = openToken
    activeWin7AttachmentCacheKey = cacheKey
    state.productAttachmentOpenErrorMessage = ""
    if (!options.forceDownload && storedLocalPath.trim() !== "") {
      state.productAttachmentDownloadProgress = null
      sendWin7OpenAttachmentCommand(attachment, { localPath: storedLocalPath, openToken })
      return
    }

    void ensureWin7AttachmentCached(attachment)
      .then(() => {
        if (activeWin7AttachmentCacheKey !== cacheKey) {
          return
        }
        sendWin7OpenAttachmentCommand(attachment, { openToken })
      })
      .catch((error) => {
        if (activeWin7AttachmentCacheKey !== cacheKey || activeWin7AttachmentOpenToken !== openToken) {
          return
        }
        state.productAttachmentOpenErrorMessage =
          error instanceof Error ? error.message : getUiCopy(state.language).productAttachmentOpenFailed
        render()
      })
    render()
  }

  const openProductAttachment = (attachmentIndex) => {
    const product = getSelectedProduct()
    if (!product) {
      throw new Error("KIOSK_PRODUCT_ATTACHMENT_OPEN_INVALID_STATE: no selected product.")
    }

    const attachments = getProductAttachments(product)
    const attachment = attachments[attachmentIndex]
    if (!attachment) {
      throw new Error(`KIOSK_PRODUCT_ATTACHMENT_NOT_FOUND: attachment ${attachmentIndex} is not present.`)
    }

    if (typeof options.openAttachment === "function") {
      const sequence = ++hostAttachmentOpenSequence
      state.productAttachmentOpenErrorMessage = ""
      Promise.resolve().then(() => options.openAttachment(attachment)).catch((error) => {
        if (sequence !== hostAttachmentOpenSequence) return
        state.productAttachmentOpenErrorMessage = error instanceof Error ? error.message : String(error)
        render()
      })
      render()
      return
    }

    if (!shellExitEnabled) {
      state.productAttachmentOpenErrorMessage = getUiCopy(state.language).productAttachmentShellOnly
      render()
      return
    }

    openWin7ProductAttachment(attachment)
  }

  const handleWin7NativeOpenResult = (event) => {
    if (!root.isConnected) {
      return
    }

    const detail = event instanceof CustomEvent && typeof event.detail === "object" && event.detail ? event.detail : null
    if (!detail || detail.command !== "openReleaseAsset") {
      return
    }

    let shouldApplyOpenResult = true
    if (typeof detail.requestId === "string") {
      const requestContext = win7AttachmentOpenRequestCacheKeys.get(detail.requestId)
      if (requestContext) {
        win7AttachmentOpenRequestCacheKeys.delete(detail.requestId)
        const { attachment, cacheKey, openToken, usedLocalPath } = requestContext
        shouldApplyOpenResult = activeWin7AttachmentCacheKey === cacheKey && activeWin7AttachmentOpenToken === openToken
        if (detail.success !== true) {
          win7AttachmentCacheKeys.delete(cacheKey)
          if (usedLocalPath && shouldRetryWin7LocalPathOpen(detail)) {
            clearWin7AttachmentLocalPath(cacheKey)
            if (shouldApplyOpenResult) {
              openWin7ProductAttachment(attachment, { forceDownload: true })
            }
            return
          }
        } else if (typeof detail.localPath === "string" && detail.localPath.trim() !== "") {
          win7AttachmentCacheKeys.add(cacheKey)
          setWin7AttachmentLocalPath(cacheKey, detail.localPath.trim())
        }
      }
    }

    if (!shouldApplyOpenResult) {
      return
    }

    state.productAttachmentOpenErrorMessage =
      detail.success === true
        ? ""
        : typeof detail.message === "string" && detail.message.trim() !== ""
          ? detail.message.trim()
          : getUiCopy(state.language).productAttachmentOpenFailed
    render()
  }

  const resolveAudioSource = () => {
    if (!state.config) {
      return ""
    }

    if (state.screen === "product") {
      const product = getSelectedProduct()
      return product ? getProductAudioSrc(product, state.language) : ""
    }

    if (state.screen === "home" || state.screen === "company") {
      return getCompanyAudioSrc(state.config.company, state.language)
    }

    if (state.screen === "gallery") {
      const hall = getActiveHall()
      return hall ? getHallAudioSrc(hall, state.language) : ""
    }

    return ""
  }

  const updateDerivedState = () => {
    const hall = getActiveHall()
    state.activeCategoryId = getActiveCategoryId(hall)
    state.audioSource = resolveAudioSource()
    state.galleryViewportMode = resolveBuLayoutViewportMode(root)

    const copy = getUiCopy(state.language)

    if (state.audioSource === "") {
      state.playbackMessage = copy.voiceUnavailable
      return
    }

    if (state.playbackStatus === "playing") {
      state.playbackMessage = copy.voicePlaying
      return
    }

    if (state.playbackStatus === "paused") {
      state.playbackMessage = copy.voicePaused
      return
    }

    if (state.playbackStatus === "failed") {
      state.playbackMessage = `${copy.voiceFailedPrefix}${state.playbackErrorMessage}`
      return
    }

    state.playbackMessage = copy.voiceIdle
  }

  const syncReadyView = ({ header = true, screen = true, voice = true, runtimeStatus = true } = {}) => {
    const appRoot = root.querySelector(".kiosk-app")
    const kioskShell = root.querySelector("[data-reference-layout='medical-kiosk']")
    const headerRegion = root.querySelector("[data-kiosk-header-region]")
    const runtimeStatusRegion = root.querySelector("[data-runtime-status-region]")
    const screenRegion = root.querySelector("[data-kiosk-screen-region]")
    const voiceRegion = root.querySelector("[data-kiosk-voice-region]")
    const requiresSidebarVoiceRegion = state.screen !== "product"

    if (
      state.loadState !== "ready" ||
      !(appRoot instanceof HTMLElement) ||
      !(kioskShell instanceof HTMLElement) ||
      !(headerRegion instanceof HTMLElement) ||
      !(runtimeStatusRegion instanceof HTMLElement) ||
      !(screenRegion instanceof HTMLElement) ||
      (requiresSidebarVoiceRegion && !(voiceRegion instanceof HTMLElement))
    ) {
      return false
    }

    const readyView = resolveReadyViewData(state)

    if (kioskShell.getAttribute("data-kiosk-screen") !== readyView.kioskScreen) {
      return false
    }

    appRoot.setAttribute("data-load-state", state.loadState)
    appRoot.setAttribute("data-language-current", state.language)
    applyCompanyDetailSettingsToAppRoot(appRoot)
    kioskShell.setAttribute("data-kiosk-screen", readyView.kioskScreen)

    if (header) {
      headerRegion.innerHTML = createReadyHeaderMarkup(readyView)
    }

    if (runtimeStatus) {
      runtimeStatusRegion.innerHTML = createRuntimeStatusMarkup(state.runtimeStatus)
    }

    if (screen) {
      screenRegion.innerHTML = createReadyScreenMarkup(state, readyView)
    }

    if (voice && voiceRegion instanceof HTMLElement) {
      voiceRegion.innerHTML = createVoicePanelMarkup(state, readyView.voiceLines, readyView.hasAudio)
    }

    if (voice && state.screen === "product") {
      const productVoiceRegion = root.querySelector("[data-product-detail-voice-panel]")

      if (productVoiceRegion instanceof HTMLElement) {
        productVoiceRegion.innerHTML = createVoicePanelMarkup(state, readyView.voiceLines, readyView.hasAudio)
      }
    }

    return true
  }

  const render = () => {
    try {
      updateDerivedState()
      if (syncReadyView()) {
        return
      }

      root.innerHTML = createAppMarkup(state)
    } catch (error) {
      destroyAudio()
      state.loadState = "error"
      state.errorMessage = error instanceof Error ? error.message : "SHOWROOM_APP_CONFIG_UNAVAILABLE: unknown error."
      state.screen = "home"
      state.selectedProductId = null
      resetPlaybackState()
      updateDerivedState()
      root.innerHTML = createAppMarkup(state)
    }
  }

  const getCurrentScrollTarget = () => {
    const view = root.ownerDocument?.defaultView ?? null
    const scrollingElement = root.ownerDocument?.scrollingElement ?? root.ownerDocument?.documentElement ?? null
    const candidates = [
      "[data-product-detail-id]",
      "[data-product-detail-loading]",
      "[data-product-detail-error]",
      "[data-company-detail-introduction-panel]",
      "[data-company-detail-panel]",
      "[data-gallery-scroll-region]"
    ]

    if (!view || !scrollingElement) {
      return {
        kind: "document",
        selector: null,
        top: scrollingElement?.scrollTop ?? 0
      }
    }

    for (const selector of candidates) {
      const candidate = root.querySelector(selector)

      if (!(candidate instanceof HTMLElement)) {
        continue
      }

      const overflowY = view.getComputedStyle(candidate).overflowY
      if (overflowY === "auto" || overflowY === "scroll") {
        return {
          kind: "element",
          selector,
          top: candidate.scrollTop
        }
      }
    }

    return {
      kind: "document",
      selector: null,
      top: scrollingElement.scrollTop
    }
  }

  const rerenderPreservingBrowseScroll = () => {
    const snapshot = getCurrentScrollTarget()
    render()

    if (snapshot.kind === "element" && typeof snapshot.selector === "string") {
      const nextTarget = root.querySelector(snapshot.selector)

      if (nextTarget instanceof HTMLElement) {
        nextTarget.scrollTop = snapshot.top
        return
      }
    }

    const scrollingElement = root.ownerDocument?.scrollingElement ?? root.ownerDocument?.documentElement ?? null

    if (scrollingElement instanceof HTMLElement) {
      scrollingElement.scrollTop = snapshot.top
    }
  }

  const getBrowseScrollTarget = () => {
    const view = root.ownerDocument?.defaultView ?? null
    const gallery = root.querySelector("[data-gallery-scroll-region]")
    const scrollingElement = root.ownerDocument?.scrollingElement ?? root.ownerDocument?.documentElement ?? null

    if (!view || !(gallery instanceof HTMLElement) || !scrollingElement) {
      return {
        kind: "document",
        target: scrollingElement,
        top: scrollingElement?.scrollTop ?? 0
      }
    }

    const overflowY = view.getComputedStyle(gallery).overflowY
    if (overflowY === "auto" || overflowY === "scroll") {
      return {
        kind: "element",
        target: gallery,
        top: gallery.scrollTop
      }
    }

    return {
      kind: "document",
      target: scrollingElement,
      top: scrollingElement.scrollTop
    }
  }

  const saveBrowseScrollPosition = () => {
    if (state.loadState !== "ready" || (state.screen !== "home" && state.screen !== "gallery")) {
      return
    }

    const { top } = getBrowseScrollTarget()
    browseScrollPositions.set(state.activeCategoryId, top)
  }

  const restoreBrowseScrollPosition = () => {
    if (state.loadState !== "ready" || (state.screen !== "home" && state.screen !== "gallery")) {
      return
    }

    const savedTop = browseScrollPositions.get(state.activeCategoryId)
    if (typeof savedTop !== "number") {
      return
    }

    const view = root.ownerDocument?.defaultView ?? null
    const { kind, target } = getBrowseScrollTarget()

    if (kind === "element" && target instanceof HTMLElement) {
      target.scrollTop = savedTop
      return
    }

    if (target instanceof HTMLElement) {
      target.scrollTop = savedTop
    }

    if (view && typeof view.scrollTo === "function") {
      view.scrollTo(0, savedTop)
    }
  }

  const ensureAudio = () => {
    const desiredSrc = resolveAudioSource()

    if (!desiredSrc) {
      throw new Error("KIOSK_AUDIO_UNAVAILABLE: no backend audio source is available for the current screen.")
    }

    if (state.activeAudio?.src === desiredSrc) {
      if ("muted" in state.activeAudio) {
        state.activeAudio.muted = state.isMuted
      }
      applyAudioVolume(state.activeAudio)
      return state.activeAudio
    }

    destroyAudio()
    const audio = createAudio(desiredSrc)

    if (!audio || typeof audio.play !== "function" || typeof audio.pause !== "function") {
      throw new Error("Kiosk audio controller is required.")
    }

    if ("src" in audio && !audio.src) {
      audio.src = desiredSrc
    }

    if ("muted" in audio) {
      audio.muted = state.isMuted
    }

    applyAudioVolume(audio)
    state.activeAudio = audio
    return audio
  }

  const stopPlayback = (nextStatus = "paused") => {
    destroyAudio()
    state.playbackStatus = nextStatus
    state.playbackErrorMessage = ""
    rerenderPreservingBrowseScroll()
  }

  const playAudio = async () => {
    try {
      const audio = ensureAudio()
      await audio.play()
      state.playbackStatus = "playing"
      state.playbackErrorMessage = ""
      rerenderPreservingBrowseScroll()
    } catch (error) {
      state.playbackStatus = "failed"
      state.playbackErrorMessage = error instanceof Error ? error.message : "unknown error."
      rerenderPreservingBrowseScroll()
    }
  }

  const continuePlaybackIfNeeded = (shouldContinue) => {
    if (!shouldContinue) {
      return
    }

    void playAudio()
  }

  const resetInteractiveState = () => {
    destroyAudio()
    resetPlaybackState()
    state.selectedProductId = null
    resetBuLayoutState()
  }

  const load = async () => {
    destroyAudio()
    state.loadState = "loading"
    state.errorMessage = ""
    state.activeHallSlot = 0
    state.screen = "home"
    state.isCompanyDetailSettingsOpen = false
    state.isVoicePanelExpanded = false
    state.runtimeStatus = null
    resetInteractiveState()
    render()

    try {
      if (releaseRuntime) {
        if (typeof loadCompanyDetailSettings === "function") {
          await loadRemoteCompanyDetailSettings()
        }
        await releaseRuntime.start({
          onActiveConfig: ({ config }) => {
            try {
              activateLoadedConfig(config)
              state.loadState = "ready"
              render()
            } catch (error) {
              showLoadError(error)
            }
          },
          onStatus: (status) => {
            state.runtimeStatus = status
            render()
          }
        })
      } else {
        const configPromise = loadWebsiteConfig()
        if (typeof loadCompanyDetailSettings === "function") {
          await loadRemoteCompanyDetailSettings()
        }
        activateLoadedConfig(await configPromise)
        state.loadState = "ready"
        render()
      }
    } catch (error) {
      showLoadError(error)
    }
  }

  const shiftCategory = (delta) => {
    if (state.loadState !== "ready" || !state.config) {
      return
    }

    const shouldContinuePlayback = state.playbackStatus === "playing"
    const totalSlots = state.config.showrooms.length + 1
    state.activeHallSlot = (state.activeHallSlot + delta + totalSlots) % totalSlots
    state.screen = state.activeHallSlot === 0 ? "home" : "gallery"
    persistBrowseLocation()
    state.isCompanyDetailSettingsOpen = false
    state.isVoicePanelExpanded = false
    resetInteractiveState()
    render()
    continuePlaybackIfNeeded(shouldContinuePlayback)
  }

  const openCompanyDetail = () => {
    if (state.loadState !== "ready" || !state.config) {
      return
    }

    state.isVoicePanelExpanded = false
    state.isCompanyDetailSettingsOpen = false
    activeWin7AttachmentCacheKey = ""
    state.productAttachmentOpenErrorMessage = ""
    resetBuLayoutState()
    saveBrowseScrollPosition()
    destroyAudio()
    resetPlaybackState()
    state.screen = "company"
    render()
    restoreBrowseScrollPosition()
  }

  const openProductDetail = (productId) => {
    if (state.loadState !== "ready" || !state.config) {
      return
    }

    const hall = getActiveHall()
    const product = hall?.products.find((item) => item.id === productId)

    if (!product) {
      return
    }

    state.isVoicePanelExpanded = false
    state.isCompanyDetailSettingsOpen = false
    activeWin7AttachmentCacheKey = ""
    state.productAttachmentOpenErrorMessage = ""
    resetBuLayoutState()
    saveBrowseScrollPosition()
    destroyAudio()
    resetPlaybackState()
    state.screen = "product"
    state.selectedProductId = product.id
    render()
  }

  const backToGallery = () => {
    if (state.loadState !== "ready") {
      return
    }

    destroyAudio()
    resetPlaybackState()
    state.screen = state.activeHallSlot === 0 ? "home" : "gallery"
    persistBrowseLocation()
    state.isVoicePanelExpanded = false
    state.isCompanyDetailSettingsOpen = false
    activeWin7AttachmentCacheKey = ""
    state.productAttachmentOpenErrorMessage = ""
    state.selectedProductId = null
    resetBuLayoutState()
    render()
    restoreBrowseScrollPosition()
  }

  const toggleBuLayout = () => {
    if (state.loadState !== "ready" || state.screen !== "gallery" || !getActiveHall()) {
      return
    }

    state.isBuLayoutEnabled = !state.isBuLayoutEnabled
    rerenderPreservingBrowseScroll()
  }

  const togglePlayback = async () => {
    if (state.audioSource === "") {
      return
    }

    if (state.playbackStatus === "playing") {
      stopPlayback("paused")
      return
    }

    await playAudio()
  }

  const toggleMute = () => {
    state.isMuted = !state.isMuted

    if (state.activeAudio && "muted" in state.activeAudio) {
      state.activeAudio.muted = state.isMuted
    }

    updateDerivedState()

    if (syncReadyView({ header: false, screen: state.screen === "product", voice: true })) {
      return
    }

    render()
  }

  const toggleVoicePanel = () => {
    state.isVoicePanelExpanded = !state.isVoicePanelExpanded

    updateDerivedState()

    if (syncReadyView({ header: false, screen: false, voice: true })) {
      return
    }

    rerenderPreservingBrowseScroll()
  }

  const toggleCompanyDetailSettings = () => {
    if (state.screen !== "company") {
      return
    }

    state.isCompanyDetailSettingsOpen = !state.isCompanyDetailSettingsOpen

    const toggle = root.querySelector("[data-company-detail-settings-toggle]")
    const panel = root.querySelector("[data-company-detail-settings-panel]")

    if (toggle instanceof HTMLElement && panel instanceof HTMLElement) {
      toggle.setAttribute("aria-expanded", state.isCompanyDetailSettingsOpen ? "true" : "false")

      if (state.isCompanyDetailSettingsOpen) {
        panel.removeAttribute("hidden")
      } else {
        panel.setAttribute("hidden", "")
      }

      return
    }

    rerenderPreservingBrowseScroll()
  }

  const switchLanguage = (nextLanguage) => {
    const resolvedLanguage = resolveLanguage(nextLanguage)

    if (resolvedLanguage === state.language) {
      return
    }

    const shouldContinuePlayback = state.playbackStatus === "playing"
    destroyAudio()
    resetPlaybackState()
    state.language = resolvedLanguage
    persistLanguage(storage, resolvedLanguage)
    render()
    continuePlaybackIfNeeded(shouldContinuePlayback)
  }

  const applySwipeFeedback = (surface, { dragging = false, axis = "idle", shiftPx = 0 } = {}) => {
    if (!(surface instanceof HTMLElement)) {
      return
    }

    surface.setAttribute("data-swipe-dragging", dragging ? "true" : "false")
    surface.setAttribute("data-swipe-axis", axis)
    surface.style.setProperty("--kiosk-swipe-shift", `${Math.round(shiftPx)}px`)
  }

  const resolveSwipeSurfaces = (target) => {
    if (!(target instanceof Element)) {
      return null
    }

    const headerSurface = target.closest("[data-swipe-header]")
    if (headerSurface instanceof HTMLElement) {
      return {
        surface: headerSurface,
        feedbackSurface: headerSurface,
        captureOnStart: true
      }
    }

    const gallerySurface = target.closest("[data-gallery-scroll-region]")
    const feedbackSurface = root.querySelector("[data-swipe-header]")

    if (gallerySurface instanceof HTMLElement && feedbackSurface instanceof HTMLElement) {
      return {
        surface: gallerySurface,
        feedbackSurface,
        captureOnStart: false
      }
    }

    return null
  }

  const ensureSwipePointerCapture = () => {
    if (
      !(swipeState.surface instanceof HTMLElement) ||
      swipeState.pointerId === null ||
      typeof swipeState.surface.setPointerCapture !== "function"
    ) {
      return
    }

    if (
      typeof swipeState.surface.hasPointerCapture === "function" &&
      swipeState.surface.hasPointerCapture(swipeState.pointerId)
    ) {
      return
    }

    swipeState.surface.setPointerCapture(swipeState.pointerId)
  }

  const resetSwipeState = ({ preserveSuppressClick = false, releaseCapture = true } = {}) => {
    if (swipeState.feedbackSurface instanceof HTMLElement) {
      applySwipeFeedback(swipeState.feedbackSurface, { dragging: false, axis: "idle", shiftPx: 0 })
    }

    if (swipeState.surface instanceof HTMLElement) {
      if (
        releaseCapture &&
        swipeState.pointerId !== null &&
        typeof swipeState.surface.hasPointerCapture === "function" &&
        swipeState.surface.hasPointerCapture(swipeState.pointerId) &&
        typeof swipeState.surface.releasePointerCapture === "function"
      ) {
        swipeState.surface.releasePointerCapture(swipeState.pointerId)
      }
    }

    swipeState.active = false
    swipeState.pointerId = null
    swipeState.pointerType = ""
    swipeState.surface = null
    swipeState.feedbackSurface = null
    swipeState.axis = "idle"
    swipeState.startX = 0
    swipeState.startY = 0
    swipeState.dragOffset = 0

    if (!preserveSuppressClick) {
      swipeState.suppressClick = false
    }
  }

  const completeSwipe = (endX, endY) => {
    if (!swipeState.active) {
      return
    }

    const deltaX = endX - swipeState.startX
    const deltaY = endY - swipeState.startY

    if (swipeState.axis !== "x" || Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) {
      resetSwipeState()
      return
    }

    resetSwipeState({ preserveSuppressClick: true })
    swipeState.suppressClick = true
    shiftCategory(deltaX < 0 ? 1 : -1)
  }

  root.addEventListener("pointerdown", (event) => {
    const swipeSurfaces = resolveSwipeSurfaces(event.target)

    if (!swipeSurfaces) {
      return
    }

    if (event.target instanceof Element && event.target.closest("[data-shift-category], [data-back-to-gallery]")) {
      return
    }

    if (event.pointerType === "mouse" && event.button !== 0) {
      return
    }

    swipeState.active = true
    swipeState.pointerId = event.pointerId
    swipeState.pointerType = event.pointerType
    swipeState.surface = swipeSurfaces.surface
    swipeState.feedbackSurface = swipeSurfaces.feedbackSurface
    swipeState.axis = "idle"
    swipeState.suppressClick = false
    swipeState.startX = event.clientX
    swipeState.startY = event.clientY

    if (swipeSurfaces.captureOnStart) {
      ensureSwipePointerCapture()
    }
  })

  root.addEventListener("pointermove", (event) => {
    if (!swipeState.active || swipeState.pointerId !== event.pointerId || !(swipeState.feedbackSurface instanceof HTMLElement)) {
      return
    }

    const deltaX = event.clientX - swipeState.startX
    const deltaY = event.clientY - swipeState.startY
    const absoluteX = Math.abs(deltaX)
    const absoluteY = Math.abs(deltaY)

    if (swipeState.axis === "idle") {
      if (absoluteX < 12 && absoluteY < 12) {
        return
      }

      swipeState.axis = absoluteX > absoluteY ? "x" : "y"
    }

    if (swipeState.axis !== "x") {
      applySwipeFeedback(swipeState.feedbackSurface, { dragging: false, axis: swipeState.axis, shiftPx: 0 })
      return
    }

    swipeState.dragOffset = Math.max(-96, Math.min(96, deltaX))

    if (absoluteX > 8) {
      swipeState.suppressClick = true
    }

    ensureSwipePointerCapture()

    if (typeof event.preventDefault === "function") {
      event.preventDefault()
    }

    applySwipeFeedback(swipeState.feedbackSurface, {
      dragging: true,
      axis: "x",
      shiftPx: swipeState.dragOffset
    })
  })

  root.addEventListener("pointerup", (event) => {
    if (!swipeState.active || swipeState.pointerId !== event.pointerId) {
      return
    }

    completeSwipe(event.clientX, event.clientY)
  })

  root.addEventListener("pointercancel", (event) => {
    if (!swipeState.active || swipeState.pointerId !== event.pointerId) {
      return
    }

    resetSwipeState()
  })

  root.addEventListener("keydown", (event) => {
    const swipeSurface = event.target instanceof Element ? event.target.closest("[data-swipe-header]") : null

    if (!swipeSurface) {
      return
    }

    if (event.key === "ArrowLeft") {
      shiftCategory(-1)
    }

    if (event.key === "ArrowRight") {
      shiftCategory(1)
    }
  })

  root.addEventListener("input", (event) => {
    const target = event.target instanceof Element ? event.target : null
    const input = target?.closest("[data-company-setting-slider], [data-company-setting-color]")
    const InputElement = root.ownerDocument?.defaultView?.HTMLInputElement

    if (!InputElement || !(input instanceof InputElement)) {
      return
    }

    updateCompanyDetailSetting(input.dataset.companySetting, input.value)
  })

  root.addEventListener("click", (event) => {
    if (swipeState.suppressClick) {
      swipeState.suppressClick = false
      return
    }

    const target = event.target instanceof Element ? event.target : null

    if (!target) {
      return
    }

    if (maybeRequestWin7ShellExit(target)) {
      return
    }

    const languageButton = target.closest("[data-language-option]")
    if (languageButton instanceof HTMLElement) {
      switchLanguage(languageButton.dataset.languageOption)
      return
    }


    if (target.closest("[data-retry-load]")) {
      void load()
      return
    }

    if (target.closest("[data-shift-category='-1']")) {
      shiftCategory(-1)
      return
    }

    if (target.closest("[data-shift-category='1']")) {
      shiftCategory(1)
      return
    }

    if (target.closest("[data-home-company-entry-card]")) {
      openCompanyDetail()
      return
    }

    if (target.closest("[data-company-back]")) {
      backToGallery()
      return
    }

    if (target.closest("[data-company-detail-settings-toggle]")) {
      toggleCompanyDetailSettings()
      return
    }

    const productAttachment = target.closest("[data-product-attachment-index]")
    if (productAttachment instanceof HTMLElement && productAttachment.dataset.productAttachmentIndex) {
      openProductAttachment(Number(productAttachment.dataset.productAttachmentIndex))
      return
    }

    const productCard = target.closest("[data-product-id]")
    if (productCard instanceof HTMLElement && productCard.dataset.productId) {
      void openProductDetail(productCard.dataset.productId)
      return
    }

    if (target.closest("[data-back-to-gallery]")) {
      backToGallery()
      return
    }

    if (target.closest("[data-speech-toggle]")) {
      void togglePlayback()
      return
    }

    if (target.closest("[data-speech-mute-toggle]")) {
      toggleMute()
      return
    }

    if (target.closest("[data-voice-panel-toggle]")) {
      toggleVoicePanel()
    }
  })

  root.ownerDocument?.defaultView?.addEventListener(WIN7_NATIVE_OPEN_RESULT_EVENT, handleWin7NativeOpenResult)

  void load()

  return {
    reload: load
  }
}
