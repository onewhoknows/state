// state/src/vite/vite.ts

import path from 'node:path'
import type { Plugin } from 'vite'
import { compileAll } from '../compile/compileAll.ts'
import { compileIncremental } from '../compile/compileIncremental.ts'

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
  const runIncremental = (filePath: string) =>
    compileIncremental(filePath, { srcDir, outDir, exclude })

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
        await runIncremental(file)
      }

      server.watcher.on('add', handler)
      server.watcher.on('change', handler)
      server.watcher.on('unlink', handler)
    },
  }
}

