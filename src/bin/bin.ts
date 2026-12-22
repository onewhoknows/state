#!/usr/bin/env node

// src/bin/bin.ts

// Intentionally thin entrypoint: keeps the #!/usr/bin/env node shebang out of
// binImplementation.ts so Vite/Vitest can re-transform and reset modules during
// tests without colliding with the shebang on line 1. All CLI logic lives in
// binImplementation.ts and is tested there.
import { binRun } from './binImplementation.ts'

await binRun()
