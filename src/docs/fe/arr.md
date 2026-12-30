# `arr(initial?, options?)`

Mutable list state for apps that render rows with `each()` and need surgical row updates. `arr()` returns an `ArraySignal<T>` — a signal with dedicated list mutation methods — where each change reports *what changed* rather than re-emitting the whole array.

## Arguments

| Variable | Signature | Description |
|---|---|---|
| `T` | type parameter | Item type held by the list |
| `initial` | `T[]` | The initial items; copied so mutating the array later doesn't affect the signal |
| `options` | `SignalOptions` | Optional persistence: `{ localStorage: 'key' }` or `{ sessionStorage: 'key' }`. Omit for in-memory only |

## Return

**What:** An `ArraySignal<T>` — an object with read methods (`get`, `at`, `find`, `findIndex`, `length`, `untrack`), write methods (`push`, `pop`, `unshift`, `shift`, `insertAt`, `removeAt`, `removeWhere`, `updateAt`, `upsert`, `move`, `moveUp`, `moveDown`, `set`), and two subscription methods (`subscribe`, `subscribeDelta`). Full method signatures at [ArraySignal.md](./ArraySignal.md).


**How:** `const items = arr<string>(['a', 'b'])` — the returned value *is* the list. Read via `items.get()`, mutate via `items.push('c')`, subscribe via `items.subscribe(fn)`, hand to a list renderer via `each({ list: items, key: 'id', render })`.

## Why

Subscribers to list changes need to know *what* changed, not just *that* something changed. A plain `signal<T[]>` fires the full array on every mutation — subscribers must re-diff. `arr()` fires **deltas** (`add`, `remove`, `update`, `move`, `set`) so downstream code performs one O(1) DOM operation per change. That's what makes `each()` fast at scale — adding a row to a 100-item list is one `insertBefore`, not a full re-render.

## How

**Read and write the list:**

```ts
import { arr } from '@onewhoknows/state/fe'

const items = arr<string>(['a', 'b'])

// Read
items.get()                 // readonly ['a', 'b']
items.at(0)                 // 'a'
items.find(s => s === 'b')  // 'b'
items.length()              // 2

// Write — each mutation emits a delta
items.push('c')             // add delta at index 2
items.updateAt(0, s => s.toUpperCase())
items.removeAt(1)
items.set(['x', 'y'])       // full replace — one `set` delta
```

**In `each()` — the canonical usage:**

```tsx
// src/calculator.state.ts

import { arr, eventListener } from '@onewhoknows/state/fe'

const calculations = arr<Calculation>([], { localStorage: 'calculations' })

const removeCalculation = eventListener<{ feEachItem: Calculation }>(
  ({ feEachItem }) => {
    calculations.removeWhere(c => c.id === feEachItem('id').get())
  },
)

const moveUp = eventListener<{ feEachItem: Calculation }>(
  ({ feEachItem }) => {
    calculations.moveUp(feEachItem)
  },
)

// src/Calculator.tsx
import { each, setText, onEvent } from '@onewhoknows/state/be'

each({
  list: calculations,
  key: 'id',
  render: (feEachItem) => <>
    <li>
      <span {...setText(feEachItem('sum'))}></span>
      <button {...onEvent('click', removeCalculation, { feEachItem })}>×</button>
      <button {...onEvent('click', moveUp, { feEachItem })}>↑</button>
    </li>
  </>
})
```

**Persistence:**

```ts
const calculations = arr<Calculation>([], { localStorage: 'calculations' })
// First load: restored from localStorage (if present)
// Every mutation: written back
```

`{ sessionStorage: 'key' }` persists per-tab instead.
