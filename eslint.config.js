// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
  },
  {
    // react-hooks/immutability doesn't understand Reanimated's shared-value
    // `.value` mutation, which is the library's intended API.
    rules: {
      "react-hooks/immutability": "off",
    },
  },
]);
