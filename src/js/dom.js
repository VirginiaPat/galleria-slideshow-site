/**
 * Small DOM helpers shared across modules.
 * @module dom
 */
import { error } from "./logger.js";

/**
 * Creates a DOM element with an optional class name and text content.
 * @template {keyof HTMLElementTagNameMap} T
 * @param {T} tag - Tag name of the element to create.
 * @param {string} [className] - Class name(s) to assign.
 * @param {string} [text] - Text content to assign.
 * @returns {HTMLElementTagNameMap[T]} The created element.
 */
export const createElement = (tag, className, text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
};

/**
 * Reads a numeric CSS custom property from `:root`. The values are defined once
 * in the `@theme` block of styles.css, so CSS and JS share a single source of truth.
 * @param {string} name - Custom property name, e.g. `"--row-unit"`.
 * @param {number} fallback - px value to use if the property is missing or unparseable.
 * @returns {number} The parsed value in px.
 */
export const readCssPxVar = (name, fallback) => {
  const parsed = parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(name),
  );
  return Number.isNaN(parsed) ? fallback : parsed;
};

/**
 * Looks up an element by id and verifies its tag; logs and returns null when missing.
 * @template {keyof HTMLElementTagNameMap} T
 * @param {string} id - Element id.
 * @param {T} tag - Expected tag name, e.g. `"img"`.
 * @returns {HTMLElementTagNameMap[T] | null} The element, or null when missing/wrong tag.
 */
export const byId = (id, tag) => {
  const el = document.getElementById(id);
  if (!el) {
    error(`[dom] missing required element #${id}`);
    return null;
  }
  if (el.tagName.toLowerCase() !== tag) {
    error(
      `[dom] #${id} should be <${tag}>, found <${el.tagName.toLowerCase()}>`,
    );
    return null;
  }
  return /** @type {HTMLElementTagNameMap[T]} */ (el);
};

/**
 * Whether the user prefers reduced motion.
 * @returns {boolean} True when `prefers-reduced-motion: reduce` matches.
 */
export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
