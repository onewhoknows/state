// src/be/each/validateKeys.ts
//
// Validate that every item has a non-null, non-empty, unique key value.
// Duplicate keys silently break reconciliation (second item wins, first
// row orphaned). Empty-string / null / undefined keys get skipped by the
// runtime row scanner (`if (!keyValue) continue`) — also breaks silently.
// Fail loudly at SSR time instead.

export function validateKeys(
  items: Array<Record<string, unknown>>,
  keyField: string,
): void {
  const seenKeys = new Set<string>()
  for (const item of items) {
    const keyVal = item[keyField]
    if (keyVal === undefined || keyVal === null || keyVal === '') {
      throw new Error(
        `each: item is missing a value for key field "${keyField}". ` +
        `Every item must have a non-empty, non-null key value.`,
      )
    }
    const keyStr = String(keyVal)
    if (seenKeys.has(keyStr)) {
      throw new Error(
        `each: duplicate key "${keyStr}" for field "${keyField}". ` +
        `Every item must have a unique key value.`,
      )
    }
    seenKeys.add(keyStr)
  }
}
