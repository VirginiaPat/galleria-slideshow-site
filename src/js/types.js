/**
 * Shared JSDoc type definitions for the Galleria slideshow site.
 * This file contains no runtime code — only typedefs, re-exported via `export {}`
 * so other modules can reference them with `import("./types.js").TypeName`.
 * @module types
 */

/**
 * Artist of a painting.
 * @typedef {object} Artist
 * @property {string} image - Portrait image path, relative to the site root.
 * @property {string} name - Artist name.
 */

/**
 * Hero image variants for the slideshow page, per viewport size.
 * @typedef {object} HeroImages
 * @property {string} small - Hero image for small viewports.
 * @property {string} large - Hero image for large viewports.
 */

/**
 * All image paths of a painting, relative to the site root.
 * @typedef {object} PaintingImages
 * @property {string} thumbnail - Card thumbnail used in the gallery grid.
 * @property {HeroImages} hero - Slideshow hero image per viewport size.
 * @property {string} gallery - Full-size image for the lightbox ("view image").
 */

/**
 * A single painting entry from `data.json`.
 * @typedef {object} Painting
 * @property {string} slug - URL-friendly identifier, e.g. "starry-night".
 * @property {string} name - Painting title.
 * @property {number} year - Year the painting was created.
 * @property {string} description - Story shown on the slideshow page.
 * @property {string} source - External reference URL (Wikipedia).
 * @property {Artist} artist - Artist name and portrait.
 * @property {PaintingImages} images - All image paths for the painting.
 */

/**
 * Placement and sizing overrides for a single gallery card.
 * @typedef {object} LayoutEntry
 * @property {number} height - Thumbnail height (px); drives the card's row span and image box.
 * @property {number} [heightLg] - Height override (px) for the `lg`-only range (`lg:max-xl`).
 *   Defaults to `height` when omitted.
 * @property {string} columns - Tailwind `col-start-*` classes that place the card in a specific
 *   grid column at each breakpoint (e.g. `"md:col-start-2 xl:col-start-4"`).
 * @property {string} [imageClass] - Extra class for the `<img>` (e.g. `"object-top"`) to control
 *   `object-position` when the crop would cut off the subject.
 */

export {};
