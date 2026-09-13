const js = require("@eslint/js");
const globals = require("globals");
const prettier = require("eslint-config-prettier");

module.exports = [
  { ignores: ["_site/**", "node_modules/**"] },
  js.configs.recommended,
  {
    files: ["scripts/**/*.js", ".eleventy.js", "eslint.config.js", "src/_data/**/*.js"],
    languageOptions: {
      sourceType: "commonjs",
      globals: { ...globals.node },
    },
  },
  {
    files: ["src/assets/js/**/*.js"],
    languageOptions: {
      sourceType: "script",
      globals: {
        ...globals.browser,
        domtoimage: "readonly", // third-party lib loaded via <script>
      },
    },
  },
  prettier,
];