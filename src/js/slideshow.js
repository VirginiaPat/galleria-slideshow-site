/**
 * Slideshow page: renders one painting at a time from `data.json`, with prev/next
 * navigation, an in-place autoplay toggle (header CTA "start/stop slideshow") and a
 * lightbox ("view image"). Entry mode is read from the URL so refresh/share/back keep
 * working: `slideshow.html` starts autoplay at the first painting, while
 * `slideshow.html?painting=slug` opens that painting without autoplay. The header CTA
 * never navigates away — stopping the slideshow just pauses on the current painting
 * (the gallery is reachable only via the logo).
 * @module slideshow
 */
import { getPaintingBySlug, paintings } from "./data.js";
import { error, warn } from "./logger.js";

/** @typedef {import("./types.js").Painting} Painting */

/** Autoplay interval (ms) while the slideshow is playing. */
const AUTOPLAY_INTERVAL_MS = 5000;

/** Tailwind class that greys out a disabled prev/next button (uses `--filter-button-disabled`). */
const DISABLED_FILTER_CLASS = "filter-(--filter-button-disabled)";

/** Fade duration (ms) of a slide change; the content swap happens halfway through. */
const SWITCH_FADE_MS = 250;

/** Modifier class that fades the slide content out during a change (see `.slide-content` in styles.css). */
const SWITCHING_CLASS = "slide-content--switching";

/**
 * All DOM hooks the slideshow controls, collected once at init.
 * @typedef {object} SlideshowElements
 * @property {HTMLElement} root - `#slideshow` article (fades on slide change).
 * @property {HTMLElement} bar - Sticky bottom bar `#slideshow-bar` (fades on slide change).
 * @property {HTMLSourceElement} heroSource - Hero `<source>` (large viewports).
 * @property {HTMLImageElement} heroImg - Hero `<img>` (small viewport fallback).
 * @property {HTMLElement} slideTitle - `figcaption` heading.
 * @property {HTMLElement} slideArtist - `figcaption` artist line.
 * @property {HTMLElement} slideYear - Year value next to the sr-only label.
 * @property {HTMLElement} slideDescription - Story paragraph.
 * @property {HTMLAnchorElement} slideSource - "go to source" link.
 * @property {HTMLImageElement} artistImg - Artist portrait.
 * @property {HTMLElement} barTitle - Bottom bar title.
 * @property {HTMLElement} barArtist - Bottom bar artist.
 * @property {HTMLProgressElement} progress - Progress bar.
 * @property {HTMLButtonElement} prevButton - Previous painting button.
 * @property {HTMLButtonElement} nextButton - Next painting button.
 * @property {HTMLButtonElement} viewImgButton - Opens the lightbox.
 * @property {HTMLButtonElement} closeLightboxButton - Closes the lightbox.
 * @property {HTMLDialogElement} lightbox - Lightbox dialog.
 * @property {HTMLImageElement} lightboxImg - Full-size image inside the dialog.
 * @property {HTMLAnchorElement} headerCta - Header "start/stop slideshow" link.
 */

/**
 * Looks up an element by id and verifies its tag; logs and returns null when missing.
 * @template {keyof HTMLElementTagNameMap} T
 * @param {string} id - Element id.
 * @param {T} tag - Expected tag name, e.g. `"img"`.
 * @returns {HTMLElementTagNameMap[T] | null} The element, or null when missing/wrong tag.
 */
const byId = (id, tag) => {
  const el = document.getElementById(id);
  if (!el) {
    error(`[slideshow] missing required element #${id}`);
    return null;
  }
  if (el.tagName.toLowerCase() !== tag) {
    error(
      `[slideshow] #${id} should be <${tag}>, found <${el.tagName.toLowerCase()}>`,
    );
    return null;
  }
  return /** @type {HTMLElementTagNameMap[T]} */ (el);
};

/**
 * Collects every element the slideshow needs.
 * @returns {SlideshowElements | null} All elements, or null when any is missing.
 */
const collectElements = () => {
  const els = {
    root: byId("slideshow", "article"),
    bar: byId("slideshow-bar", "div"),
    heroSource: byId("hero-source", "source"),
    heroImg: byId("hero-img", "img"),
    slideTitle: byId("slide-title", "h1"),
    slideArtist: byId("slide-artist", "p"),
    slideYear: byId("slide-year", "span"),
    slideDescription: byId("slide-description", "p"),
    slideSource: byId("slide-source", "a"),
    artistImg: byId("artist-img", "img"),
    barTitle: byId("bar-title", "p"),
    barArtist: byId("bar-artist", "p"),
    progress: byId("progress", "progress"),
    prevButton: byId("previous-button", "button"),
    nextButton: byId("next-button", "button"),
    viewImgButton: byId("view-img-button", "button"),
    closeLightboxButton: byId("close-lightbox-button", "button"),
    lightbox: byId("lightbox", "dialog"),
    lightboxImg: byId("lightbox-img", "img"),
    headerCta: byId("header-cta", "a"),
  };
  const missing = Object.keys(els).filter(
    (key) => els[/** @type {keyof typeof els} */ (key)] === null,
  );
  if (missing.length > 0) {
    error(`[slideshow] init aborted, missing elements: ${missing.join(", ")}`);
    return null;
  }
  return /** @type {SlideshowElements} */ (els);
};

/**
 * Maps the `?painting=slug` param to an index into `paintings`.
 * No param → 0 (the slideshow starts at the first painting); unknown slug → 0 with a warning.
 * @param {string | null} slug - Raw `painting` query param value.
 * @returns {number} Zero-based index of the initial painting.
 */
const resolveInitialIndex = (slug) => {
  if (!slug) return 0;
  const painting = getPaintingBySlug(slug);
  if (!painting) {
    warn(
      `[slideshow] unknown painting slug "${slug}"; showing the first painting`,
    );
    return 0;
  }
  return paintings.indexOf(painting);
};

/**
 * Sets a `<meta>` tag's content, matched by attribute name/value (e.g. `property="og:title"`).
 * @param {"name" | "property"} attr - Meta attribute to match.
 * @param {string} value - Attribute value, e.g. `"description"`.
 * @param {string} content - New content.
 * @returns {void}
 */
const setMetaContent = (attr, value, content) => {
  const meta = document.head.querySelector(`meta[${attr}="${value}"]`);
  if (meta) meta.setAttribute("content", content);
};

/**
 * Initializes the slideshow page: resolves the entry mode from the URL, renders the
 * initial painting, then wires prev/next, the lightbox, the header CTA and autoplay.
 * @returns {void}
 */
export const initSlideshow = () => {
  const collected = collectElements();
  if (!collected) return;
  const els = collected;

  /** @type {{ index: number, playing: boolean, timer: number | null }} */
  const state = { index: 0, playing: false, timer: null };

  /**
   * Timer id of an in-flight slide transition, if any.
   * @type {number | null}
   */
  let switchTimer = null;

  /**
   * Updates document.title and the description/OG meta tags for a painting,
   * so refreshed or shared links describe the right artwork.
   * @param {Painting} painting - Painting to describe.
   * @returns {void}
   */
  const updateMeta = (painting) => {
    document.title = `Galleria | ${painting.name}`;
    setMetaContent("name", "description", painting.description);
    setMetaContent(
      "property",
      "og:title",
      `Galleria | ${painting.name} by ${painting.artist.name}`,
    );
    setMetaContent("property", "og:description", painting.description);
  };

  /**
   * Swaps the header CTA label for the current mode: playing → "Stop slideshow",
   * paused → "Start slideshow". The link itself never navigates (see its click
   * listener below); the href stays as a no-JS fallback.
   * @param {boolean} playing - Whether the slideshow is in autoplay mode.
   * @returns {void}
   */
  const updateHeaderCta = (playing) => {
    els.headerCta.textContent = playing ? "Stop slideshow" : "Start slideshow";
  };

  /**
   * Renders one painting into the static slide skeleton: hero image, caption, year,
   * story, source link, artist portrait, bottom bar, progress, lightbox and meta.
   * @param {Painting} painting - Painting to render.
   * @param {boolean} updateUrl - Whether to reflect the slug in the address bar via replaceState.
   * @returns {void}
   */
  const renderSlide = (painting, updateUrl) => {
    els.heroSource.setAttribute("srcset", painting.images.hero.large);
    els.heroImg.src = painting.images.hero.small;
    els.heroImg.alt = painting.name;
    els.slideTitle.textContent = painting.name;
    els.slideArtist.textContent = painting.artist.name;
    els.slideYear.textContent = String(painting.year);
    els.slideDescription.textContent = painting.description;
    els.slideSource.href = painting.source;
    els.artistImg.src = painting.artist.image;
    els.barTitle.textContent = painting.name;
    els.barArtist.textContent = painting.artist.name;
    els.progress.max = paintings.length;
    els.progress.value = state.index + 1;
    els.prevButton.disabled = state.index === 0;
    els.prevButton.classList.toggle(DISABLED_FILTER_CLASS, state.index === 0);
    els.nextButton.disabled = state.index === paintings.length - 1;
    els.nextButton.classList.toggle(
      DISABLED_FILTER_CLASS,
      state.index === paintings.length - 1,
    );
    els.lightboxImg.src = painting.images.gallery;
    els.lightboxImg.alt = `${painting.name} by ${painting.artist.name}`;
    els.lightbox.setAttribute("aria-label", `${painting.name} — full image`);
    updateMeta(painting);
    if (updateUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set("painting", painting.slug);
      window.history.replaceState(null, "", url);
    }
  };

  /**
   * Stops the autoplay timer if it is running.
   * @returns {void}
   */
  const stopAutoplay = () => {
    if (state.timer !== null) {
      window.clearInterval(state.timer);
      state.timer = null;
    }
  };

  /**
   * (Re)starts the autoplay timer, wrapping around at the last painting.
   * Skipped when the user prefers reduced motion. Calling it again resets the
   * interval, so a manually shown slide still gets a full interval.
   * @returns {void}
   */
  const startAutoplay = () => {
    if (prefersReducedMotion()) return;
    stopAutoplay();
    state.timer = window.setInterval(() => {
      goTo((state.index + 1) % paintings.length);
    }, AUTOPLAY_INTERVAL_MS);
  };

  /**
   * Whether the user prefers reduced motion (gates autoplay and the slide fade).
   * @returns {boolean} True when `prefers-reduced-motion: reduce` matches.
   */
  const prefersReducedMotion = () => {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  };

  /**
   * Adds/removes the fade-out modifier on the slide content and bottom bar.
   * @param {boolean} switching - True to fade the content out, false to fade back in.
   * @returns {void}
   */
  const setSwitching = (switching) => {
    els.root.classList.toggle(SWITCHING_CLASS, switching);
    els.bar.classList.toggle(SWITCHING_CLASS, switching);
  };

  /**
   * Navigates to a painting by index (clamped to bounds) with a short fade:
   * the content fades out, the slide is swapped, then it fades back in.
   * Autoplay keeps running — the timer is simply restarted.
   * @param {number} index - Target index.
   * @returns {void}
   */
  const goTo = (index) => {
    const next = Math.min(Math.max(index, 0), paintings.length - 1);
    state.index = next;
    if (state.playing) startAutoplay();

    const painting = paintings[next];
    // Preload the next hero images so the swap doesn't flash an unloaded image.
    const preloadSmall = document.createElement("img");
    preloadSmall.src = painting.images.hero.small;
    const preloadLarge = document.createElement("img");
    preloadLarge.src = painting.images.hero.large;

    // Reduced motion, or a transition already mid-flight: swap instantly.
    if (prefersReducedMotion() || switchTimer !== null) {
      if (switchTimer !== null) {
        window.clearTimeout(switchTimer);
        switchTimer = null;
        setSwitching(false);
      }
      renderSlide(painting, true);
      return;
    }

    setSwitching(true);
    switchTimer = window.setTimeout(() => {
      switchTimer = null;
      renderSlide(paintings[state.index], true);
      // Remove the modifier on the next frame so the fade back in actually animates.
      window.requestAnimationFrame(() => setSwitching(false));
    }, SWITCH_FADE_MS);
  };

  // Entry mode comes from the URL: no ?painting= param means "Start slideshow" was clicked.
  const requestedSlug = new URLSearchParams(window.location.search).get(
    "painting",
  );
  state.playing = requestedSlug === null;
  state.index = resolveInitialIndex(requestedSlug);

  updateHeaderCta(state.playing);
  renderSlide(paintings[state.index], false);

  els.prevButton.addEventListener("click", () => goTo(state.index - 1));
  els.nextButton.addEventListener("click", () => goTo(state.index + 1));

  // The header CTA toggles autoplay in place — stopping never leaves the current painting.
  els.headerCta.addEventListener("click", (event) => {
    event.preventDefault();
    state.playing = !state.playing;
    updateHeaderCta(state.playing);
    if (state.playing) startAutoplay();
    else stopAutoplay();
  });

  els.viewImgButton.addEventListener("click", () => {
    stopAutoplay();
    if (!els.lightbox.open) els.lightbox.showModal();
  });
  els.closeLightboxButton.addEventListener("click", () => els.lightbox.close());
  // Click on the backdrop (the dialog element itself, not its content) closes the lightbox.
  els.lightbox.addEventListener("click", (event) => {
    if (event.target === els.lightbox) els.lightbox.close();
  });
  els.lightbox.addEventListener("close", () => {
    if (state.playing) startAutoplay();
  });

  // Pause autoplay while the tab is hidden.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAutoplay();
    else if (state.playing) startAutoplay();
  });

  if (state.playing) startAutoplay();
};
