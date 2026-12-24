### How to add `node` support to test file?
```ts
/// <reference types="node" />
```

### How to display line numbers in `terminal`?
```bash
cat -n file.txt
```

### Fix: This JSX tag requires the module path 'react/jsx-runtime' to exist
```ts
/** @jsxImportSource hono/jsx */
```

## Fix: `ReferenceError: document is not defined`
```ts
// @vitest-environment jsdom
```