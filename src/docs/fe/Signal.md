# `Signal<T[]>`

A reactive list held inside a plain signal — you replace the whole array via `.set()` or `.update()`, and subscribers see the new array. Simpler than `arr()` because it carries no delta protocol and no list mutation helpers.

## Arguments

| Variable | Signature | Description |
|---|---|---|
| `T` | type parameter | The element type of the array |
| `initial` | `T[]` | The starting list |

## Why

For many uses, a reactive array is a **value** — you compute a new list and assign it. Filter, sort, map, reducer output — all produce a new array. `Signal<T[]>` is the plain signal of that value; every write is a full replacement, subscribers see the new array, no delta machinery involved.

It's the lighter alternative to `arr()`. When the list is derived (filters, sorted views, computed output) or replaced wholesale on every change, `arr()`'s delta protocol doesn't buy you anything — the mutations that could be delta-encoded never happen. `Signal<T[]>` is the simpler tool for that case.

Also the type returned by `computed(() => /* returns T[] */)` — a computed can't be `arr()` (it's a value, not a mutable list), but it can be read anywhere a `Signal<T[]>` is expected. `each()`'s `list` accepts both.

## How

**Create and replace:**

```ts
import { signal } from '@onewhoknows/state/fe'

const items = signal<string[]>(['a', 'b'])

items.get()                    // readonly ['a', 'b']
items.set(['c', 'd'])          // replace — subscribers get the new array
items.update(list => [...list, 'e'])  // compute next, subscribers get it
```

**Derived from a filter — the canonical use:**

```ts
import { computed } from '@onewhoknows/state/fe'

const allItems = signal<Item[]>([/* … */])
const visibleItems = computed(() =>
  allItems.get().filter(i => !i.archived),
)

// Reads as a Signal<Item[]> — subscribers get the filtered list
visibleItems.get()
```

**Read inside a computed — full reactivity:**

```ts
const items = signal<string[]>(['a', 'b'])
const count = computed(() => items.get().length)

count.get()        // 2
items.set(['x'])   // count recomputes → 1
```

**Hand to `each()` for rendering:**

```tsx
each({
  list: visibleItems,   // Signal<Item[]> works — read via .get()
  key: 'id',
  render: (feEachItem) => <li>{feEachItem('name').get()}</li>,
})
```

Works, but note the trade-off in `Notes` below: **`each()` subscribes to `Signal<T[]>` via `.subscribe()`, so every replacement triggers a full reconcile** — O(n) diff instead of O(1) delta ops. Fine for small lists or lists that change rarely; for mutation-heavy lists, use `arr()`.

## Notes

- **`Signal<T[]>` is not `ArraySignal<T>`.** They're structurally different. A `Signal<T[]>` has no `push`, `pop`, `move`, `removeWhere`, etc. — every change is a `.set()` of the whole array.
- **No delta protocol.** `Signal<T[]>` emits the whole array on every change — subscribers re-diff. `arr()` emits deltas (`add`, `remove`, `move`, `update`, `set`) so subscribers can perform one O(1) DOM operation per change.
- **`each()` accepts both, at different costs.** With `Signal<T[]>`, `each()` subscribes via `.subscribe()` → full reconcile per change (O(n)). With `ArraySignal<T>`, `each()` subscribes via `.subscribeDelta()` → per-row O(1) ops.
- **Use `Signal<T[]>` when** the list is derived, filtered, sorted, or replaced wholesale on every change. Also for computed arrays — a computed can't be `arr()`.
- **Use `arr()` (not `Signal<T[]>`) when** the list is mutated with `push`/`remove`/`move` and rendered with `each()`. You get delta-encoded updates and O(1) per-row DOM work.
- **`each()`'s `list` type is `Signal<T[]> | Computed<T[]> | ArraySignal<T>`** — the union covers all three list sources. Which one you pass determines the wire path.
- **See also:** [arr.md](./arr.md), [ArraySignal.md](./ArraySignal.md), [each.md](./each.md)
