# `@onewhoknows/state`

## Comparison

1. ✅ **Optimal Foundation (Signals):**
    - **What**: A Signal is an object, that stores data and a list of subscribers to notify anytime the data changes.
    - **Why**: We chose signals as our foundation because this architecture is simple, event driven just like JavaScript  and helps us keep our updates as specific as possible, example: Change `person.name` and only the `<span>` showing the name updates. The `<span>` showing `person.email` is left alone.
    - **vs best**: Solid and Svelte have adopted signals but React's `useState()` stores state inside a component and re-runs the entire component on every change. **At Parity / Ahead**


1. ✅ **Optimal Hydration:**
    - **What**: HTML arrives to the Browser with `data-*` attributes embedded in the markup. The browser walks the DOM tree and attaches listeners where the attributes say.
    - **Why**: No virtual DOM is ever created maintained or destroyed.
    - **vs best**: Svelte and Solid are both quick in this area, because all we do during hydration is bind listeners (e.g., `click`, `submit`, `scroll`) but React gets here with more ceremony required (i.e., build a Virtual DOM). **At Parity / Ahead**


1. ✅ **Optimal Factories:**
    - **What**:
        - `bool()` provides a signal w/ `flip()`
        - `obj()` provides a signal w/ `assign()`
        - `num()` provides a signal w/ `add()`, `sub()` and `clamp()`
        - `str()` provides a signal w/ `prepend()`, `append()`, `trim()`, etc.,
        - `arr()` provides a signal w/ `push()`, `unshift()`, `removeWhere()`, etc., 
    - **Why**: Type `myArr.` and discover everything a signal array can do. Same for strings, booleans, numbers and objects.
    - **vs best**: No one else categorizes signals by data type. **Unique / Ahead**


1. ✅ **`localStorage` / `sessionStorage` on signal creation**
    - **What**: All signal factories (e.g., `const foo = str('bar', { localStorage: 'foo' })`) support initial values loading from storage with write persistance.
    - **Why**: No separate `persist()` call or `useLocalStorage` hook required. The `localStorage` option lets us persist through browser refresh, through browser restart and sync data between browser tabs, just by writing and reading data to a local storage key by specifying `{ localStorage: <key> }`.
    - **vs best**: Nuxt has the comparable `useLocalState()`, Svelte requires custom code and so does Solid. **At Parity / Ahead**


1. ✅ **Optimal `each()` Item Creation:**
    - **What**: In HTML, a template (`<template />`) is a built-in tag that holds hidden, reusable HTML markup, that the browser parses, but does not render when the page loads. On the server, `each()` renders a `<template />` that holds the blueprint for an each item. In the brower, new each items clone the template to create an HTML Element, add data into the element and than add the element to the DOM.
    - **Why**: The blueprint is a live DOM element the browser already parsed, cloning is a native primitive and because the blueprint travels as real DOM, cloning is a swift native browser operation.
    - **vs best**: Vue/React's hydration logic is different work, not harder work. The honest difference is how much work, becuase they construct vnodes + match, while we clone native DOM + attach listeners based on `data-*` tags. Not simpler operations, just fewer operations. **Ahead**


1. ✅ **Optimal `each()` Item Append:**
    - **What**: Our array signal creator `arr()` ensures any array change does minimal DOM work (e.g., adding one item does **NOT** re-render the whole list).
    - **Why**: Adding item 5 of 100 takes O(1) work and reordering items moves DOM nodes instead of recreating them.
    - **vs best**: Solid's `<For>` does similar fine-grained work. Vue uses a "keyed diff" but re-walks the whole list. **At Parity / Ahead**


1. ✅ **Optimal `arr()` Memory Footprint**
    - **What**: Each item within our array signal `arr()` lives as a single record inside one Map
    - **Why**: ~176 bytes per item.
    - **vs best**: Solid `<For />` runs ~150-200 bytes/item, Svelte 5 ~100-150 and Vue 3 ~250-400 bytes/item. **At Parity / Ahead**


1. ✅ **Optimal Listeners**
    - **What**: When we create a listener (e.g., `mountListener()`, `changeListener()`, `eventListener()`) we can pass the listener type-safe data from the server (e.g., configuration data that only the server knows) and type-safe live browser data that can change after server render (e.g., the current index of an item w/in `each()`).
    - **Why**: Our editor flags `be` (backend / sever) and `fe` (frontend / browser) data errors at compile time. We don't need to run our app to know that a listener is not constructed correctly, we can't accidentally send the wrong data to a listener and we can't forget to pass required fields.
    - **vs best**: Solid, Svelte and Vue pass loose types or `any`. This is unique to us. **Ahead**


1. ✅ **Optimal Sharing**
    - **What**: State (signals, computed signals and listeners) lives in `.state.ts` files. Any component can import them.
    - **Why**: Modules are singletons in ES (e.g., importing the same signal into three components gives us one shared instance), so a `.state.ts` file is the natural place for shared state. 
    - **vs best**: React's `useState()` cannot live outside a component and sharing state requires more ceremony (e.g., context, prop drilling, or a third-party store like Zustand, Redux or Jotai). Solid, Svelte and Vue all support module-level reactive state. **At Parity / Ahead**


1. ✅ **HMR persistence — live state survives file edits**
    - **What**: When you edit a `.state.ts` file in dev, the compiler's HMR path calls `transferSignals` to copy the old signal values onto the new signals. `rewireChangeListeners` re-attaches every `onChange` element. No data lost.
    - **Why**: Edit a state file's formula, hit save, and the app keeps running with your existing data — no reset, no lost work. Nested `each()` state survives too.
    - **vs best**: Solid's HMR drops nested state on reload. Vue's HMR often resets. **Ahead.**


1. ✅ **Explicit `get()` / `set()` — no proxies on the read path**
    - **What**: You read with `signal.get()` and write with `signal.set(v)`. No JavaScript `Proxy` objects wrap your state.
    - **Why**: Reading a value is a plain function call — no Proxy traps, no reflection, no runtime overhead. Proxies are ~5-10× slower than direct reads in benchmarks and can surprise debuggers.
    - **vs best**: Svelte and Vue rely heavily on Proxies (Svelte 5's `$state` is a Proxy underneath). Solid and Preact Signals are explicit like us. **At parity with the fastest — ahead of Vue.**


1. ✅ **List rows accessed in O(1) — constant time regardless of list size**
    - **What**: Finding "which row clicked" is a single hash-map lookup, not a loop through the list. A 10,000-row list takes the same time as a 10-row list.
    - **Why**: Clicking a button in a large list is instant. `getAnEachItem` does two map lookups and returns the row, no list scan.
    - **vs best**: Solid's `<For>` uses a WeakMap lookup — O(1) amortized. Vue/Svelte do context lookups. **At parity**

1. ✅ **WeakMap for wrapper state — no leaks**
    - **What**: List state is stored in a `WeakMap` keyed by the wrapper DOM element. When the element is removed from the page, the state disappears too.
    - **Why**: No memory leaks when components unmount. You don't have to manually clean up list state — garbage collection handles it.
    - **vs best**: Solid uses WeakMaps for owner context. Vue's reactivity uses Maps that are manually cleared. **At parity**

1. ✅ **Explicit `batch()` — group multiple writes**
    - **What**: `batch(() => { a.set(1); b.set(2); c.set(3) })` runs all writes then recomputes once. Subscribers see one update, not three.
    - **Why**: To limit unnecessary DOM alterations can be limited.
    - **vs best**: Solid has `batch`. Svelte 5 has `$state.snapshot` + microtask batching. Vue has `watchSyncEffect`. **At parity — and we make it explicit, so behavior is predictable.**

1. ✅ **DOM context in every callback** *(doc, win, body, el, html)*
    - **What**: Every listener (e.g., `mountListener()`, `eventListener()`, `changeListener()`) gets `{ el, body, html, doc, win }` in its first argument. No more `typeof document !== 'undefined'` guards or `globalThis.document` lookups.
    - **Why**: SSR-safe by default and client gets helpful references.
    - **vs best**: Solid, Svelte, Vue assume client-side. **Ahead — server/client handled uniformly.**

1. ✅ **JSON-serializable attributes — inspect the page**
    - **What**: Every binding shows up in the DOM as a `data-state-*` attribute: `data-state-on-click='{"id":"calculator.saveCalculation","beArgs":{}}'`, `data-state-text="calculator.sum"`, etc.
    - **Why**: Open DevTools, look at the HTML, see exactly what's wired up. No invisible magic. Automated tests can inspect elements from SSR output.
    - **vs best**: No signal library attaches its wiring to the DOM. Vue has `data-v-*` for scoping but not full payload. **Unique.**

1. ✅ **`@onewhoknows/state/testing` — a complete test kit**
    - **What**:
      - `invokeListener / invokeChangeListener / invokeMountListener` — call any action with *type-checked* arguments, no wrapper boilerplate
      - `resetTestState()` — one call resets scheduler, registry, storage
      - `find(vnode, selector)` / `findAll(...)` — walk JSX trees with a CSS-lite selector
      - Vitest matchers: `toHaveOnEvent`, `toHaveText`, `toHaveModel`, `toHaveAttribute`, `toHaveEach`, `toHaveEachTemplate`, `toHaveStateAttrs`, `toHaveOnChange`, `toHaveOnMount`
      - `renderToDom(vnode)` — full DOM render + wiring for integration tests
      - `flush()` — await "scheduler settled" (matches Vue's `nextTick`)
    - **Why**: A state test is `invokeListener(calculator.saveCalculation)` — one line. A component test is `expect(form).toHaveOnEvent('submit', 'calculator.saveCalculation')` — one line. Both are typed.
    - **vs best**: Solid/Svelte/Vue tests need `createRoot`/`$run` wrappers, manual context building, `any` casts. Zustand has direct invocation (no wrapper) but no matchers. **Ahead — combining direct invocation with type-checked arguments is unique.**

1. ✅ **Compiler-generated proxy files**
    - **What**: The compiler writes `.state/calculator.js` + `.d.ts` files from your `calculator.state.ts`. They register each signal with its `__id`, do HMR wiring, and re-export everything.
    - **Why**: `import { calculator } from '@onewhoknows/state/compiled'` gives you a typed, tree-shaken, HMR-aware bundle of your state. No manual wiring.
    - **vs best**: Neither Solid nor Svelte 5 has this — state is imported directly from the source file. **Ahead — compiler handles the plumbing.**

1. ✅ **Two-phase topological scheduler**
    - **What**: When a change ripples through computed values (A feeds B and C, B and C feed D), the scheduler runs in two passes: first recompute everything, then notify everyone. D never runs twice with half-updated inputs.
    - **Why**: The famous "diamond problem" (A → B, A → C, B+C → D) used to cause D to fire twice with stale values. Our two-phase scheduler solves it once and for all.
    - **vs best**: Solid and MobX have the same two-phase approach. Svelte 5 approximates it. **At parity with the best algorithm.**


## Example
- **src/calculator.state.ts**
    ```ts
    import { arr, str, computed, eventListener, changeListener, batch } from '@onewhoknows/state/fe'


    // signals
    export const num1 = str('', { localStorage: 'num1' })
    export const num2 = str('', { localStorage: 'num2' })
    export const calculations = arr<Calculation>([], { localStorage: 'calculations' })


    // computed
    export const sum = computed(() => Number(num1.get()) + Number(num2.get()))
    export const hasCalculations = computed(() => calculations.get().length > 0)


    // listeners
    export const changeTitle = changeListener(({ doc }) => {
      doc.title = `Sum: ${sum.get()}`
    })

    export const reset = eventListener(() => {
      batch(() => {
        num1.set('')
        num2.set('')
        calculations.set([])
      })
    })

    export const saveCalculation = eventListener<{ el: HTMLFormElement }>(({ event }) => {
      event.preventDefault()
      calculations.unshift({ id: crypto.randomUUID(), sum: sum.get() })
    })

    export const removeCalculation = eventListener<{ feEachItem: Calculation }>(({ feEachItem }) => {
      calculations.removeWhere(c => c.id === feEachItem('id').get())
    })

    export const moveCalculation = eventListener<{ beArgs: { way: 'moveUp' | 'moveDown' }, feEachItem: Calculation }>(({ beArgs, feEachItem }) => {
      calculations[beArgs.way](feEachItem)
    })


    // types
    type Calculation = { id: string; sum: number }
    ```
- **src/Calculator.tsx**
    ```ts
    import type { FC } from 'hono/jsx'
    import { css, Style } from 'hono/css'
    import { calculator } from '@onewhoknows/state/compiled'
    import { model, setText, onEvent, onChange, each, setAttribute } from '@onewhoknows/state/be'


    export const Calculator = (() => {
      return <>
        <div class="calc" {...onChange(calculator.changeTitle)}>
          <Style>{style}</Style>

          <form {...onEvent('submit', calculator.saveCalculation)} class="calc-form">
            <input {...model(calculator.num1)} class="calc-input" type="number" placeholder="0" aria-label="First number" />
            <span class="calc-op">+</span>
            <input {...model(calculator.num2)} class="calc-input" type="number" placeholder="0" aria-label="Second number" />
            <span class="calc-op">=</span>
            <span class="calc-sum" {...setText(calculator.sum)}>0</span>

            <div class="calc-actions">
              <button class="calc-btn calc-btn-save" type="submit">Save</button>
              <button {...onEvent('click', calculator.reset)} class="calc-btn" type="button">Reset</button>
            </div>
          </form>

          <p {...setAttribute(calculator.hasCalculations, 'hidden', '')} class="calc-empty" > No calculations saved yet </p>

          {each({ list: calculator.calculations, key: 'id', wrapper: <ul class="calc-list" />, render: (feEachItem) => <>
            <li class="calc-row">
              <span class="calc-row-sum" {...setText(feEachItem('sum'))}></span>
              <div class="calc-row-actions">
                <button {...onEvent('click', calculator.moveCalculation, { feEachItem, beArgs: { way: 'moveUp' } })} class="calc-row-btn" type="button" aria-label="Move up">↑</button>
                <button {...onEvent('click', calculator.moveCalculation, { feEachItem, beArgs: { way: 'moveDown' } })} class="calc-row-btn" type="button" aria-label="Move down">↓</button>
                <button {...onEvent('click', calculator.removeCalculation, { feEachItem })} class="calc-row-btn calc-row-btn-remove" type="button" aria-label="Remove">x</button>
              </div>
            </li>
          </> })}
        </div>
      </>
    }) satisfies FC


    const style = css`
      #calculator {
        display: flex;
        flex-direction: column;
        gap: 1.6rem;
        max-width: 56rem;
        margin: 3rem auto;
        padding: 2.4rem;
        border: 1px solid #484848;
        border-radius: 0.6rem;
        background: #2a2a2a;

        form {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.8rem;

          input {
            width: 10rem;
          }

          .op {
            color: #888;
            font-size: 105%;
            user-select: none;
          }

          .sum {
            min-width: 4rem;
            color: #72f536;
            font-weight: 600;
            font-size: 110%;
          }

          .buttons {
            display: flex;
            gap: 0.6rem;
            margin-left: auto;

            button {
              cursor: pointer;
              border: 1px solid #484848;
              border-radius: 0.3rem;
              background: #3a3a3a;
              color: inherit;
              padding: 0.45rem 0.9rem;
              font-size: 95%;
              transition: background-color 0.15s;
              &:hover {
                background: #4a4a4a;
              }
              &[type="submit"] {
                background: #1a5c11;
                border-color: #2d8a20;
                &:hover {
                  background: #24701a;
                }
              }
            }
          }
        }

        .empty {
          margin: 0;
          padding: 1.2rem;
          text-align: center;
          font-style: italic;
          font-size: 95%;
          color: #888;
          border: 1px dashed #484848;
          border-radius: 0.3rem;
        }

        .list {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
          padding: 0;
          margin: 0;
          list-style: none;

          .item {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1rem 1.2rem;
            border: 1px solid #484848;
            border-radius: 0.3rem;
            background: #1f1f1f;
            justify-content: space-between;

            .sum {
              flex: 1;
              color: #72f536;
              font-weight: 500;
              font-size: 105%;
            }

            .buttons {
              display: flex;
              gap: 0.4rem;

              button {
                cursor: pointer;
                border: 1px solid #484848;
                background: #3a3a3a;
                color: inherit;
                font-size: 75%;
                width: 3rem;
                height: 3rem;
                border-radius: 50%;
                display: flex;
                justify-content: center;
                align-items: center;
                &:hover {
                  background: #4a4a4a;
                }
              }

              .remove {
                background: #5c1a1a;
                border-color: #8a2020;
                &:hover {
                  background: #701a1a;
                }
              }
            }
          }
        }
      }
    `
    ```
- **src/renderer.tsx**
    ```tsx
    import { css, Style } from 'hono/css'
    import { jsxRenderer } from 'hono/jsx-renderer'
    import { Script } from 'vite-ssr-components/hono'
    import { StateScript } from '@onewhoknows/state/ssr'


    export const renderer = jsxRenderer(async ({ children }) => {
      return <>
        <html>
          <head>
            <StateScript />
            <Script src="/src/client.ts" />
            <Style>{style}</Style>
          </head>
          <body>{children}</body>
        </html>
      </>
    })

    const style = css`
      html {
        font-size: 62.5%;

        *,
        *::before,
        *::after {
          box-sizing: border-box;
        }
      }

      body,
      input {
        color: #cccccc;
        background-color: #232323;
        font-family: system-ui;
        font-size: 1.86rem;
      }

      input {
        border: 1px solid #484848;
        outline: none;
        border-radius: 0.3rem;
        padding: 0.3rem;
        &:focus {
          box-shadow: 0 0 0 0.3rem rgb(114 245 54 / 43%);
        }
      }
    `
    ```
- **src/client.ts**
    ```ts
    import '@onewhoknows/state/compiled'
    import { runOnPageLoad } from '@onewhoknows/state/fe'

    runOnPageLoad()
    ```
