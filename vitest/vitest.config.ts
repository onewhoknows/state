// state/vitest/vitest.config.ts

import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/fe/index.ts',
        'src/be/index.ts',
        'src/be/types.ts',
        'src/compile/index.ts',
        'src/compile/types.ts',
        'src/compile/__fixtures__/**',
        'src/runtime/index.ts',
        'src/bin/bin.ts',
      ],
      thresholds: {
        lines: 100,
        functions: 100,
        branches: 100,
        statements: 100,
      },
    },
  },
})
