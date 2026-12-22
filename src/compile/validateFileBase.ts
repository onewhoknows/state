// src/compile/validateFileBase.ts

export function validateFileBase(fileBase: string, absPath: string): void {
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(fileBase)) {
    throw new Error(
      `[state] invalid fileBase "${fileBase}" (from ${absPath}) — must be a valid ` +
      `JavaScript identifier (letters, digits, _, $; cannot start with a digit; ` +
      `no dots or hyphens). Rename the file to e.g. "${fileBase.replace(/[^A-Za-z0-9_$]/g, '')}.state.ts".`,
    )
  }
}
