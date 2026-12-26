/// <reference types="node" />

// writeFolderContent.ts
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const OUTPUT_NAME = 'writeFolderContent.md';
const OUTPUT_PATH = path.join(ROOT, OUTPUT_NAME);

// Directories to skip entirely
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next']);

// Filename suffixes to skip
const SKIP_SUFFIXES = ['.test.ts'];

// Exact filenames to skip (matched against basename)
const SKIP_FILES = new Set([
  'LICENSE',
  'package-lock.json',
  'README.md',
  'TODO.md',
  'DEV.md',
  'writeFolderContent.ts',
  'writeFolderContent.md',
]);

// Relative paths to skip (posix-style, matched against path relative to ROOT)
const SKIP_PATHS = new Set([
  'vitest/badge.svg',
  'vitest/coverage.json',
]);

function shouldSkipFile(name: string, relPath: string): boolean {
  if (SKIP_FILES.has(name)) return true;
  if (SKIP_PATHS.has(relPath)) return true;
  return SKIP_SUFFIXES.some((s) => name.endsWith(s));
}

async function* walk(dir: string): AsyncGenerator<string> {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      yield* walk(full);
    } else if (entry.isFile()) {
      const relPath = path.relative(ROOT, full).split(path.sep).join('/');
      if (shouldSkipFile(entry.name, relPath)) continue;
      if (full === OUTPUT_PATH) continue;
      yield full;
    }
  }
}

const files: string[] = [];
for await (const file of walk(ROOT)) files.push(file);
files.sort();

const chunks: string[] = [];
for (const file of files) {
  const rel = path.relative(ROOT, file).split(path.sep).join('/');
  const content = await readFile(file, 'utf8');
  chunks.push(`# ${rel}\n${content}`);
}

const output = chunks.join('\n\n---\n\n') + '\n';
await writeFile(OUTPUT_PATH, output, 'utf8');

console.log(`Wrote ${files.length} files → ${OUTPUT_NAME}`);
