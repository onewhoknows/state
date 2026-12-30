

# Comparison

1. ✅ **Optimal Foundation (Signals):**
    - **What**: A signal is a value that announces when it changes
    - **Why**: We chose signals as our foundation because they helps us keep our updates as specific as possible, example:
        1. Change `person.name`
        1. Only the `<span/>` with `person.name` updates
        1. The `<span/>` with `person.email` is left alone
    - **Comparison**: Solid and Svelte have adopted signals but React's `useState()` stores state inside a component and re-runs the entire component on every change. **At Parity / Ahead**


1. ✅ **Optimal Hydration:**
    - **What**: Hydration is the process of attaching event listeners to HTML (e.g., `click`, `submit`, `scroll`) . **`State`** walks the DOM tree **ONCE** to place listeners onto elements with `data-state-*` attributes.
    - **Why**: If someone clicks a button before its listener has been attached because hydration is slow then that click will be a no-op and they'll think our site is broken. Hydration must be as swift and optimal as possible.
    - **Comparison**: Svelte and Solid both hydrate quickly because all they do during hydration is bind listeners. React hydrates and builds it's virtual DOM (JavaScript objects that describe the UI) simultaneously, so it takes longer for them to hydrate. **At Parity / Ahead**


1. ✅ **Optimal Factories:**
    - **What**:
        - `bool()` provides a **boolean** signal w/ `flip()`
        - `obj()` provides an **object** signal w/ `assign()`
        - `num()` provides a **number** signal w/ `add()`, `sub()` and `clamp()`
        - `str()` provides a **string** signal w/ `prepend()`, `append()`, `trim()`, etc.,
        - `arr()` provides an **array** signal w/ `push()`, `unshift()`, `move()`, etc.,
    - **Why**: Type `myArr.` and discover everything a signal array can do. Same for strings, booleans, numbers and objects.
    - **Comparison**: No one else categorizes signals by data type. **Unique / Ahead**


1. ✅ **Optimal Persistence (`localStorage` / `sessionStorage`):**
    - **What**: All signal factories (e.g., `const foo = str('bar', { localStorage: 'foo' })`) support initial values loading from storage with write persistance.
    - **Why**: No separate `persist()` call or `useLocalStorage` hook required. The `localStorage` option lets us persist through browser refresh, through browser restart and sync data between browser tabs, just by writing and reading data to a local storage key by specifying `{ localStorage: <key> }`.
    - **Comparison**: Nuxt has the comparable `useLocalState()`, Svelte requires custom code and so does Solid. **At Parity / Ahead**


1. ✅ **Optimal `each()` Item Creation:**
    - **What**: In HTML, a template (`<template />`) is a built-in tag that holds hidden, reusable HTML markup, that the browser parses, but does not render when the page loads. On the server, `each()` renders a `<template />` that holds the blueprint for an each item. In the brower, new each items clone the template to create an HTML Element, add data into the element and than add the element to the DOM.
    - **Why**: The blueprint is a live DOM element the browser already parsed, cloning is a native primitive and because the blueprint travels as real DOM, cloning is a swift native browser operation.
    - **Comparison**: Vue/React's hydration logic is different work, not harder work. The honest difference is how much work, becuase they construct vnodes + match, while we clone native DOM + attach listeners based on `data-*` tags. Not simpler operations, just fewer operations. **Ahead**


1. ✅ **Optimal `each()` Item Append:**
    - **What**: Our array signal creator `arr()` ensures any array change does minimal DOM work (e.g., adding one item does **NOT** re-render the whole list).
    - **Why**: Adding item 5 of 100 takes O(1) work and reordering items moves DOM nodes instead of recreating them.
    - **Comparison**: Solid's `<For>` does similar fine-grained work. Vue uses a "keyed diff" but re-walks the whole list. **At Parity / Ahead**


1. ✅ **Optimal `arr()` Memory Footprint:**
    - **What**: Each item within our array signal `arr()` lives as a single record inside one Map
    - **Why**: ~176 bytes per item.
    - **Comparison**: Solid `<For />` runs ~150-200 bytes/item, Svelte 5 ~100-150 and Vue 3 ~250-400 bytes/item. **At Parity / Ahead**


1. ✅ **Optimal Listeners:**
    - **What**: When we create a listener (e.g., `mountListener()`, `changeListener()`, `eventListener()`) we can pass the listener type-safe data from the server (e.g., configuration data that only the server knows) and type-safe live browser data that can change after server render (e.g., the current index of an item w/in `each()`).
    - **Why**: Our editor flags `be` (backend / sever) and `fe` (frontend / browser) data errors at compile time. We don't need to run our app to know that a listener is not constructed correctly, we can't accidentally send the wrong data to a listener and we can't forget to pass required fields.
    - **Comparison**: Solid, Svelte and Vue pass loose types or `any`. This is unique to us. **Ahead**


1. ✅ **Optimal Sharing:**
    - **What**: State (signals, computed signals and listeners) lives in `.state.ts` files. Any component can import them.
    - **Why**: Modules are singletons in ES (e.g., importing the same signal into three components gives us one shared instance), so a `.state.ts` file is the natural place for shared state. 
    - **Comparison**: React's `useState()` cannot live outside a component and sharing state requires more ceremony (e.g., context, prop drilling, or a third-party store like Zustand, Redux or Jotai). Solid, Svelte and Vue all support module-level reactive state. **At Parity / Ahead**


1. ✅ **Optimal HMR:**
    - **What**: `HMR` (Hot Module Replacement) in Vite is a dev-server feature that updates elements within a file we just edited in the browser, without reloading the page. We align with this feature by ensuring all signal values are preserved during Vite's `HMR`.
    - **Why**: Development feels continuous, because we maintain state and `HMR` reloads are partial, optimal and swift.
    - **Comparison**: Most frameworks' `HMR` is signal-level (i.e., the top-level values survive). Ours is record-level (i.e., every row of every list survives too). **Ahead**


1. ✅ **Optimal Testing:**
    - **What**: Component tests use the same type-safe signals, computed objects, and listeners that the app uses. `renderToDom()` mounts the component, binds listeners and provides the HTML the browser gets. Our helpers (e.g., `toHaveModel()`, `toHaveText()`, `toHaveHtml()`) assert against the HTML in one line, to help us ensure that signals, computed objects, and listeners are bound to the HTML how we expect. State file tests are just plain TypeScript (e.g., `num1.set('5'); expect(sum.get()).toBe(5)`) that calls functions and asserts values. The file looks like any other unit test we'd write for a helper function.
    - **Why**: In components we're not testing "did the component return the right vnode", we're testing "does clicking Save, add a calculation". Tests are behavioral, simple and readable. In `.state.ts` files, logic is the pure computation our app's rely on and because it's decoupled from components by design, we may test it in the fastest, most direct way possible.
    - **Comparison**: React Testing Library pushes everyone toward behavioral tests only (no easy vnode check). Solid's tests require `createRoot()` even for shape checks. Most libraries force one mode but we provide the helpers and type-safety for both. **Ahead**


1. ✅ **Optimal Group Writes:**
    - **What**: `batch()` runs all writes, then recomputes once. Example:
      ```ts
      // Setup
      const a = num(0)
      const b = num(0)
      const sum = computed(() => a.get() + b.get())
      sum.subscribe((v) => console.log('sum →', v))

      // Without batch
      a.set(3)   // sum recomputes: 3 + 0 = 3 → subscriber logs "sum → 3"
      b.set(6)   // sum recomputes: 3 + 6 = 9 → subscriber logs "sum → 9"

      // With batch
      batch(() => { // sum recomputes: 3 + 6 = 9 → subscriber logs "sum → 9" once
        a.set(3)
        b.set(6)
      })
      ```
    - **Why**: To limit unnecessary DOM alterations.
    - **Comparison**: Solid has `batch`. Svelte 5 has `$state.snapshot` + microtask batching. Vue has `watchSyncEffect`. **At Parity**


1. ✅ **Optimal Listener Arguments:**
    - **What**: Every listener (e.g., `mountListener()`, `eventListener()`, `changeListener()`) gets `{ el, win, doc, html, body }` in its first argument.    
        - `el` is the specific DOM element the listener is attached to
        - `win` is the browser's `window`
        - `doc` is browser's `document`
        - `html` is the DOM's `html` element
        - `body` is the DOM's `body` element
    - **Why**: Testing `update document.title when sum changes`:
      ```ts
      // src/calculator.state.ts

      export const changeTitle = changeListener(({ doc }) => { // on signal change => update the document title
        doc.title = `Sum: ${sum.get()}`
      })


      // src/calculator.state.test.ts

      import { describe, it, expect, beforeEach } from 'vitest'
      import { num1, num2, changeTitle, } from './calculator.state.ts'
      import { invokeChangeListener, makeDoc, resetTestState, } from '@onewhoknows/state/testing'

      beforeEach(() => {
        resetTestState()
        num1.set('')
        num2.set('')
      })

      describe('changeTitle', () => {
        it('updates document.title when sum changes', () => { // Pure node, no jsdom and no document global
          const doc = makeDoc({ title: '' })

          invokeChangeListener(changeTitle, { doc })
          expect(doc.title).toBe('Sum: 0')

          num1.set(6)
          expect(doc.title).toBe('Sum: 6')

          num2.set(9)
          expect(doc.title).toBe('Sum: 15')
        })
      })
      ```
    - **Comparison**:
        - React Testing Library: `document.title` is a global. Every test that writes it needs `document.title = ''` in `beforeEach()`. Forgot the reset and we've gotta bug.
        - Solid: Same.
        - Svelte: Same.
        - Vue: Same.
        - With **State**, `makeDoc()` returns a new Document per call. Two tests each own their own `doc.title` and no beforeEach() is required. And our consistent API within each of our listeners is a lovely developer experience win, that ensures `fe` (frontend / browser) code stays off the `be` (backend / server) with no `isServer` conditions required. **Ahead**


1. ✅ **Optimal JSON-serializable HTML Attributes:**
    - **What**: Every binding shows up in the DOM as a `data-state-*` attribute (e.g., `data-state-on-click` to bind a click handler, `data-state-text` to sync the `textContent` of an element with a signal, etc.,)
    - **Why**: Open DevTools, look at the HTML and see exactly what state is bound. Makes unit tests super simple.
    - **Comparison**: We are the only signal library that attaches all its wiring to the DOM. **Unique**


1. ✅ **Compiler-generated proxy files**
    - **What**: The Vite plugin reads `calculator.state.ts` and writes `.state/calculator.js` plus `.state/calculator.d.ts`. The `.js` file re-exports each source value with `__id: "calculator.<name>"`. This ID (e.g., `num1`) is stable and type-safe from the state file `export const num1 = str('')` to the component file `<input {...model(calculator.num1)} type="number" />` and is compiled to `<input data-state-model="calculator.num1" type="number" />`
    - **Why**: The `__id` gives us a unique, stable string reference per state file, which is the mechanism that makes the `data-state-*` attribute system possible.
    - **Comparison**:
      - React: no IDs, no registry, state is imported by lexical reference.
      - Solid: `createSignal()` returns getter/setter pairs, no string addressing.
      - Svelte: `$state` in `.svelte.ts` is referenced by `import`.
      - We tag every individual export with a stable ID, which is what makes DOM-attribute-based reactivity possible, and easilly testable. **Ahead** 
