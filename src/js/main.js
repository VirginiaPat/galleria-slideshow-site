/**
 * App entry point.
 * Renders the masonry gallery grid on pages that contain a `#gallery-grid` element.
 * @module main
 */
import { renderGallery } from "./gallery.js";

/** @type {HTMLElement | null} */
const galleryGrid = document.getElementById("gallery-grid");
if (galleryGrid) renderGallery(galleryGrid);
