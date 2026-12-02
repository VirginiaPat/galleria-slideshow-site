# Frontend Mentor - Galleria slideshow site solution

This is a solution to the [Galleria slideshow site challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/galleria-slideshow-site-tEA4pwsa6). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [What I learned](#what-i-learned)
  - [Continued development](#continued-development)
- [Author](#author)

## Overview

### The challenge

Users should be able to:

- View the optimal layout for the app depending on their device's screen size
- See hover states for all interactive elements on the page
- Navigate the slideshow and view each painting in a lightbox

### Screenshot

![Screenshot](./Screenshot-desktop.png)

### Links

- Solution URL: [Github](https://github.com/VirginiaPat/galleria-slideshow-site.git)
- Live Site URL: [Netlify](https://art-gallery-slideshow-virgi.netlify.app/)

## My process

### Built with

- Semantic HTML5 markup (`<figure>`/`<figcaption>`, `<dialog>`, `<progress>`, `<picture>`)
- [Tailwind CSS v4](https://tailwindcss.com/) via PostCSS, with custom `@theme` tokens and `@utility` presets
- CSS custom properties, Flexbox and CSS Grid (masonry gallery via row spans)
- Vanilla ES modules, typed with JSDoc and checked by `tsc --checkJs`
- [Parcel](https://parceljs.org/) bundler with `posthtml-include` for shared partials (head/header/footer)
- ESLint + Prettier, mobile-first workflow

### What I learned

- **One slideshow page instead of 15**: a single `slideshow.html` reads `?painting=slug` from the URL to decide which painting to show and whether autoplay is on (`slideshow.html` = playing from the first painting, `?painting=slug` = single view). `history.replaceState` keeps the URL shareable per slide, and a `popstate` listener re-syncs on back/forward.
- **Styling `<progress>` cross-browser** needs `appearance: none` plus the vendor pseudo-elements:

  ```css
  .progress-bar {
    appearance: none;
    background: var(--color-grey-150); /* track */
  }
  .progress-bar::-webkit-progress-value {
    background: black;
  }
  .progress-bar::-moz-progress-bar {
    background: black;
  }
  ```

- **Flex centering clips overflow**: the lightbox used `justify-center items-center` on a scrollable dialog, which cut off the top (close button) for tall paintings. Fixed with `margin: auto` on the child, a `sticky` close button and `max-h-[80dvh]` on the image.
- **Art direction & loading**: `<picture>` + `<source media>` for hero sizes, `fetchpriority="high"` on the LCP image, `loading="lazy"` below the fold, and preloading the next slide's hero before swapping.

### Continued development

- Unit tests (e.g. Vitest + happy-dom) for URL mode resolution, index clamping and disabled-button logic
- View Transitions API for the slide change instead of the manual class/rAF fade
- `pushState` per slide so every painting is a real history entry
- Responsive `srcset` (2x/3x) for gallery thumbnails, per-painting `og:image`
- A Lighthouse pass (performance/accessibility) and keyboard/screen-reader testing of slide changes (`aria-live`)

## Author

- Frontend Mentor - [@VirginiaPat](https://www.frontendmentor.io/profile/VirginiaPat)
- GitHub - [VirginiaPat ](https://github.com/VirginiaPat)
- Netlify - [VirginiaPat](https://app.netlify.com/teams/virginia-patrika/sites)
