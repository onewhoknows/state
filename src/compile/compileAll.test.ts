/// <reference types="node" />

// src/compile/compileAll.test.ts

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { compileAll } from './compileAll.ts'

let tmpDir: string

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'state-compileAll-test-'))
  // Copy the state shim so fixture .state.ts files can import from './state.ts'
  // — the fixtures copy themselves in their own directory structure.
})

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true })
})

const FIXTURES = path.resolve('src/compile/__fixtures__')

describe('compileAll — end-to-end', () => {
  it('compiles every .state.ts under srcDir', async () => {
    const result = await compileAll({
      srcDir: FIXTURES,
      outDir: path.join(tmpDir, '.state'),
    })

    expect(result.files.length).toBe(2)
    const bases = result.files.map((f) => f.fileBase).sort()
    expect(bases).toEqual(['home', 'login'])
  })

  it('writes compiled proxy files at mirrored paths', async () => {
    const outDir = path.join(tmpDir, '.state')
    await compileAll({ srcDir: FIXTURES, outDir })

    expect(fs.existsSync(path.join(outDir, 'home.js'))).toBe(true)
    expect(fs.existsSync(path.join(outDir, 'home.d.ts'))).toBe(true)
    expect(fs.existsSync(path.join(outDir, 'nested', 'login.js'))).toBe(true)
    expect(fs.existsSync(path.join(outDir, 'nested', 'login.d.ts'))).toBe(true)
  })

  it('writes an index barrel at <outDir>/index.ts', async () => {
    const outDir = path.join(tmpDir, '.state')
    const result = await compileAll({ srcDir: FIXTURES, outDir })

    expect(result.indexPath).toBe(path.join(outDir, 'index.ts'))
    expect(fs.existsSync(result.indexPath)).toBe(true)

    const content = fs.readFileSync(result.indexPath, 'utf8')
    expect(content).toContain('export { home }')
    expect(content).toContain('export { login }')
  })

  it('each compiled proxy has correct keys', async () => {
    const outDir = path.join(tmpDir, '.state')
    await compileAll({ srcDir: FIXTURES, outDir })

    const homeJs = fs.readFileSync(path.join(outDir, 'home.js'), 'utf8')
    expect(homeJs).toContain('num1: Object.assign(num1, { __id: "home.num1" }),')
    expect(homeJs).toContain('setNum1: Object.assign(setNum1, { __id: "home.setNum1" }),')
    expect(homeJs).not.toContain('HELPER')

    const homeDts = fs.readFileSync(path.join(outDir, 'home.d.ts'), 'utf8')
    expect(homeDts).toContain('@see {@link _num1}')
    expect(homeDts).toContain('@see {@link _setNum1}')
    expect(homeDts).toContain('typeof _num1 & { readonly __id: "home.num1" }')
  })
})

describe('compileAll — exclusions', () => {
  it('skips node_modules by default', async () => {
    // Create a fake node_modules with a .state.ts inside — must be skipped
    const nm = path.join(tmpDir, 'node_modules', 'fake')
    fs.mkdirSync(nm, { recursive: true })
    fs.writeFileSync(
      path.join(nm, 'ignored.state.ts'),
      'export const x = 1',
    )

    const srcCopy = path.join(tmpDir, 'src')
    fs.mkdirSync(srcCopy, { recursive: true })
    fs.writeFileSync(
      path.join(srcCopy, 'only.state.ts'),
      'export const y = { __kind: "signal", __id: "test" }',
    )

    const result = await compileAll({
      srcDir: tmpDir,
      outDir: path.join(tmpDir, '.state'),
    })

    const bases = result.files.map((f) => f.fileBase)
    expect(bases).toContain('only')
    expect(bases).not.toContain('ignored')
  })

  it('skips the outDir itself if nested under srcDir', async () => {
    const srcCopy = path.join(tmpDir, 'src')
    fs.mkdirSync(srcCopy, { recursive: true })
    fs.writeFileSync(
      path.join(srcCopy, 'one.state.ts'),
      'export const a = { __kind: "signal", __id: "x" }',
    )

    // Pre-create .state with a .state.ts inside so the walk would find it
    // without the outDir skip guard.
    const outDir = path.join(tmpDir, '.state')
    fs.mkdirSync(outDir, { recursive: true })
    fs.writeFileSync(
      path.join(outDir, 'already.state.ts'),
      'export const a = { __kind: "signal", __id: "x" }',
    )

    const result = await compileAll({ srcDir: tmpDir, outDir })

    // Only `one` should be compiled — `already` was inside outDir, which is skipped
    expect(result.files.map((f) => f.fileBase)).toEqual(['one'])
  })

  it('respects custom exclude list', async () => {
    const skipMe = path.join(tmpDir, 'skipped')
    fs.mkdirSync(skipMe, { recursive: true })
    fs.writeFileSync(
      path.join(skipMe, 'shouldnot.state.ts'),
      'export const x = { __kind: "signal", __id: "a" }',
    )

    const includeMe = path.join(tmpDir, 'included')
    fs.mkdirSync(includeMe, { recursive: true })
    fs.writeFileSync(
      path.join(includeMe, 'should.state.ts'),
      'export const y = { __kind: "signal", __id: "b" }',
    )

    const result = await compileAll({
      srcDir: tmpDir,
      outDir: path.join(tmpDir, '.state'),
      exclude: ['node_modules', 'skipped'],
    })

    const bases = result.files.map((f) => f.fileBase)
    expect(bases).toContain('should')
    expect(bases).not.toContain('shouldnot')
  })

  it('merges default excludes with provided ones — node_modules always excluded', async () => {
    const nm = path.join(tmpDir, 'node_modules', 'fake')
    fs.mkdirSync(nm, { recursive: true })
    fs.writeFileSync(path.join(nm, 'ignored.state.ts'), 'export const x = 1')

    const srcCopy = path.join(tmpDir, 'src')
    fs.mkdirSync(srcCopy, { recursive: true })
    fs.writeFileSync(
      path.join(srcCopy, 'only.state.ts'),
      'export const y = { __kind: "signal", __id: "test" }',
    )

    // Empty exclude array — the default node_modules exclusion still applies
    const result = await compileAll({
      srcDir: tmpDir,
      outDir: path.join(tmpDir, '.state'),
      exclude: [],
    })

    const bases = result.files.map((f) => f.fileBase)
    expect(bases).toContain('only')
    expect(bases).not.toContain('ignored')
  })
})

describe('compileAll — determinism', () => {
  it('results are sorted regardless of FS iteration order', async () => {
    const dir = path.join(tmpDir, 'src')
    fs.mkdirSync(dir, { recursive: true })
    // Create files in reverse alphabetical order
    for (const name of ['zebra', 'yak', 'apple']) {
      fs.writeFileSync(
        path.join(dir, `${name}.state.ts`),
        `export const x = { __kind: "signal", __id: "${name}" }`,
      )
    }

    const result = await compileAll({
      srcDir: tmpDir,
      outDir: path.join(tmpDir, '.state'),
    })

    expect(result.files.map((f) => f.fileBase)).toEqual(['apple', 'yak', 'zebra'])
  })
})
