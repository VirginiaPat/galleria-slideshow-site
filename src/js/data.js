/**
 * Data layer: loads `data.json`, filters out invalid entries at runtime and
 * exposes lookup helpers. Full schema validation (e.g. Zod) can be added at
 * build time later — this guard is the runtime safety net.
 * @module data
 */
import rawPaintings from "../data.json";
import { warn } from "./logger.js";

/** @typedef {import("./types.js").Painting} Painting */

/**
 * Lightweight runtime type guard for a painting entry.
 * @param {unknown} value - Value to check.
 * @returns {value is Painting} True if the value has all required painting fields.
 */
const isPainting = (value) => {
  if (typeof value !== "object" || value === null) return false;
  const painting = /** @type {Partial<Painting>} */ (value);
  return (
    typeof painting.slug === "string" &&
    typeof painting.name === "string" &&
    typeof painting.artist?.name === "string" &&
    typeof painting.images?.thumbnail === "string"
  );
};

/**
 * All paintings from `data.json` that pass the runtime guard.
 * Invalid entries are skipped with a warning instead of crashing the render.
 * @type {Painting[]}
 */
export const paintings = rawPaintings.filter((value, index) => {
  if (isPainting(value)) return true;
  warn(`[data] skipping invalid painting entry #${index}`, value);
  return false;
});

/**
 * Finds a painting by its slug (used by the slideshow page via `?painting=slug`).
 * @param {string} slug - Painting slug, e.g. "starry-night".
 * @returns {Painting | undefined} The painting, or `undefined` if not found.
 */
export const getPaintingBySlug = (slug) =>
  paintings.find((painting) => painting.slug === slug);
