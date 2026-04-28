module.exports = {
  root: true,
  env: {
    es2021: true,
    node: true,
  },
  extends: ['eslint:recommended'],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true,
    },
  },
  globals: {
    fetch: 'readonly',
    Intl: 'readonly',
    requestAnimationFrame: 'readonly',
  },
  rules: {
    'no-unused-vars': 'off',
  },
};
