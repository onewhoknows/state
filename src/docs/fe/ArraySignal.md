# `ArraySignal<T>`

A reactive list signal with methods to read, mutate, and subscribe to items. Returned by `arr()` and the most optimal object to pass to `each()`.

## Arguments

| Variable | Signature | Description |
|---|---|---|
| `T` | type parameter | The type of items held in the list |

## Why

`ArraySignal<T>` exists as a distinct type — not just `Signal<T[]>` — because lists need mutation methods (`push`, `move`, `removeWhere`) that scalar signals don't have. Rather than bolt list helpers onto `Signal`, `arr()` returns a purpose-built shape.

## How

**Reading:**

```ts
import { arr } from '@onewhoknows/state/fe'

const items = arr<string>(['a', 'b'])

items.get()                       // readonly ['a', 'b']
items.at(0)                       // 'a'
items.find(s => s === 'b')        // 'b'
items.findIndex(s => s === 'b')   // 1
items.length()                    // 2
```

**Mutating:**

```ts
items.push('c')                              // add at end (O(1))
items.pop()                                  // remove last (O(1))
items.unshift('z')                           // add at start (O(n))
items.shift()                                // remove first (O(n))
items.insertAt(1, 'x')                       // insert at index (O(n))
items.removeAt(0)                            // remove at index (O(n))
items.removeWhere(s => s.startsWith('a'))    // remove all matches (O(n))
items.updateAt(2, s => s.toUpperCase())      // replace in place (O(1))
items.upsert(s => s, 'x')                    // update-if-found else append
items.move(0, 2)                             // from → to (O(n))
items.moveUp(2)                              // move up by 1 (or pass accessor)
items.moveDown(feEachItem, 3)                // move down by 3
items.set(['x', 'y'])                        // full replace
```

**Subscribing:**

```ts
const unsub = items.subscribe((list) => {
  // receives the full list on every change
})

const unsubDelta = items.subscribeDelta((delta) => {
  switch (delta.kind) {
    case 'add':     /* insert row at delta.index */ break
    case 'remove':  /* remove row at delta.index */ break
    case 'update':  /* replace row at delta.index */ break
    case 'move':    /* move row from delta.from → delta.to */ break
    case 'set':     /* full re-render from delta.list */ break
  }
})

unsub()       // detach full-list subscriber
unsubDelta()  // detach delta subscriber
```

**Passing as a typed argument:**

```ts
import type { ArraySignal } from '@onewhoknows/state/fe'

function totalCount(list: ArraySignal<number>): number {
  return list.length()
}

const nums = arr<number>([1, 2, 3])
totalCount(nums)  // 3
```

### Read methods

| Method | Signature | Description | Returns |
|---|---|---|---|
| `get()` | `() => readonly T[]` | Returns the current list | `readonly T[]` |
| `at(index)` | `(index: number) => T \| undefined` | Item at `index` | `T \| undefined` |
| `find(predicate)` | `(predicate: (item: T) => boolean) => T \| undefined` | First match, or `undefined` | `T \| undefined` |
| `findIndex(predicate)` | `(predicate: (item: T) => boolean) => number` | Index of first match, or `-1` | `number` |
| `length()` | `() => number` | Current count | `number` |
| `untrack()` | `() => readonly T[]` | Reads without registering a computed dependency | `readonly T[]` |

### Write methods

| Method | Signature | Description | Delta emitted | Cost |
|---|---|---|---|---|
| `push(...items)` | `(...items: T[]) => void` | Append one or more items at the end | `add` per item | O(1) each |
| `pop()` | `() => T \| undefined` | Remove the last item | `remove` | O(1) |
| `unshift(...items)` | `(...items: T[]) => void` | Prepend one or more items at the start | `add` at 0 per item | O(n) |
| `shift()` | `() => T \| undefined` | Remove the first item | `remove` | O(n) |
| `insertAt(index, item)` | `(index: number, item: T) => void` | Insert `item` before `index` | `add` | O(n) |
| `removeAt(index)` | `(index: number) => void` | Remove the item at `index` | `remove` | O(n) |
| `removeWhere(predicate)` | `(predicate: (item: T) => boolean) => void` | Remove all items matching `predicate` | `remove` per match | O(n) |
| `updateAt(index, fn)` | `(index: number, fn: (current: T) => T) => void` | Replace item at `index` with `fn(current)` | `update` | O(1) |
| `upsert(keyFn, item)` | `(keyFn: (item: T) => string \| number, item: T) => void` | Update matching item, else append | `update` or `add` | O(n) find + O(1) write |
| `move(from, to)` | `(from: number, to: number) => void` | Move item from `from` to `to` | `move` | O(n) splice |
| `moveUp(subject, by?)` | `(subject: MoveSubject, by?: number) => void` | Move item up by `by` (default 1) | `move` | O(n) |
| `moveDown(subject, by?)` | `(subject: MoveSubject, by?: number) => void` | Move item down by `by` (default 1) | `move` | O(n) |
| `set(list)` | `(list: T[]) => void` | Replace the entire list | `set` | O(n) |

### Subscribe methods

| Method | Signature | Description | Fires when |
|---|---|---|---|
| `subscribe(fn)` | `(fn: (list: readonly T[]) => void) => () => void` | Whole-list subscriber; returns unsubscribe | Any change — full list |
| `subscribeDelta(fn)` | `(fn: (delta: ArrayDelta<T>) => void) => () => void` | Delta subscriber; returns unsubscribe | Any change — the delta |

Both fire immediately with the current state on subscribe.

## Notes

- **`length()` is a method, not a property.** Reading `items.length` accesses the underlying array's `.length` directly — works at runtime, bypasses reactivity. Call `items.length()` inside computeds.
- **`ArraySignal<T>` is not `Signal<T[]>`.** They're structurally different — `Signal<T[]>` lacks `push`/`pop`/`move`/`removeWhere`. Pass `ArraySignal<T>` where list methods are needed; use `Signal<T[]>` where `.get()`/`.set()` suffice.
- **`untrack()` returns the same reference as `get()`.** Same read, no dependency. Use it to break a dependency chain without a full recompute.
- **`move()`**, **`moveDown()`** and **`moveUp()`** clamp, so moving up from the last index is a no-op down moving down from the first index is a no-op.
- **`set()` emits a single `set` delta** (full replace) rather than per-item deltas. If you're doing surgical subscriber updates, handle `set` as a full re-render. `each()` does this automatically.
