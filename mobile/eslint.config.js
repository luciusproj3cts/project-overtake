// ESLint flat config: Expo's recommended rules, with Prettier handling formatting.
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = defineConfig([
  expoConfig,
  eslintPluginPrettierRecommended,
  {
    ignores: ['dist/*', '.expo/*', 'expo-env.d.ts', 'android/*', 'ios/*'],
  },
  {
    // Database tests run in Node, where reading env vars by name is fine. The rule exists for app
    // code, where Expo only inlines EXPO_PUBLIC_* values written as process.env.NAME.
    files: ['tests/db/**/*.ts'],
    rules: {
      'expo/no-dynamic-env-var': 'off',
    },
  },
]);
