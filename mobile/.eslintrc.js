module.exports = {
  extends: [
    'expo',
    '@react-native-community',
    'prettier'
  ],
  plugins: [
    'react',
    'react-native',
    'react-hooks'
  ],
  env: {
    'react-native/react-native': true
  },
  rules: {
    'react-native/no-unused-styles': 'error',
    'react-native/split-platform-components': 'error',
    'react-native/no-inline-styles': 'warn',
    'react-native/no-color-literals': 'warn',
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn',
    'no-console': 'warn'
  },
  settings: {
    'react-native/style-sheet-object-names': ['StyleSheet', 'styles']
  }
};