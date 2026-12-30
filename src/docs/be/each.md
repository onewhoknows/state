# `each(config)`

Server-side render of a list where each row is a typed `feEachItem` accessor. Returns a wrapper element containing rendered rows plus a hidden `<template>` blueprint that the client clones for new items — the whole list is `data-state-*`-attributed so hydration just wires up.

## Arguments

| Variable | Signature | Description |
|---|---|---|
| `T` | type parameter | Row item type |
| `config.list` | `Signal<T[]> \| Computed<T[]> \| ArraySignal<T>` | The source list — `arr()` gets delta-aware reconciliation, others get full-reconcile |
| `config.key` | `keyof T` | Field name whose value uniquely identifies each row (e.g. `'id'`) |
| `config.render` | `(feEachItem: EachItemAccessor<T>) => Child` | Callback returning one row's element(s); called once per item + once for the template with `__KEY__` as key |
| `config.wrapper` | `Child` (optional) | Wrapper element. Defaults to `<div />`. Must be an element — fragments/text throw |

## Return

**What:** A `Child` — the wrapper element with its original children (if any), followed by the rendered rows, followed by a `<template data-each-template>` holding the template row. Each row's top-level element(s) get `data-each-item="<keyValue>"`; the wrapper gets `data-state-each` + `data-state-key`.

**Why:** Server renders real HTML so the first paint shows the list — no client-side hydration delay. The `<template>` blueprint lets the client create new rows by cloning a browser-native element instead of constructing from JSX — dramatically cheaper per row and no separate serialized tree to ship.

**How:** Call `each(config)` inside a component's JSX. The returned `Child` drops straight into `{each({...})}` — render output flows into the parent element's children. On the client, `wireTree` finds `data-state-each` and attaches delta-aware reconciliation to the list source.

## Why

`each()` exists to solve **list hydration without a virtual DOM**. Server and client agree on the DOM's shape; the client just attaches behavior. There are three payoffs:

1. **The DOM is the manifest.** The server's markup already carries every `data-state-*` binding — no separate serialized state blob to transfer, no reconstruction of a vnode tree on the client. `wireTree` walks once, wires every binding where it stands.
2. **Template cloning for new rows.** The `<template>` holds one row's markup as a live browser element. Adding a row on the client is `template.content.cloneNode(true)` — a native operation, ~10-50× faster than constructing the same row from JSX vnodes. Works identically whether the row source is `arr()` (delta-driven) or `Signal<T[]>` (full-replace).
3. **Row identity is a first-class object.** Every `render` callback receives an `EachItemAccessor<T>` — a callable that returns the item, plus `.get(field)` for field access, `.__index` for the row's position, and `.__eachItemKey` for its key. Row-scoped actions read `feEachItem('id').get()` or `feEachItem.__index` — no manual `findIndex`, no closure arithmetic.

On top of those, `each()` enforces two invariants that catch bugs early:

- **Keys are unique and present.** `validateKeys` throws before render if any row's key is `undefined` or duplicated — invalid list states fail at render time, not after hydration.
- **The wrapper and the render output are elements.** Throws immediately if the wrapper is a fragment or text, or if `render` returns anything other than an element/fragment. Lists always have a single queryable root and a template that can actually be cloned.

## How

**Canonical usage — server-side render of a list from `arr()`:**

```tsx
import { arr, eventListener } from '@onewhoknows/state/fe'
import { each, onEvent, setText } from '@onewhoknows/state/be'

const calculations = arr<Calculation>([], { localStorage: 'calculations' })

const removeCalculation = eventListener<{ feEachItem: Calculation }>(
  ({ feEachItem }) => {
    calculations.removeWhere(c => c.id === feEachItem('id').get())
  },
)

// In a component:
<ul class="calc-list">
  {each({
    list: calculations,
    key: 'id',
    wrapper: <ul class="calc-list" />,
    render: (feEachItem) => (
      <li class="calc-row" data-key={feEachItem.__eachItemKey}>
        <span {...setText(feEachItem('sum'))}></span>
        <button {...onEvent('click', removeCalculation, { feEachItem })}>×</button>
      </li>
    ),
  })}
</ul>
```

**Rendering fragment rows (multiple top-level elements):**

```tsx
each({
  list: items,
  key: 'id',
  wrapper: <dl class="entries" />,
  render: (feEachItem) => (
    <>
      <dt>{feEachItem('label').get()}</dt>
      <dd>{feEachItem('value').get()}</dd>
    </>
  ),
})
```

Every top-level element returned by `render` gets `data-each-item="<keyValue>"` — both the `<dt>` and the `<dd>` are part of the same row. On the client, `wireEach` groups them by key so `removeWhere` / `moveUp` / `moveDown` move or remove both.

**Reading the row's position — `.__index`:**

```tsx
each({
  list: items,
  key: 'id',
  render: (feEachItem) => (
    <li>
      <button
        disabled={feEachItem.__index === 0}
        {...onEvent('click', moveUp, { feEachItem })}
      >
        ↑
      </button>
    </li>
  ),
})
```

`feEachItem.__index` is the row's 0-based position — the same value `moveUp(feEachItem)` uses internally. Template rows use `-1` (nothing to move).

**Reading the row's key — `.__eachItemKey`:**

```tsx
each({
  list: items,
  key: 'id',
  render: (feEachItem) => (
    <li data-row-key={feEachItem.__eachItemKey}>
      {feEachItem('name').get()}
    </li>
  ),
})
```

Useful for debug attributes, `aria-*` labels, or any code that needs the row's identity without reaching back to the item via `feEachItem()`.

**Passing a different list source — `computed` for a filtered view:**

```tsx
import { computed } from '@onewhoknows/state/fe'

const visibleItems = computed(() =>
  allItems.get().filter(i => !i.archived),
)

each({
  list: visibleItems,   // Signal<Item[]> via computed
  key: 'id',
  render: (feEachItem) => <li>{feEachItem('name').get()}</li>,
})
```

Works — but every replacement of `visibleItems` (e.g. a new filter term) triggers a full reconcile. Fine for views that change rarely. For mutation-heavy lists, use `arr()` — that's where the delta protocol pays off.

**Custom wrapper — a `<dl>` instead of the default `<div>`:**

```tsx
each({
  list: items,
  key: 'id',
  wrapper: <dl class="entries" />,
  render: (feEachItem) => (
    <>
      <dt>{feEachItem('label').get()}</dt>
      <dd>{feEachItem('value').get()}</dd>
    </>
  ),
})
```

The wrapper's existing children (if any) are preserved — headers, decorative elements, whatever you put inside stay in place. Rows and the template are appended.

## Notes

- **`list` accepts three source kinds** — `Signal<T[]>`, `Computed<T[]>`, `ArraySignal<T>`. The wire layer picks the path based on `__kind`: `arr()` gets delta-driven reconciliation (O(1) per row op), the others get full-replace (O(n) per change).
- **`key` must be a field of `T`** — typed as `keyof T`. Common choice: `'id'`. Every row's key is extracted and validated for uniqueness at render.
- **`render` is called once per item plus once for the template.** For the template call, `feEachItem.__eachItemKey` is `'__KEY__'` and `feEachItem.__index` is `-1`. `feEachItem(field)` and `feEachItem('field').get()` return `undefined` — guard in the template if you need real values.
- **`render` must return an element or fragment** — bare text, `null`, numbers, and component references throw immediately. Enforced by `renderEachItem`.
- **`wrapper` must be an element** — fragment or text throws. Enforced by `buildWrapper`. Defaults to `<div />` if omitted.
- **Empty list renders template-only** — the wrapper contains just the `<template>`. The client clones it for the first item pushed later. SSR and initial hydration agree — no flash.
- **Row identity for actions** — `feEachItem` is passed into `eventListener`, which auto-wraps it in `EachItemAccessor<T>` via `ResolveSpecFeEachItem` — so in the action body `feEachItem('id').get()` and `feEachItem.__index` are typed and always current.
- **See also:** [arr.md](./arr.md), [ArraySignal.md](./ArraySignal.md), [Signal.md](./Signal.md) — the three `list` source types.
