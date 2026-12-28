// src/compile/pascalCase.ts
//
// PascalCase conversion for fileBase → TypeScript type name prefixes.
// Handles snake_case, kebab-case, and camelCase uniformly.
//
// Examples:
//   'calculator'  → 'Calculator'
//   'my_file'     → 'MyFile'
//   'home-page'   → 'HomePage'
//   'MyExisting'  → 'MyExisting'

export function pascalCase(s: string): string {
  return s
    .replace(/[_-]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('')
}
