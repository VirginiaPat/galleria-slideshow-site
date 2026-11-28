/** @typedef {import("./types.js").LayoutEntry} LayoutEntry */

/**
 * Per-painting layout overrides, keyed by painting slug.
 * Consumed by `gallery.js` to place each card in the masonry grid at every breakpoint.
 * @type {Record<string, LayoutEntry>}
 */
export const layout = {
  "starry-night": { height: 250, columns: "md:col-start-1" },
  "girl-with-pearl-earring": { height: 400, columns: "md:col-start-2" },
  guernica: { height: 285, columns: "md:col-start-1 lg:col-start-3" },
  "penitent-magdalene": {
    height: 250,
    columns: "md:col-start-2 lg:col-start-1 xl:col-start-4",
    imageClass: "object-top",
  },
  "the-storm-on-the-sea-of-galilee": { height: 340, columns: "md:col-start-1" },
  "the-great-wave-off-kanagawa": { height: 280, columns: "md:col-start-2" },
  "van-gogh-self-portrait": {
    height: 500,
    columns: "md:col-start-1 lg:col-start-3",
  },
  "the-sleeping-gypsy": {
    height: 250,
    columns: "md:col-start-2 xl:col-start-4",
  },
  "lady-with-an-ermine": {
    height: 420,
    columns: "md:col-start-1",
    imageClass: "object-top",
  },
  "the-night-cafe": {
    height: 260,
    columns: "md:col-start-2 lg:col-start-3 xl:col-start-2",
  },
  "the-basket-of-apples": {
    height: 430,
    columns: "md:col-start-2 xl:col-start-4",
  },
  "the-boy-in-the-red-vest": {
    height: 260,
    columns: "md:col-start-1 lg:col-start-3 xl:col-start-1",
    imageClass: "object-top",
  },
  "arnolfini-portrait": {
    height: 330,
    columns: "md:col-start-2 lg:col-start-1 xl:col-start-2",
    imageClass: "object-top",
  },
  "mona-lisa": {
    height: 525,
    heightLg: 285,
    columns: "md:col-start-1 lg:col-start-3 xl:col-start-3",
    imageClass: "object-top",
  },
  "the-swing": {
    height: 340,
    heightLg: 230,
    columns: "md:col-start-2 xl:col-start-4",
  },
};
