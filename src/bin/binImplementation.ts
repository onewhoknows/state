// src/bin/binImplementation.ts

import path from 'node:path'
import { createRequire } from 'node:module'
import { parseArgs } from 'node:util'
import { compileAll } from '../compile/compileAll.ts'

type COMMANDS_TYPE = Record<string, (args: string[]) => void | Promise<void>>

export async function binRun(): Promise<void> {
  const COMMANDS = getCliCommands()
  const require = createRequire(import.meta.url)
  const [command, ...rest] = process.argv.slice(2)
  const invokedAs = path.basename(process.argv[1] ?? 'state')
  const version = (require('../../package.json') as { version: string }).version

  onHelpRequested({ command, invokedAs })
  onVersionRequested({ command, invokedAs, version })
  onUnknownCommandRequested({ command, COMMANDS, invokedAs })
  await onKnownCommandRequested({ rest, command, COMMANDS })
}

function getCliCommands(): COMMANDS_TYPE {
  return {
    build: buildCommand,
  }
}

async function buildCommand(args: string[]): Promise<void> {
  const { values } = parseArgs({
    args,
    options: {
      src: { type: 'string', default: 'src' },
      out: { type: 'string', default: '.state' },
      exclude: { type: 'string', multiple: true },
    },
  })

  const result = await compileAll({
    srcDir: values.src as string,
    outDir: values.out as string,
    exclude: values.exclude as string[] | undefined,
  })

  console.log(`✅ Compiled ${result.files.length} state file(s) → ${result.indexPath}`)
}

function onHelpRequested({ command, invokedAs }: { command: string | undefined; invokedAs: string }): void {
  if (!command || command === '--help' || command === '-h') {
    showHelp({ exitCode: command ? 0 : 1, invokedAs })
  }
}

function onVersionRequested({ command, invokedAs, version }: { command?: string; invokedAs: string; version: string }): void {
  if (command === '--version' || command === '-v') {
    console.log(`${invokedAs} v${version}`)
    process.exit(0)
  }
}

function onUnknownCommandRequested({ command, COMMANDS, invokedAs }: { command: string; COMMANDS: COMMANDS_TYPE; invokedAs: string }): void {
  if (!COMMANDS[command]) {
    console.error(`Unknown command: ${command}\n`)
    showHelp({ exitCode: 1, invokedAs })
  }
}

async function onKnownCommandRequested({ rest, command, COMMANDS }: { rest: string[]; command: string; COMMANDS: COMMANDS_TYPE }): Promise<void> {
  try {
    await COMMANDS[command](rest)
  } catch (err) {
    console.error(err instanceof Error ? err.message : err)
    process.exit(1)
  }
}

function showHelp({ exitCode, invokedAs }: { exitCode: number; invokedAs: string }): never {
  console.log(`Usage: ${invokedAs} <command> [args]

Commands:
  build [--src <dir>] [--out <dir>] [--exclude <name>]...
    Compile every .state.ts file under srcDir into a .state/<base>.ts proxy.
    Defaults: --src src, --out .state. node_modules is always skipped; add
    more --exclude flags to skip additional directories.

Examples:
  ${invokedAs} build
  ${invokedAs} build --src app --out .gen
  ${invokedAs} build --exclude dist --exclude tests`)
  process.exit(exitCode)
}
