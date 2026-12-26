// src/runtime/transferSignals/sortKeysByKind.ts

function kindOrder(v: unknown): number {
  const kind = (v as { __kind?: string } | undefined)?.__kind
  if (kind === 'signal') return 0
  if (kind === 'object') return 0   // source — must transfer before computed
  if (kind === 'computed') return 1
  if (kind === 'array') return 2
  return 3
}

export function sortKeysByKind(
  keys: string[],
  proxy: Record<string, unknown>,
): string[] {
  return [...keys].sort((a, b) => kindOrder(proxy[a]) - kindOrder(proxy[b]))
}
