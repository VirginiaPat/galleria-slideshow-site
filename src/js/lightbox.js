/**
 * Lightbox dialog wiring: opens via a button (showModal), closes via the close
 * button, Escape (native) or a click on the backdrop. Callers get onOpen/onClose
 * hooks (used to pause/resume the slideshow autoplay).
 * @module lightbox
 */

/**
 * @typedef {object} LightboxOptions
 * @property {HTMLDialogElement} dialog - The `<dialog>` element.
 * @property {HTMLButtonElement} openButton - Button that opens the lightbox.
 * @property {HTMLButtonElement} closeButton - Button inside the dialog that closes it.
 * @property {() => void} [onOpen] - Called after the dialog opens.
 * @property {() => void} [onClose] - Called after the dialog closes (any way).
 */

/**
 * Wires the lightbox dialog controls.
 * @param {LightboxOptions} options - Dialog and buttons plus lifecycle hooks.
 * @returns {void}
 */
export const initLightbox = ({
  dialog,
  openButton,
  closeButton,
  onOpen,
  onClose,
}) => {
  openButton.addEventListener("click", () => {
    if (!dialog.open) {
      dialog.showModal();
      onOpen?.();
    }
  });
  closeButton.addEventListener("click", () => dialog.close());
  // Click on the backdrop (the dialog element itself, not its content) closes it.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => onClose?.());
};
