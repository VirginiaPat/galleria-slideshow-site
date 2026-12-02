/**
 * App entry point.
 * Routes by page: renders the masonry gallery grid on pages that contain a
 * `#gallery-grid` element, and initializes the painting slideshow on pages
 * that contain a `#slideshow` element.
 * @module main
 */
import { renderGallery } from "./gallery.js";
import { initSlideshow } from "./slideshow.js";

/** @type {HTMLElement | null} */
const galleryGrid = document.getElementById("gallery-grid");
if (galleryGrid) renderGallery(galleryGrid);

/** @type {HTMLElement | null} */
const slideshowRoot = document.getElementById("slideshow");
if (slideshowRoot) initSlideshow();
