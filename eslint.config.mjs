import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'coverage/**',
      'test-results/**',
      'playwright-report/**',
      '.lighthouseci/**',
      'styles/tokens.css',
      'next-env.d.ts',
    ],
  },
  ...nextCoreWebVitals,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      // Principle I: no `any`, no suppression comments without justification.
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': 'error',
      // App Router only — there is no pages/ directory for this rule to check.
      '@next/next/no-html-link-for-pages': 'off',
    },
  },
  {
    // The document shell renders <html> and <head> for both root layouts. The
    // rule is a Pages Router check that exempts files under app/ by path; the
    // shell is App Router code that lives in components/ so two layouts can
    // share it, so the exemption is applied here by name instead.
    files: ['components/document-shell.tsx'],
    rules: { '@next/next/no-head-element': 'off' },
  },
  // Config and script files are plain JS — type-aware rules do not apply.
  { files: ['**/*.mjs', '**/*.js'], ...tseslint.configs.disableTypeChecked },
)
