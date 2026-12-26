jest.mock('@expo/vector-icons/Ionicons', () => {
  const React = require('react');
  return function MockIonicons(props) {
    return React.createElement('Ionicons', props);
  };
});

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaProvider: ({ children }) => React.createElement(React.Fragment, null, children),
    SafeAreaView: ({ children, ...props }) => React.createElement(View, props, children),
    initialWindowMetrics: null,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 })
  };
});

// Shared UI reads the device theme choice, so every suite needs storage; a suite may still mock it itself.
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

// Reanimated needs native worklets to load; the app only reads the reduced-motion choice from it.
jest.mock('react-native-reanimated', () => ({ __esModule: true, useReducedMotion: () => false }));
