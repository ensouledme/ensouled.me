import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./', import.meta.url)) },
  },
  test: {
    projects: [
      {
        extends: true,
        test: { name: 'unit', environment: 'node', include: ['tests/unit/**/*.test.ts'] },
      },
      {
        extends: true,
        test: {
          name: 'component',
          environment: 'jsdom',
          include: ['tests/component/**/*.test.tsx'],
          setupFiles: ['./tests/component/setup.ts'],
        },
      },
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['lib/**/*.ts', 'components/**/*.tsx'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
        // Principle III: validators require 100%. theme-init duplicates the
        // resolution rule for the inline boot script, so it is a validator too.
        'lib/theme.ts': { lines: 100, functions: 100, branches: 100, statements: 100 },
        'lib/theme-schema.ts': { lines: 100, functions: 100, branches: 100, statements: 100 },
        'lib/theme-init.ts': { lines: 100, functions: 100, branches: 100, statements: 100 },
      },
    },
  },
})
