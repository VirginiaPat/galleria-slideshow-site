import js from "@eslint/js";
import jsdoc from "eslint-plugin-jsdoc";

export default [
  js.configs.recommended,

  jsdoc.configs["flat/recommended"],

  {
    files: ["src/**/*.js"],
    languageOptions: {
      globals: {
        document: "readonly",
        window: "readonly",
        console: "readonly",
        getComputedStyle: "readonly",
        process: "readonly",
        URL: "readonly",
        URLSearchParams: "readonly",
      },
    },
    settings: {
      jsdoc: { mode: "typescript" },
    },
    rules: {
      "jsdoc/no-undefined-types": [
        "warn",
        {
          definedTypes: [
            "HTMLElement",
            "HTMLElementTagNameMap",
            "HTMLLIElement",
            "HTMLImageElement",
            "HTMLSourceElement",
            "HTMLAnchorElement",
            "HTMLProgressElement",
            "HTMLButtonElement",
            "HTMLDialogElement",
            "Painting",
            "LayoutEntry",
          ],
        },
      ],
    },
  },
];
