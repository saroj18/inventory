import tseslint from 'typescript-eslint';

export default tseslint.config(
  ...tseslint.configs.recommended,
  {
    files: ['**/*.ts'],
    rules: {
      curly: ['error', 'all'],
      'padding-line-between-statements': [
        'error',
        // blank line between every statement
        { blankLine: 'always', prev: '*', next: '*' },
        // but allow consecutive imports to stay together
        { blankLine: 'any', prev: 'import', next: 'import' },
      ],
    },
  },
  {
    ignores: ['node_modules/**', 'dist/**', 'build/**'],
  },
);
