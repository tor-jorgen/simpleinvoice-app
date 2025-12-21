import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import pluginReact from 'eslint-plugin-react';
import pluginReactHooks from 'eslint-plugin-react-hooks';
import pluginReactRefresh from 'eslint-plugin-react-refresh';

export default tseslint.config(
  // 1. Base JS Recommended
  pluginJs.configs.recommended,
  // 2. TS Recommended (includes the parser and TS-specific rules)
  ...tseslint.configs.recommended,
  {
    // Apply this config to both JS and TS files
    files: ['**/*.{js,jsx,mjs,cjs,ts,tsx}'],
    languageOptions: {
      // Use the TypeScript parser provided by tseslint
      parser: tseslint.parser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
      globals: {
        ...globals.browser,
        ...globals.es2020,
      },
    },
    plugins: {
      react: pluginReact,
      'react-hooks': pluginReactHooks,
      'react-refresh': pluginReactRefresh,
    },
    rules: {
      ...pluginReact.configs.recommended.rules,
      ...pluginReactHooks.configs.recommended.rules,

      // Modern React doesn't need 'React' in scope
      'react/react-in-jsx-scope': 'off',

      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],

      // IMPORTANT: Turn off the base 'no-unused-vars' rule
      // and use the @typescript-eslint version to avoid false positives in TS files
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
  },
  {
    files: ['**/*.config.{js,mjs,cjs,ts}', '**/jest.config.cjs'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
    rules: {
      // Often config files use CommonJS 'require', which can trigger this rule
      '@typescript-eslint/no-var-requires': 'off',
    },
  },
);
