// src/vite.ts
//
// Vite plugin for @onewhoknows/state.
//
// Two jobs:
//   1. Run compileAll() — at startup (`configResolved`) and whenever a
//      .state.ts file changes (`configureServer` watcher)
//   2. Inject the `@onewhoknows/state/compiled` alias so user code can
//      `import { home } from '@onewhoknows/state/compiled'` without
//      manually setting up vite.config.ts `resolve.alias`
//
// On state file change: full page reload, not HMR. Reasons:
//   - Re-importing the .state.ts file creates NEW signal instances.
//     Old subscribers (from the previous proxy) would point to dead signals.
//   - Full reload re-renders the server component, so #onewhoknows-state is fresh,
//     and the client re-hydrates from scratch. Correctness over cleverness.
//   - HMR that preserves signal identity is a Phase F optimization.

import path from 'node:path'
import type { Plugin } from 'vite'
import { compileAll } from '../compile/compileAll.ts'

export type StatePluginOptions = {
  /** Directory to scan for `.state.ts` files. Default: `src`. */
  srcDir?: string
  /** Directory to write compiled proxies. Default: `.state`. */
  outDir?: string
  /** Directory names to skip during the scan. Default: `['node_modules']`. */
  exclude?: string[]
}

export function state(options: StatePluginOptions = {}): Plugin {
  const srcDir = options.srcDir ?? 'src'
  const outDir = options.outDir ?? '.state'
  const exclude = options.exclude

  const run = () => compileAll({ srcDir, outDir, exclude })

  return {
    name: '@onewhoknows/state',
    enforce: 'pre',

    config() {
      return {
        resolve: {
          alias: {
            '@onewhoknows/state/compiled': path.resolve(process.cwd(), outDir, 'index.ts'),
          },
        },
      }
    },

    async configResolved() {
      await run()
    },

    configureServer(server) {
      const handler = async (file: string) => {
        if (!file.endsWith('.state.ts')) return
        await run()
        // No full-reload — the generated proxy self-accepts via
        // `import.meta.hot.accept` and transferSignals preserves subscriber
        // wiring across the reload. Vite's watcher sees the generated file
        // change and propagates HMR to the client automatically.
      }

      server.watcher.on('add', handler)
      server.watcher.on('change', handler)
      server.watcher.on('unlink', handler)
    },
  }
}
