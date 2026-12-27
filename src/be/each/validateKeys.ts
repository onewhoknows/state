// src/be/each/validateKeys.ts
//
// Validate that every item has a non-null, non-empty, unique key value.
// Duplicate keys silently break reconciliation (second item wins, first
// child orphaned). Empty-string / null / undefined keys get skipped by the
// runtime child scanner — also breaks silently. Fail loudly at SSR time.
//
// Cache: WeakMap keyed by the array reference. Signal immutability means
// the same reference always has the same content — validation is idempotent
// for a given reference. Repeated renders of the same list skip validation.
//
// Assumption: arrays are treated immutably (per signal semantics — .set()
// and .update() create new references). Direct mutation of the array
// reference bypasses validation — documented limitation.

const validated = new WeakMap<readonly unknown[], Set<string>>()

export function validateKeys(
  items: Array<Record<string, unknown>>,
  keyField: string,
): void {
  let keyFields = validated.get(items)
  if (keyFields?.has(keyField)) return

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

  // Only reached on successful validation — cache is not populated on throw,
  // so subsequent calls with the same invalid array re-validate + re-throw.
  if (!keyFields) {
    keyFields = new Set()
    validated.set(items, keyFields)
  }
  keyFields.add(keyField)
}
