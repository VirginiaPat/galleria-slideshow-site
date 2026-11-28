/**
 * Central logging. In development, messages go to the console. In production
 * builds Parcel replaces `process.env.NODE_ENV` with "production", so the
 * console branch becomes dead code and is removed by the minifier (no-op) —
 * the place to wire Sentry.captureException later.
 * @module logger
 */

/** Parcel injects NODE_ENV at build time ("development" for serve, "production" for build). */
const isDev = process.env.NODE_ENV !== "production";

/**
 * Logs a warning to the console in development; no-op in production.
 * @param {...unknown} args - Same arguments as `console.warn`.
 * @returns {void}
 */
export const warn = (...args) => {
  if (isDev) console.warn(...args);
};

/**
 * Logs an error to the console in development; no-op in production
 * (wire to Sentry here later).
 * @param {...unknown} args - Same arguments as `console.error`.
 * @returns {void}
 */
export const error = (...args) => {
  if (isDev) console.error(...args);
};
