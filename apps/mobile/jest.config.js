const path = require("path");
const expoPreset = require("jest-expo/jest-preset");

// Resolve from this app, so the paths stay right when npm hoists a package to the repository root.
const packageDir = (name) => path.dirname(require.resolve(`${name}/package.json`));

module.exports = {
  ...expoPreset,
  // Jest has no native worklets, so this package must load its web files.
  resolver: require.resolve("react-native-worklets/jest/resolver.js"),
  transform: {
    // App.tsx calls Metro's require.context; the first matching pattern wins, so this entry stays above the preset.
    "[/\\\\]App\\.tsx$": ["<rootDir>/jest.app-transform.js", expoPreset.transform["\\.[jt]sx?$"][1]],
    ...expoPreset.transform,
    "^.+\\.mjs$": ["babel-jest", { presets: ["babel-preset-expo"] }]
  },
  moduleNameMapper: {
    ...(expoPreset.moduleNameMapper ?? {}),
    "^@expo/vector-icons$": "<rootDir>/src/__mocks__/ExpoIcon.js",
    "^@expo/vector-icons/(.*)$": "<rootDir>/src/__mocks__/ExpoIcon.js",
    "^react$": packageDir("react"),
    "^react/(.*)$": `${packageDir("react")}/$1`,
    "^react-test-renderer$": packageDir("react-test-renderer"),
    "^react-test-renderer/(.*)$": `${packageDir("react-test-renderer")}/$1`,
    "^react-native/Libraries/EventEmitter/NativeEventEmitter$": "<rootDir>/src/__mocks__/NativeEventEmitter.js",
    "^react-native$": packageDir("react-native"),
    "^react-native/(.*)$": `${packageDir("react-native")}/$1`
  },
  setupFiles: ["<rootDir>/jest.bridge-setup.js", ...(expoPreset.setupFiles ?? [])],
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"]
};
