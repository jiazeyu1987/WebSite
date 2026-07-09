import { fetchShowroomWebsiteConfig } from "./showroom-api.js"
import { createShowroomReleaseRuntime } from "./showroom-release-runtime.js"
import { formatCompanyIntroductionSections, resolveCompanyDetailFields } from "./company-detail-fields.js"
import { createRuntimePlaybackButtonMarkup } from "./runtime-playback-button.js"
import { createButtonControlIconMarkup, createButtonControlIconOnlyMarkup } from "./button-control-icons.js"

const SHOWROOM_LANGUAGE_STORAGE_KEY = "showroom-language"
const SHOWROOM_LANGUAGES = new Set(["zh", "en"])

const SHOWROOM_COPY = {
  zh: {
    shellEyebrow: "Showroom App",
    runtimeEyebrow: "Showroom Runtime",
    loadingAriaLabel: "\u6b63\u5728\u52a0\u8f7d\u516c\u53f8\u5c55\u5385\u6570\u636e",
    errorTitle: "\u516c\u53f8\u5c55\u5385\u6570\u636e\u52a0\u8f7d\u5931\u8d25",
    retryLabel: "\u91cd\u65b0\u52a0\u8f7d",
    languageLabel: "\u8bed\u8a00\u5207\u6362",
    languageZh: "\u4e2d\u6587",
    languageEn: "English",
    landingCta: "\u70b9\u51fb\u8fdb\u5165\u516c\u53f8\u8be6\u60c5",
    headerBody: "\u516c\u5f00\u5165\u53e3\u4ec5\u5c55\u793a\u516c\u53f8\u4e3b\u89c6\u89c9\u3001\u516c\u53f8\u8be6\u60c5\u548c\u8bb2\u89e3\u64ad\u653e\u3002",
    detailEyebrow: "\u516c\u53f8\u8be6\u60c5",
    detailCardsTitle: "\u516c\u53f8\u4ecb\u7ecd",
    detailNarrationTitle: "\u8bed\u97f3\u8bb2\u89e3\u6587\u6848",
    backLabel: "\u8fd4\u56de\u9996\u9875",
    playLabel: "\u64ad\u653e\u8bb2\u89e3",
    pauseLabel: "\u6682\u505c\u8bb2\u89e3",
    playbackIdle: "\u672a\u5f00\u59cb\u64ad\u653e",
    playbackPaused: "\u5df2\u6682\u505c",
    playbackPlaying: "\u6b63\u5728\u64ad\u653e\u4e2d\u6587\u8bb2\u89e3",
    playbackFailedPrefix: "\u64ad\u653e\u5931\u8d25\uff1a",
    emptyTitle: "\u6682\u65e0\u516c\u53f8\u516c\u5f00\u4fe1\u606f",
    emptyBody: "\u5f53\u524d\u516c\u53f8\u672a\u53d1\u5e03\u53ef\u5c55\u793a\u7684\u516c\u5f00\u5b57\u6bb5\u3002"
  },
  en: {
    shellEyebrow: "Showroom App",
    runtimeEyebrow: "Showroom Runtime",
    loadingAriaLabel: "Loading company showroom data",
    errorTitle: "Failed to load company showroom data",
    retryLabel: "Retry load",
    languageLabel: "Language",
    languageZh: "\u4e2d\u6587",
    languageEn: "English",
    landingCta: "View company profile",
    headerBody: "The public entry shows the company hero, company detail, and synchronized narration playback.",
    detailEyebrow: "Company Detail",
    detailCardsTitle: "Company Profile",
    detailNarrationTitle: "Narration Script",
    backLabel: "Back to home",
    playLabel: "Play narration",
    pauseLabel: "Pause narration",
    playbackIdle: "Narration not started",
    playbackPaused: "Narration paused",
    playbackPlaying: "Playing English narration",
    playbackFailedPrefix: "Playback failed: ",
    emptyTitle: "No public company information",
    emptyBody: "The current company has not published any public fields."
  }
}

const isSupportedLanguage = (value) => SHOWROOM_LANGUAGES.has(value)

const getShowroomCopy = (language) => SHOWROOM_COPY[language] ?? SHOWROOM_COPY.zh

const getStorage = (root, options) => options.storage ?? root.ownerDocument?.defaultView?.localStorage ?? null

const readPersistedLanguage = (storage) => {
  const value = storage?.getItem(SHOWROOM_LANGUAGE_STORAGE_KEY) ?? "zh"
  return isSupportedLanguage(value) ? value : "zh"
}

const persistLanguage = (storage, language) => {
  storage?.setItem(SHOWROOM_LANGUAGE_STORAGE_KEY, language)
}

const getCompanyName = (company, language) => (language === "en" ? company.nameEn : company.name)
const getCompanySubtitle = (company, language) => (language === "en" ? company.subtitleEn : company.subtitleZh)
const getCompanyAudioSrc = (company, language) => (language === "en" ? company.audioEn : company.audioZh)
const getPlaybackMessage = (state) => {
  const copy = getShowroomCopy(state.language)

  if (state.playbackStatus === "playing") {
    return copy.playbackPlaying
  }

  if (state.playbackStatus === "paused") {
    return copy.playbackPaused
  }

  if (state.playbackStatus === "failed") {
    return `${copy.playbackFailedPrefix}${state.playbackErrorMessage}`
  }

  return copy.playbackIdle
}

const createCompanyIntroductionSectionMarkup = (section, index) => `
  <section
    class="showroom-company-introduction-section"
    data-company-introduction-section
    data-company-introduction-section-index="${index}"
  >
    <h4 class="showroom-company-introduction-section__title" data-company-introduction-section-title>${section.label}</h4>
    <p class="showroom-company-introduction-section__body" data-company-introduction-section-body>${section.value}</p>
  </section>
`

const createLanguageToggleMarkup = (language) => {
  const copy = getShowroomCopy(language)

  return `
    <div class="showroom-language-toggle" data-language-toggle role="group" aria-label="${copy.languageLabel}">
      <button
        class="showroom-language-toggle__button"
        type="button"
        data-language-option="zh"
        aria-pressed="${language === "zh" ? "true" : "false"}"
      >
        ${createButtonControlIconOnlyMarkup("showroom-segment-cn", copy.languageZh, {
          className: "showroom-language-toggle__icon"
        })}
      </button>
      <button
        class="showroom-language-toggle__button"
        type="button"
        data-language-option="en"
        aria-pressed="${language === "en" ? "true" : "false"}"
      >
        ${createButtonControlIconOnlyMarkup("showroom-segment-en", copy.languageEn, {
          className: "showroom-language-toggle__icon"
        })}
      </button>
    </div>
  `
}

const createLoadingMarkup = (language) => {
  const copy = getShowroomCopy(language)

  return `
    <section class="showroom-state showroom-state--loading" data-screen="showroom-loading">
      <div
        class="showroom-loading-indicator"
        data-loading-indicator
        role="status"
        aria-live="polite"
        aria-label="${copy.loadingAriaLabel}"
      ></div>
    </section>
  `
}

const shouldRenderRuntimeStatus = (status) => Boolean(status?.message) && status.tone === "error"

const createRuntimeStatusMarkup = (status) => {
  if (!shouldRenderRuntimeStatus(status)) {
    return ""
  }

  return `
    <p class="showroom-runtime-status showroom-runtime-status--${status.tone ?? "info"}" data-runtime-status>
      ${status.message}
    </p>
  `
}

const createErrorMarkup = (language, errorMessage) => {
  const copy = getShowroomCopy(language)

  return `
    <section class="showroom-state showroom-state--error" data-screen="showroom-error">
      <p class="showroom-eyebrow">${copy.shellEyebrow}</p>
      <h2>${copy.errorTitle}</h2>
      <p class="showroom-state__message" data-error-message>${errorMessage}</p>
      <button
        class="showroom-action"
        type="button"
        data-retry-load
        aria-label="${copy.retryLabel}"
        title="${copy.retryLabel}"
      >
        ${createButtonControlIconOnlyMarkup(language === "en" ? "retry-en" : "retry-cn", copy.retryLabel, {
          className: "showroom-action__icon"
        })}
      </button>
    </section>
  `
}

const createLandingMarkup = (company, language) => {
  const copy = getShowroomCopy(language)
  const companyName = getCompanyName(company, language)

  return `
    <section class="showroom-screen showroom-screen--landing" data-screen="company-landing">
      <div class="showroom-landing">
        <button class="showroom-company-card" type="button" data-company-entry-card>
          <img
            class="showroom-company-card__image"
            data-company-entry-image
            src="${company.homeImage}"
            alt="${companyName}"
          />
          <span class="showroom-company-card__caption">
            <strong>${companyName}</strong>
            <span class="showroom-company-card__cta">
              ${createButtonControlIconOnlyMarkup(language === "en" ? "company-profile-en" : "company-profile-cn", copy.landingCta, {
                className: "showroom-company-card__cta-icon"
              })}
            </span>
          </span>
        </button>
      </div>
    </section>
  `
}

const createPlaybackButtonMarkup = (state, label, buttonAttributes, size, className) =>
  createRuntimePlaybackButtonMarkup({
    isPlaying: state.playbackStatus === "playing",
    label,
    className,
    size,
    buttonAttributes
  })

const createDetailMarkup = (company, state) => {
  const copy = getShowroomCopy(state.language)
  const companyName = getCompanyName(company, state.language)
  const companySubtitle = getCompanySubtitle(company, state.language)
  const visibleFields = resolveCompanyDetailFields(company, state.language)
  const companyIntroductionSections = formatCompanyIntroductionSections(visibleFields)

  return `
    <section class="showroom-screen showroom-screen--detail" data-screen="company-detail" data-company-detail>
      <div class="showroom-detail">
        <header class="showroom-detail__headerbar">
          <button
            class="showroom-detail__back"
            type="button"
            data-company-back
            aria-label="${copy.backLabel}"
            title="${copy.backLabel}"
          >
            ${createButtonControlIconOnlyMarkup("back-home", copy.backLabel, {
              className: "showroom-action__icon"
            })}
          </button>
          <p class="showroom-play-state showroom-detail__state" data-company-play-state>${getPlaybackMessage(state)}</p>
        </header>

        <article class="showroom-detail__hero" data-company-detail-media>
          <div class="showroom-detail__hero-stage">
            <div class="showroom-detail__hero-glow"></div>
            <img class="showroom-detail__hero-image" src="${company.homeImage}" alt="${companyName}" />
          </div>
          <div class="showroom-detail__copy">
            <p class="showroom-detail__eyebrow">${copy.detailEyebrow}</p>
            <h2 data-company-detail-title>${companyName}</h2>
            <div
              class="showroom-detail__actions showroom-detail__action-bar"
              data-company-detail-actions
              data-company-detail-action-bar
            >
              ${createPlaybackButtonMarkup(
                state,
                state.playbackStatus === "playing" ? copy.pauseLabel : copy.playLabel,
                { "data-company-play": true },
                "panel",
                "showroom-detail__speak"
              )}
            </div>
          </div>
        </article>

        ${
          companyIntroductionSections.length > 0
            ? `
              <section class="showroom-detail__description" data-company-introduction-panel>
                <div class="showroom-detail__description-header">
                  <h3 class="showroom-detail__description-title">${copy.detailCardsTitle}</h3>
                </div>
                <div class="showroom-company-introduction-wrap">
                  <div class="showroom-company-introduction" data-company-introduction>
                    ${companyIntroductionSections.map((section, index) => createCompanyIntroductionSectionMarkup(section, index)).join("")}
                  </div>
                </div>
              </section>
            `
            : `
              <section class="showroom-empty-state" data-company-empty-state>
                <h3>${copy.emptyTitle}</h3>
                <p>${copy.emptyBody}</p>
              </section>
            `
        }

        <section class="showroom-detail__transcript" data-company-detail-summary>
          <div class="showroom-detail__description-header">
            <h3 class="showroom-detail__description-title">${copy.detailNarrationTitle}</h3>
          </div>
          <div class="showroom-detail__transcript-copy">
            <p class="showroom-copy" data-company-detail-copy>${companySubtitle}</p>
          </div>
        </section>
      </div>
    </section>
  `
}

const createMobileActionBarMarkup = (state) => {
  const copy = getShowroomCopy(state.language)

  return `
    <div class="showroom-mobile-action-bar" data-company-mobile-action-bar>
      <button
        class="showroom-back"
        type="button"
        data-company-mobile-back
        aria-label="${copy.backLabel}"
        title="${copy.backLabel}"
      >
        ${createButtonControlIconOnlyMarkup("back-home", copy.backLabel, {
          className: "showroom-action__icon"
        })}
      </button>
      ${createPlaybackButtonMarkup(
        state,
        state.playbackStatus === "playing" ? copy.pauseLabel : copy.playLabel,
        { "data-company-mobile-play": true },
        "mobile",
        "showroom-play"
      )}
      <p class="showroom-play-state" data-company-mobile-play-state>${getPlaybackMessage(state)}</p>
    </div>
  `
}

const createReadyMarkup = (config, state) => {
  const copy = getShowroomCopy(state.language)
  const companyName = getCompanyName(config.company, state.language)

  return `
    <div class="showroom-ready">
      <header class="showroom-header">
        <div class="showroom-header__copy">
          <div class="showroom-header__topbar">
            <div class="showroom-header__text">
              <p class="showroom-eyebrow">${copy.runtimeEyebrow}</p>
              <h1>${companyName}</h1>
            </div>
            ${createLanguageToggleMarkup(state.language)}
          </div>
          ${createRuntimeStatusMarkup(state.runtimeStatus)}
          <p class="showroom-copy">${copy.headerBody}</p>
        </div>
      </header>
      ${state.screen === "detail" ? createDetailMarkup(config.company, state) : createLandingMarkup(config.company, state.language)}
      ${state.screen === "detail" ? createMobileActionBarMarkup(state) : ""}
    </div>
  `
}

const createAppMarkup = (state) => `
  <div class="showroom-app" data-showroom-app data-load-state="${state.loadState}" data-language-current="${state.language}">
    ${
      state.loadState === "loading"
        ? createLoadingMarkup(state.language)
        : state.loadState === "error"
          ? createErrorMarkup(state.language, state.errorMessage)
          : createReadyMarkup(state.config, state)
    }
  </div>
`

const resolveAudioFactory = (options) => {
  const createAudio = options.createAudio ?? ((src) => new Audio(src))

  if (typeof createAudio !== "function") {
    throw new Error("Showroom app audio factory is required.")
  }

  return createAudio
}

export const createShowroomConsumerApp = (root, options = {}) => {
  if (!root) {
    throw new Error("Showroom app root element is required.")
  }

  const loadWebsiteConfig =
    options.loadWebsiteConfig ??
    (() =>
      fetchShowroomWebsiteConfig({
        siteKey: options.siteKey,
        stage: options.stage,
        endpoint: options.endpoint,
        fetchImpl: options.fetchImpl
      }))
  const releaseRuntime = options.loadWebsiteConfig
    ? null
    : options.releaseRuntime ??
      createShowroomReleaseRuntime({
        ...options,
        deferAssetInstall: options.deferAssetInstall ?? true
      })
  const createAudio = resolveAudioFactory(options)
  const storage = getStorage(root, options)

  const state = {
    loadState: "loading",
    errorMessage: "",
    config: null,
    screen: "landing",
    language: readPersistedLanguage(storage),
    playbackStatus: "idle",
    playbackErrorMessage: "",
    companyAudio: null,
    runtimeStatus: null
  }

  const resetPlaybackState = () => {
    state.playbackStatus = "idle"
    state.playbackErrorMessage = ""
  }

  const destroyCompanyAudio = () => {
    if (!state.companyAudio) {
      return
    }

    if (typeof state.companyAudio.pause === "function") {
      state.companyAudio.pause()
    }

    if ("currentTime" in state.companyAudio) {
      state.companyAudio.currentTime = 0
    }

    state.companyAudio = null
  }

  const render = () => {
    try {
      root.innerHTML = createAppMarkup(state)
    } catch (error) {
      destroyCompanyAudio()
      state.loadState = "error"
      state.errorMessage = error instanceof Error ? error.message : "SHOWROOM_APP_CONFIG_UNAVAILABLE: unknown error."
      state.screen = "landing"
      resetPlaybackState()
      root.innerHTML = createAppMarkup(state)
    }
  }

  const ensureCompanyAudio = () => {
    const desiredSrc = getCompanyAudioSrc(state.config.company, state.language)

    if (state.companyAudio?.src === desiredSrc) {
      return state.companyAudio
    }

    destroyCompanyAudio()
    const companyAudio = createAudio(desiredSrc)

    if (!companyAudio || typeof companyAudio.play !== "function" || typeof companyAudio.pause !== "function") {
      throw new Error("Showroom app audio controller is required.")
    }

    if ("src" in companyAudio && !companyAudio.src) {
      companyAudio.src = desiredSrc
    }

    state.companyAudio = companyAudio
    return companyAudio
  }

  const playCompanyAudio = async () => {
    try {
      const companyAudio = ensureCompanyAudio()
      await companyAudio.play()
      state.playbackStatus = "playing"
      state.playbackErrorMessage = ""
      render()
    } catch (error) {
      state.playbackStatus = "failed"
      state.playbackErrorMessage = error instanceof Error ? error.message : "unknown error."
      render()
    }
  }

  const setReadyState = (config) => {
    destroyCompanyAudio()
    state.config = config
    state.loadState = "ready"
    state.errorMessage = ""
    state.screen = "landing"
    resetPlaybackState()
    render()
  }

  const setErrorState = (error) => {
    destroyCompanyAudio()
    state.loadState = "error"
    state.errorMessage = error instanceof Error ? error.message : "SHOWROOM_APP_CONFIG_UNAVAILABLE: unknown error."
    state.screen = "landing"
    resetPlaybackState()
    render()
  }

  const load = async () => {
    destroyCompanyAudio()
    state.loadState = "loading"
    state.errorMessage = ""
    state.screen = "landing"
    state.runtimeStatus = null
    resetPlaybackState()
    render()

    try {
      if (releaseRuntime) {
        await releaseRuntime.start({
          onActiveConfig: ({ config }) => {
            setReadyState(config)
          },
          onStatus: (status) => {
            state.runtimeStatus = status
            render()
          }
        })
        return
      }

      setReadyState(await loadWebsiteConfig())
    } catch (error) {
      setErrorState(error)
    }
  }

  const openCompanyDetail = () => {
    state.screen = "detail"
    render()
  }

  const returnToLanding = () => {
    destroyCompanyAudio()
    state.screen = "landing"
    resetPlaybackState()
    render()
  }

  const toggleCompanyAudio = async () => {
    if (state.playbackStatus === "playing") {
      destroyCompanyAudio()
      state.playbackStatus = "paused"
      state.playbackErrorMessage = ""
      render()
      return
    }

    await playCompanyAudio()
  }

  const switchLanguage = async (nextLanguage) => {
    if (!isSupportedLanguage(nextLanguage) || nextLanguage === state.language) {
      return
    }

    const resumeAudio = state.playbackStatus === "playing"
    const keepPaused = state.playbackStatus === "paused"

    destroyCompanyAudio()
    state.language = nextLanguage
    persistLanguage(storage, nextLanguage)

    if (resumeAudio && state.loadState === "ready" && state.config && state.screen === "detail") {
      state.playbackStatus = "playing"
      state.playbackErrorMessage = ""
      render()
      await playCompanyAudio()
      return
    }

    if (keepPaused) {
      state.playbackStatus = "paused"
      state.playbackErrorMessage = ""
    } else if (state.playbackStatus !== "failed") {
      resetPlaybackState()
    }

    render()
  }

  root.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null

    if (!target) {
      return
    }

    const languageButton = target.closest("[data-language-option]")
    if (languageButton instanceof HTMLElement) {
      void switchLanguage(languageButton.dataset.languageOption)
      return
    }

    if (target.closest("[data-retry-load]")) {
      void load()
      return
    }

    if (state.loadState !== "ready" || !state.config) {
      return
    }

    if (target.closest("[data-company-entry-card]")) {
      openCompanyDetail()
      return
    }

    if (target.closest("[data-company-back]")) {
      returnToLanding()
      return
    }

    if (target.closest("[data-company-mobile-back]")) {
      returnToLanding()
      return
    }

    if (target.closest("[data-company-play]")) {
      void toggleCompanyAudio()
      return
    }

    if (target.closest("[data-company-mobile-play]")) {
      void toggleCompanyAudio()
    }
  })

  void load()

  return {
    reload: load
  }
}
