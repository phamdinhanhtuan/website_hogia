// @ts-check
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', 'eslint.config.mjs'] },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: { parserOptions: { projectService: false } },
    rules: {
      // docs/04-coding-rules.md §2
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': ['error', { 'ts-ignore': true, 'ts-expect-error': 'allow-with-description' }],
      'no-console': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      // docs/04-coding-rules.md §6: cấm xóa vật lý
      'no-restricted-syntax': [
        'error',
        {
          selector: "CallExpression[callee.property.name=/^(delete|remove)$/][callee.object.name=/[Rr]epo(sitory)?$/]",
          message: 'Cấm xóa vật lý. Dùng softDelete()/softRemove() (docs/04-coding-rules.md §6).',
        },
      ],
    },
  },
);
