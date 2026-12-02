/**
 * Autoplay timer controller for the slideshow. Owns the interval, the
 * visibilitychange pause and the reduced-motion gate; callers only decide
 * whether autoplay should be enabled (e.g. the header start/stop toggle).
 * @module autoplay
 */
import { prefersReducedMotion } from "./dom.js";

/**
 * Handle returned by {@link createAutoplay}.
 * @typedef {object} AutoplayController
 * @property {(value: boolean) => void} setEnabled - Enable/disable autoplay; takes effect immediately.
 * @property {() => void} reset - Restart the interval so the current slide gets a full interval.
 * @property {() => boolean} isRunning - Whether the interval is currently firing.
 */

/**
 * Creates an autoplay controller.
 * @param {() => void} onTick - Called on every interval, e.g. advance to the next slide.
 * @param {number} intervalMs - Interval in milliseconds.
 * @returns {AutoplayController} Controller handle.
 */
export const createAutoplay = (onTick, intervalMs) => {
  /** @type {number | null} */
  let timer = null;
  let enabled = false;

  /** Stops the interval if it is running. */
  const stopTimer = () => {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  };

  /** Starts the interval (skipped under reduced motion or a hidden tab); restarts if already running. */
  const startTimer = () => {
    if (prefersReducedMotion() || document.hidden) return;
    stopTimer();
    timer = window.setInterval(onTick, intervalMs);
  };

  /** Syncs the timer with `enabled` and the tab visibility. */
  const sync = () => {
    if (enabled) startTimer();
    else stopTimer();
  };

  // Pause while the tab is hidden, resume when visible (if still enabled).
  document.addEventListener("visibilitychange", sync);

  return {
    setEnabled(value) {
      enabled = value;
      sync();
    },
    reset() {
      if (enabled) startTimer();
    },
    isRunning: () => timer !== null,
  };
};
