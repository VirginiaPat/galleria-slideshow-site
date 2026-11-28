import paintings from "../data.json";
import { layout } from "./gallery-layout.js";

/** @typedef {import("./types.js").Painting} Painting */

/** Width (px) of the gallery thumbnails, matches the design. */
const THUMBNAIL_WIDTH = 327;

/**
 * `sizes` for the card thumbnails, mirroring the grid layout in styles.css
 * (1 col mobile with mx-8, 2 cols md with mx-13.5, 3 cols lg, 4 cols xl with
 * mx-12, fixed w-77.5 at 2xl; gap-x-10). Used with `srcset` — when 2x/3x
 * files are added later, the browser picks the right resolution automatically.
 */
const THUMBNAIL_SIZES = [
  "(max-width: 767px) calc(100vw - 4rem)", // 1 column, mx-8
  "(max-width: 1023px) calc((100vw - 9.25rem) / 2)", // md: 2 cols, mx-13.5, one 2.5rem gap
  "(max-width: 1279px) calc((100vw - 11.75rem) / 3)", // lg: 3 cols, two gaps
  "(max-width: 1439px) calc((100vw - 13.5rem) / 4)", // xl: 4 cols, mx-12, three gaps
  "310px", // 2xl: fixed item width w-77.5
].join(", ");

/** Number of leading gallery cards whose images load eagerly with high priority. */
const EAGER_IMAGES = 4;

/**
 * Reads a numeric CSS custom property from `:root`. The values are defined once
 * in the `@theme` block of styles.css, so CSS and JS share a single source of truth.
 * @param {string} name - Custom property name, e.g. `"--row-unit"`.
 * @param {number} fallback - px value to use if the property is missing or unparseable.
 * @returns {number} The parsed value in px.
 */
const readCssPxVar = (name, fallback) => {
  const parsed = parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(name),
  );
  return Number.isNaN(parsed) ? fallback : parsed;
};

/** Height (px) of one implicit grid row; cards span multiple rows for the masonry effect. Read from `--row-unit` in styles.css. */
const ROW_UNIT = readCssPxVar("--row-unit", 5);

/** Vertical gap (px) between gallery items, included in the row-span calculation. Read from `--item-gap` in styles.css. */
const ITEM_GAP = readCssPxVar("--item-gap", 40);

/** Fallback thumbnail height (px) when a painting has no entry in `layout`. */
const DEFAULT_IMAGE_HEIGHT = 250;

/** Message shown when the gallery cannot be rendered at all. */
const EMPTY_STATE_MESSAGE =
  "The gallery could not be loaded. Please try again later.";

/**
 * Converts a thumbnail height into the number of grid rows a card must span,
 * so cards of different heights tile seamlessly in the masonry grid.
 * @param {number} imageHeight - Thumbnail height in px.
 * @returns {number} Number of grid rows to span.
 */
const toRowSpan = (imageHeight) =>
  Math.ceil((imageHeight + ITEM_GAP) / ROW_UNIT);

/**
 * Creates a DOM element with an optional class name and text content.
 * @template {keyof HTMLElementTagNameMap} T
 * @param {T} tag - Tag name of the element to create.
 * @param {string} [className] - Class name(s) to assign.
 * @param {string} [text] - Text content to assign.
 * @returns {HTMLElementTagNameMap[T]} The created element.
 */
const createElement = (tag, className, text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
};

/**
 * Builds one gallery card (`<li>`) for a painting: thumbnail image, hover veil
 * and a caption with title/artist, wrapped in a link to the slideshow page.
 *
 * Resilience: a painting without a thumbnail is skipped (with a warning)
 * instead of crashing, a missing `layout` entry falls back to defaults, and a
 * broken image keeps its box (grey placeholder + caption) instead of showing
 * the browser's broken-image icon.
 * @param {Painting} painting - Painting data from `data.json`.
 * @param {number} index - Zero-based position in the grid; decides eager vs lazy loading.
 * @returns {HTMLLIElement | null} The card list item, or `null` if the painting data is unusable.
 */
const createCard = (painting, index) => {
  if (!painting?.images?.thumbnail) {
    console.warn(
      `[gallery] skipping card #${index}: missing painting data or thumbnail`,
      painting,
    );
    return null;
  }

  const { slug, name, artist, images } = painting;
  const {
    columns = "",
    height = DEFAULT_IMAGE_HEIGHT,
    heightLg = height,
    imageClass = "",
  } = layout[slug] ?? {};

  const listItem = createElement("li", `${columns} gallery__item`);
  listItem.style.setProperty("--row-span", `${toRowSpan(height)}`);
  listItem.style.setProperty("--row-span-lg", `${toRowSpan(heightLg)}`);

  const link = createElement("a", "group painting-card");
  link.href = `slideshow.html?painting=${slug}`;

  const img = createElement("img", `${imageClass} painting-card__image`);
  img.alt = "";
  img.width = THUMBNAIL_WIDTH;
  img.height = height;
  if (index >= EAGER_IMAGES) img.loading = "lazy";
  else img.fetchPriority = "high";
  // Decode off the main thread so image decoding never blocks scrolling.
  img.decoding = "async";
  // Activates as soon as a `srcset` is present; harmless without one.
  img.sizes = THUMBNAIL_SIZES;

  // Attach listeners BEFORE setting `src`: the error/load events can fire
  // synchronously from cache before a later listener would be registered.
  img.addEventListener("error", () => {
    img.classList.add("painting-card__image--error");
    console.error(
      `[gallery] failed to load thumbnail for "${slug}": ${images.thumbnail}`,
    );
  });
  img.addEventListener("load", () => {
    img.classList.add("painting-card__image--loaded");
  });

  img.src = images.thumbnail;
  // Cached images may already be complete by the time `src` is assigned.
  if (img.complete && img.naturalWidth > 0) {
    img.classList.add("painting-card__image--loaded");
  }

  img.style.setProperty("--image-height", `${height}px`);
  img.style.setProperty("--image-height-lg", `${heightLg}px`);

  const veil = createElement("span", "painting-card__veil");
  veil.setAttribute("aria-hidden", "true");

  const caption = createElement("div", "painting-card__caption");
  caption.append(
    createElement("h2", "painting-card__title", name),
    createElement("p", "painting-card__artist", artist.name),
  );

  link.append(img, veil, caption);
  listItem.append(link);
  return listItem;
};

/**
 * Replaces the content of the gallery grid with one card per painting from `data.json`.
 * Cards with unusable data are skipped; if nothing renders, an empty-state
 * message is shown instead of a blank grid.
 * @param {HTMLElement} container - The `#gallery-grid` element.
 * @returns {void}
 */
export const renderGallery = (container) => {
  try {
    const cards = paintings
      .map((painting, index) => createCard(painting, index))
      .filter((card) => card !== null);

    if (cards.length === 0) {
      console.error("[gallery] no renderable paintings in data.json");
      container.textContent = EMPTY_STATE_MESSAGE;
      return;
    }

    container.replaceChildren(...cards);
  } catch (error) {
    console.error("[gallery] failed to render the gallery:", error);
    container.textContent = EMPTY_STATE_MESSAGE;
  }
};
