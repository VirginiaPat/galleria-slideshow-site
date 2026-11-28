import js from "@eslint/js";
import jsdoc from "eslint-plugin-jsdoc";

export default [
  // Βασικοί κανόνες ESLint (no-undef, no-unused-vars, eqeqeq, ...)
  js.configs.recommended,

  // Κανόνες του jsdoc plugin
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
      },
    },
    settings: {
      jsdoc: { mode: "typescript" },
    },
    rules: {
      // Τα DOM types (HTMLElement, ...) ορίζονται στο lib.dom του TypeScript
      // και ελέγχονται από `tsc --checkJs` — εδώ απλώς τα επιτρέπουμε.
      "jsdoc/no-undefined-types": [
        "warn",
        {
          definedTypes: [
            "HTMLElement",
            "HTMLElementTagNameMap",
            "HTMLLIElement",
            "HTMLImageElement",
            "Painting",
            "LayoutEntry",
          ],
        },
      ],
    },
  },
];
