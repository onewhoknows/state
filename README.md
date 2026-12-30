# `State`

## Comparison

1. ✅ **Optimal Foundation (Signals):**
    - **What**: A Signal is an object, it stores data and it stores a list of subscribers to notify on data change.
    - **Why**: We chose signals as our foundation because this architecture helps us keep our updates as specific as possible, example: Change `person.name`, only the `<span>` showing the name updates and the `<span>` showing `person.email` is left alone.
    - **vs best**: Solid and Svelte have adopted signals but React's `useState()` stores state inside a component and re-runs the entire component on every change. **At Parity / Ahead**


1. ✅ **Optimal Hydration:**
    - **What**: HTML arrives to the Browser with `data-*` attributes embedded in the markup. The browser walks the DOM tree **ONCE** to place listeners onto the elements how the attributes request.
    - **Why**: No virtual DOM is ever created maintained or destroyed.
    - **vs best**: Svelte and Solid are both quick in this area, because all we do during hydration is bind listeners (e.g., `click`, `submit`, `scroll`) but React gets here with more ceremony required (i.e., build a Virtual DOM). **At Parity / Ahead**


1. ✅ **Optimal Factories:**
    - **What**:
        - `bool()` provides a signal w/ `flip()`
        - `obj()` provides a signal w/ `assign()`
        - `num()` provides a signal w/ `add()`, `sub()` and `clamp()`
        - `str()` provides a signal w/ `prepend()`, `append()`, `trim()`, etc.,
        - `arr()` provides a signal w/ `push()`, `unshift()`, `move()`, etc., 
    - **Why**: Type `myArr.` and discover everything a signal array can do. Same for strings, booleans, numbers and objects.
    - **vs best**: No one else categorizes signals by data type. **Unique / Ahead**


1. ✅ **Optimal Persistence (`localStorage` / `sessionStorage`):**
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


1. ✅ **Optimal `arr()` Memory Footprint:**
    - **What**: Each item within our array signal `arr()` lives as a single record inside one Map
    - **Why**: ~176 bytes per item.
    - **vs best**: Solid `<For />` runs ~150-200 bytes/item, Svelte 5 ~100-150 and Vue 3 ~250-400 bytes/item. **At Parity / Ahead**


1. ✅ **Optimal Listeners:**
    - **What**: When we create a listener (e.g., `mountListener()`, `changeListener()`, `eventListener()`) we can pass the listener type-safe data from the server (e.g., configuration data that only the server knows) and type-safe live browser data that can change after server render (e.g., the current index of an item w/in `each()`).
    - **Why**: Our editor flags `be` (backend / sever) and `fe` (frontend / browser) data errors at compile time. We don't need to run our app to know that a listener is not constructed correctly, we can't accidentally send the wrong data to a listener and we can't forget to pass required fields.
    - **vs best**: Solid, Svelte and Vue pass loose types or `any`. This is unique to us. **Ahead**


1. ✅ **Optimal Sharing:**
    - **What**: State (signals, computed signals and listeners) lives in `.state.ts` files. Any component can import them.
    - **Why**: Modules are singletons in ES (e.g., importing the same signal into three components gives us one shared instance), so a `.state.ts` file is the natural place for shared state. 
    - **vs best**: React's `useState()` cannot live outside a component and sharing state requires more ceremony (e.g., context, prop drilling, or a third-party store like Zustand, Redux or Jotai). Solid, Svelte and Vue all support module-level reactive state. **At Parity / Ahead**


1. ✅ **Optimal HMR:**
    - **What**: `HMR` (Hot Module Replacement) in Vite is a dev-server feature that updates elements within a file we just edited in the browser, without reloading the page. We align with this feature by ensuring all signal values are preserved during Vite's `HMR`.
    - **Why**: Development feels continuous, because we maintain state and `HMR` reloads are partial, optimal and swift.
    - **vs best**: Most frameworks' `HMR` is signal-level (i.e., the top-level values survive). Ours is record-level (i.e., every row of every list survives too). **Ahead**


1. ✅ **Optimal Testing:**
    - **What**: Component tests use the same type-safe signals, computed objects, and listeners that the app uses. `renderToDom()` mounts the component, binds listeners and provides the HTML the browser gets. Our helpers (e.g., `toHaveModel()`, `toHaveText()`, `toHaveHtml()`) assert against the HTML in one line, to help us ensure that signals, computed objects, and listeners are bound to the HTML how we expect. State file tests are just plain TypeScript (e.g., `num1.set('5'); expect(sum.get()).toBe(5)`) that calls functions and asserts values. The file looks like any other unit test we'd write for a helper function.
    - **Why**: In components we're not testing "did the component return the right vnode", we're testing "does clicking Save, add a calculation". Tests are behavioral, simple and readable. In `.state.ts` files, logic is the pure computation our app's rely on and because it's decoupled from components by design, we may test it in the fastest, most direct way possible.
    - **vs best**: React Testing Library pushes everyone toward behavioral tests only (no easy vnode check). Solid's tests require `createRoot()` even for shape checks. Most libraries force one mode but we provide the helpers and type-safety for both. **Ahead**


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
    - **vs best**: Solid has `batch`. Svelte 5 has `$state.snapshot` + microtask batching. Vue has `watchSyncEffect`. **At Parity**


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
    - **vs best**:
        - React Testing Library: `document.title` is a global. Every test that writes it needs `document.title = ''` in `beforeEach()`. Forgot the reset and we've gotta bug.
        - Solid: Same.
        - Svelte: Same.
        - Vue: Same.
        - With **State**, `makeDoc()` returns a new Document per call. Two tests each own their own `doc.title` and no beforeEach() is required. And our consistent API within each of our listeners is a lovely developer experience win, that ensures `fe` (frontend / browser) code stays off the `be` (backend / server) with no `isServer` conditions required. **Ahead**


1. ✅ **Optimal JSON-serializable HTML Attributes:**
    - **What**: Every binding shows up in the DOM as a `data-state-*` attribute (e.g., `data-state-on-click` to bind a click handler, `data-state-text` to sync the `textContent` of an element with a signal, etc.,)
    - **Why**: Open DevTools, look at the HTML and see exactly what state is bound. Makes unit tests super simple.
    - **vs best**: We are the only signal library that attaches all its wiring to the DOM. **Unique**


1. ✅ **Compiler-generated proxy files**
    - **What**: The Vite plugin reads `calculator.state.ts` and writes `.state/calculator.js` plus `.state/calculator.d.ts`. The `.js` file re-exports each source value with `__id: "calculator.<name>"`. This ID (e.g., `num1`) is stable and type-safe from the state file `export const num1 = str('')` to the component file `<input {...model(calculator.num1)} type="number" />` and is compiled to `<input data-state-model="calculator.num1" type="number" />`
    - **Why**: The `__id` gives us a unique, stable string reference per state file, which is the mechanism that makes the `data-state-*` attribute system possible.
    - **vs best**:
      - React: no IDs, no registry, state is imported by lexical reference.
      - Solid: `createSignal()` returns getter/setter pairs, no string addressing.
      - Svelte: `$state` in `.svelte.ts` is referenced by `import`.
      - We tag every individual export with a stable ID, which is what makes DOM-attribute-based reactivity possible, and easilly testable. **Ahead** 


## Example
- **src/calculator.state.ts**
    ```ts
    import { arr, str, batch, computed, eventListener, changeListener } from '@onewhoknows/state/fe'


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
- **src/calculator.state.test.ts**
    ```ts
    import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
    import { invokeListener, invokeChangeListener, makeDoc, makeSubmitContext, resetTestState } from '@onewhoknows/state/testing'
    import { num1, num2, calculations, sum, hasCalculations, changeTitle, reset, saveCalculation, removeCalculation, moveCalculation } from './calculator.state.ts'

    let uuidCounter = 0

    beforeEach(() => {
      resetTestState()
      num1.set('')
      num2.set('')
      calculations.set([])
      uuidCounter = 0
      vi.spyOn(crypto, 'randomUUID').mockImplementation(
        () => `uuid-${++uuidCounter}` as any,
      )
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })


    describe('num1 / num2 — signals', () => {
      it('start as empty strings', () => {
        expect(num1.get()).toBe('')
        expect(num2.get()).toBe('')
      })

      it('num1.set updates the value', () => {
        num1.set('5')
        expect(num1.get()).toBe('5')
      })

      it('num2.set updates the value', () => {
        num2.set('3')
        expect(num2.get()).toBe('3')
      })

      it('notifies subscribers on set', () => {
        const calls: string[] = []
        num1.subscribe(v => calls.push(v))
        num1.set('5')
        expect(calls).toEqual(['', '5'])
      })
    })


    describe('calculations — array signal', () => {
      it('starts empty', () => {
        expect(calculations.get()).toEqual([])
      })

      it('unshift adds to the front', () => {
        calculations.unshift({ id: 'a', sum: 1 })
        calculations.unshift({ id: 'b', sum: 2 })
        expect(calculations.get().map(c => c.id)).toEqual(['b', 'a'])
      })

      it('removeWhere removes matching items', () => {
        calculations.set([
          { id: 'a', sum: 1 },
          { id: 'b', sum: 2 },
          { id: 'c', sum: 3 },
        ])
        calculations.removeWhere(c => c.id === 'b')
        expect(calculations.get().map(c => c.id)).toEqual(['a', 'c'])
      })
    })


    describe('sum — computed', () => {
      it('is 0 when both inputs are empty', () => {
        expect(sum.get()).toBe(0)
      })

      it('adds num1 + num2', () => {
        num1.set('5')
        num2.set('3')
        expect(sum.get()).toBe(8)
      })

      it('handles negative values', () => {
        num1.set('-5')
        num2.set('3')
        expect(sum.get()).toBe(-2)
      })

      it('handles decimal values', () => {
        num1.set('1.5')
        num2.set('2.5')
        expect(sum.get()).toBe(4)
      })

      it('returns NaN for non-numeric input', () => {
        num1.set('abc')
        num2.set('1')
        expect(sum.get()).toBeNaN()
      })
    })


    describe('hasCalculations — computed', () => {
      it('is false for an empty list', () => {
        expect(hasCalculations.get()).toBe(false)
      })

      it('is true when calculations has items', () => {
        calculations.set([{ id: 'a', sum: 3 }])
        expect(hasCalculations.get()).toBe(true)
      })

      it('toggles as the list changes', () => {
        expect(hasCalculations.get()).toBe(false)
        calculations.set([{ id: 'a', sum: 3 }])
        expect(hasCalculations.get()).toBe(true)
        calculations.set([])
        expect(hasCalculations.get()).toBe(false)
      })
    })


    describe('changeTitle', () => {
      it('sets document.title to "Sum: 8" on first invoke (via makeDoc)', () => {
        num1.set('5')
        num2.set('3')
        const doc = makeDoc({ title: '' })

        invokeChangeListener(changeTitle, { doc })

        expect(doc.title).toBe('Sum: 8')
      })

      it('sets document.title to "Sum: 0" when sum is 0 (via makeDoc)', () => {
        const doc = makeDoc({ title: '' })

        invokeChangeListener(changeTitle, { doc })

        expect(doc.title).toBe('Sum: 0')
      })

      it('updates document.title when sum changes after wiring', () => {
        document.title = ''
        invokeChangeListener(changeTitle)

        expect(document.title).toBe('Sum: 0')

        num1.set('5')
        expect(document.title).toBe('Sum: 5')

        num2.set('3')
        expect(document.title).toBe('Sum: 8')

        num1.set('')
        expect(document.title).toBe('Sum: 3')
      })
    })


    describe('reset', () => {
      it('clears num1, num2, and calculations', () => {
        num1.set('5')
        num2.set('3')
        calculations.set([{ id: 'a', sum: 8 }])

        invokeListener(reset)

        expect(num1.get()).toBe('')
        expect(num2.get()).toBe('')
        expect(calculations.get()).toEqual([])
      })

      it('is a no-op when already empty', () => {
        invokeListener(reset)
        expect(num1.get()).toBe('')
        expect(num2.get()).toBe('')
        expect(calculations.get()).toEqual([])
      })
    })


    describe('saveCalculation', () => {
      it('calls preventDefault on the submit event', () => {
        const { event, preventDefault } = makeSubmitContext<HTMLFormElement>()

        invokeListener<HTMLFormElement>(saveCalculation, { event })

        expect(preventDefault).toHaveBeenCalledTimes(1)
      })

      it('pushes a calculation with the current sum', () => {
        num1.set('5')
        num2.set('3')
        const { event } = makeSubmitContext<HTMLFormElement>()

        invokeListener<HTMLFormElement>(saveCalculation, { event })

        expect(calculations.get()).toEqual([{ id: 'uuid-1', sum: 8 }])
      })

      it('unshifts — newest calculation goes to the front', () => {
        num1.set('1')
        num2.set('2')
        invokeListener<HTMLFormElement>(saveCalculation, {
          event: makeSubmitContext<HTMLFormElement>().event,
        })

        num1.set('3')
        num2.set('4')
        invokeListener<HTMLFormElement>(saveCalculation, {
          event: makeSubmitContext<HTMLFormElement>().event,
        })

        expect(calculations.get().map(c => c.id)).toEqual(['uuid-2', 'uuid-1'])
        expect(calculations.get().map(c => c.sum)).toEqual([7, 3])
      })

      it('does not modify num1 / num2 / sum', () => {
        num1.set('5')
        num2.set('3')
        const { event } = makeSubmitContext<HTMLFormElement>()

        invokeListener<HTMLFormElement>(saveCalculation, { event })

        expect(num1.get()).toBe('5')
        expect(num2.get()).toBe('3')
        expect(sum.get()).toBe(8)
      })

      it('pushes sum: 0 when inputs are empty', () => {
        const { event } = makeSubmitContext<HTMLFormElement>()

        invokeListener<HTMLFormElement>(saveCalculation, { event })

        expect(calculations.get()[0]).toEqual({ id: 'uuid-1', sum: 0 })
      })
    })


    describe('removeCalculation', () => {
      it('removes the calculation matching feEachItem id', () => {
        calculations.set([
          { id: 'a', sum: 3 },
          { id: 'b', sum: 5 },
          { id: 'c', sum: 7 },
        ])

        invokeListener(removeCalculation, {
          feEachItem: { id: 'b', sum: 5 },
          index: 1,
        })

        expect(calculations.get().map(c => c.id)).toEqual(['a', 'c'])
      })

      it('is a no-op when no calculation matches the id', () => {
        calculations.set([{ id: 'a', sum: 3 }])

        invokeListener(removeCalculation, {
          feEachItem: { id: 'missing', sum: 0 },
          index: 0,
        })

        expect(calculations.get()).toHaveLength(1)
        expect(calculations.get()[0]!.id).toBe('a')
      })

      it('handles an empty calculations list', () => {
        invokeListener(removeCalculation, {
          feEachItem: { id: 'a', sum: 3 },
          index: 0,
        })

        expect(calculations.get()).toEqual([])
      })
    })


    describe('moveCalculation', () => {
      it('moves up when beArgs.way is "moveUp"', () => {
        calculations.set([
          { id: 'a', sum: 3 },
          { id: 'b', sum: 5 },
        ])

        invokeListener(moveCalculation, {
          feEachItem: { id: 'b', sum: 5 },
          index: 1,
          beArgs: { way: 'moveUp' },
        })

        expect(calculations.get().map(c => c.id)).toEqual(['b', 'a'])
      })

      it('moves down when beArgs.way is "moveDown"', () => {
        calculations.set([
          { id: 'a', sum: 3 },
          { id: 'b', sum: 5 },
        ])

        invokeListener(moveCalculation, {
          feEachItem: { id: 'a', sum: 3 },
          index: 0,
          beArgs: { way: 'moveDown' },
        })

        expect(calculations.get().map(c => c.id)).toEqual(['b', 'a'])
      })

      it('moveUp at index 0 is a no-op (bounds clamp)', () => {
        calculations.set([
          { id: 'a', sum: 3 },
          { id: 'b', sum: 5 },
        ])

        invokeListener(moveCalculation, {
          feEachItem: { id: 'a', sum: 3 },
          index: 0,
          beArgs: { way: 'moveUp' },
        })

        expect(calculations.get().map(c => c.id)).toEqual(['a', 'b'])
      })

      it('moveDown at last index is a no-op (bounds clamp)', () => {
        calculations.set([
          { id: 'a', sum: 3 },
          { id: 'b', sum: 5 },
        ])

        invokeListener(moveCalculation, {
          feEachItem: { id: 'b', sum: 5 },
          index: 1,
          beArgs: { way: 'moveDown' },
        })

        expect(calculations.get().map(c => c.id)).toEqual(['a', 'b'])
      })

      it('moves across a mid-list position (moveUp from end)', () => {
        calculations.set([
          { id: 'a', sum: 1 },
          { id: 'b', sum: 2 },
          { id: 'c', sum: 3 },
        ])

        invokeListener(moveCalculation, {
          feEachItem: { id: 'c', sum: 3 },
          index: 2,
          beArgs: { way: 'moveUp' },
        })

        expect(calculations.get().map(c => c.id)).toEqual(['a', 'c', 'b'])
      })
    })
    ```
- **src/Calculator.tsx**
    ```ts
    import type { FC } from 'hono/jsx'
    import { css, Style } from 'hono/css'
    import { calculator } from '@onewhoknows/state/compiled'
    import { model, setText, onEvent, onChange, each, setAttribute } from '@onewhoknows/state/be'


    export const Calculator = (() => {
      return <>
        <div id="calculator" {...onChange(calculator.changeTitle)}>
          <Style>{style}</Style>

          <form {...onEvent('submit', calculator.saveCalculation)}>
            <input {...model(calculator.num1)} type="number" placeholder="0" aria-label="First number" />
            <span class="op">+</span>
            <input {...model(calculator.num2)} type="number" placeholder="0" aria-label="Second number" />
            <span class="op">=</span>
            <span class="sum" {...setText(calculator.sum)}>0</span>

            <div class="buttons">
              <button type="submit">Save</button>
              <button {...onEvent('click', calculator.reset)} type="button">Reset</button>
            </div>
          </form>

          <p {...setAttribute(calculator.hasCalculations, 'hidden', '')} class="empty">No calculations saved yet</p>

          {each({ list: calculator.calculations, key: 'id', wrapper: <ul class="list" />, render: (feEachItem) => <>
            <li class="item">
              <span class="sum" {...setText(feEachItem('sum'))}></span>
              <div class="buttons">
                <button {...onEvent('click', calculator.moveCalculation, { feEachItem, beArgs: { way: 'moveUp' } })} type="button" aria-label="Move up">↑</button>
                <button {...onEvent('click', calculator.moveCalculation, { feEachItem, beArgs: { way: 'moveDown' } })} type="button" aria-label="Move down">↓</button>
                <button {...onEvent('click', calculator.removeCalculation, { feEachItem })} class="danger" type="button" aria-label="Remove">x</button>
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
            color: #33ad21;
            font-weight: 600;
            font-size: 110%;
          }

          .buttons {
            display: flex;
            gap: 0.6rem;
            margin-left: auto;

            button {
              border-radius: 0.3rem;
              padding: 0.45rem 0.9rem;
              font-size: 95%;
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
              color: #33ad21;
              font-weight: 500;
              font-size: 105%;
            }

            .buttons {
              display: flex;
              gap: 0.4rem;

              button {
                font-size: 75%;
                width: 3rem;
                height: 3rem;
                border-radius: 50%;
                display: flex;
                justify-content: center;
                align-items: center;
              }
            }
          }
        }
      }
    `
    ```
- **src/Calculator.test.tsx**
    ```ts
    import '@onewhoknows/state/testing/vitest'
    import { Calculator } from './Calculator.tsx'
    import { register } from '@onewhoknows/state/fe'
    import { calculator } from '@onewhoknows/state/compiled'
    import { describe, it, expect, beforeEach, afterEach } from 'vitest'
    import { renderToDom, resetTestState, type RenderedDom, } from '@onewhoknows/state/testing'

    let rendered: RenderedDom | null = null

    beforeEach(() => {
      resetTestState()
      register(calculator)
      calculator.num1.set('')
      calculator.num2.set('')
      calculator.calculations.set([])
    })

    afterEach(() => {
      rendered?.cleanup()
      rendered = null
    })

    function mount(): HTMLElement {
      rendered = renderToDom(Calculator())
      return rendered.root
    }


    describe('Calculator — root structure', () => {
      it('the rendered root element IS #calculator itself (not just a wrapper containing it)', () => {
        const root = mount()
        const calculatorEl = root.firstElementChild
        expect(calculatorEl).not.toBeNull()
        expect(calculatorEl!.id).toBe('calculator')
        expect(calculatorEl!.matches('#calculator')).toBe(true)
        expect(calculatorEl!.parentElement).toBe(root)
      })

      it('#calculator has onChange wired to changeTitle', () => {
        const root = mount()
        const div = root.querySelector('#calculator')!
        expect(div).toHaveOnChange(calculator.changeTitle)
      })
    })


    describe('Calculator — form bindings', () => {
      it('form has onEvent for saveCalculation', () => {
        const root = mount()
        const form = root.querySelector('#calculator form')!
        expect(form).toHaveOnEvent('submit', calculator.saveCalculation)
      })

      it('form contains inputs, sum span, and buttons', () => {
        const root = mount()
        const form = root.querySelector('#calculator form')!
        expect(form.querySelectorAll('input')).toHaveLength(2)
        expect(form.querySelector('span.sum')).not.toBeNull()
        expect(form.querySelectorAll('button')).toHaveLength(2)
      })

      it('reset button has onEvent for reset action', () => {
        const root = mount()
        const buttons = root.querySelectorAll('#calculator form .buttons button')
        const resetBtn = Array.from(buttons).find(b => b.hasAttribute('data-state-on-click'))!
        expect(resetBtn).toBeDefined()
        expect(resetBtn).toHaveOnEvent('click', calculator.reset)
      })

      it('save button is a native submit (no onEvent)', () => {
        const root = mount()
        const saveBtn = root.querySelector('#calculator form button[type="submit"]')!
        expect(saveBtn).toBeDefined()
        expect(saveBtn.hasAttribute('data-state-on-click')).toBe(false)
      })
    })


    describe('Calculator — input model bindings', () => {
      it('first input binds to num1 via data-state-model', () => {
        const root = mount()
        const inputs = root.querySelectorAll('#calculator form input')
        expect(inputs).toHaveLength(2)
        expect(inputs[0]).toHaveModel(calculator.num1)
      })

      it('second input binds to num2 via data-state-model', () => {
        const root = mount()
        const inputs = root.querySelectorAll('#calculator form input')
        expect(inputs[1]).toHaveModel(calculator.num2)
      })

      it('inputs have type="number" and accessible labels', () => {
        const root = mount()
        const inputs = root.querySelectorAll('#calculator form input')
        expect(inputs[0]!.getAttribute('type')).toBe('number')
        expect(inputs[0]!.getAttribute('aria-label')).toBe('First number')
        expect(inputs[1]!.getAttribute('aria-label')).toBe('Second number')
      })
    })


    describe('Calculator — sum display', () => {
      it('span.sum binds to sum via setText', () => {
        const root = mount()
        const span = root.querySelector('span.sum')!
        expect(span).toHaveText(calculator.sum)
      })

      it('sum span has initial text "0"', () => {
        const root = mount()
        const span = root.querySelector('span.sum')!
        expect(span.textContent).toBe('0')
      })
    })


    describe('Calculator — empty state', () => {
      it('empty message has setAttribute for hasCalculations', () => {
        const root = mount()
        const p = root.querySelector('p.empty')!
        expect(p).toHaveAttribute({
          condition: calculator.hasCalculations,
          name: 'hidden',
          value: '',
        })
      })

      it('empty message shows fallback text', () => {
        const root = mount()
        const p = root.querySelector('#calculator .empty')!
        expect(p.textContent).toBe('No calculations saved yet')
      })
    })


    describe('Calculator — each wrapper', () => {
      it('ul.list binds to the calculations array', () => {
        const root = mount()
        const ul = root.querySelector('ul.list')!
        expect(ul).toHaveEach({
          list: calculator.calculations,
          key: 'id',
        })
      })

      it('ul.list contains a template for row cloning', () => {
        const root = mount()
        const ul = root.querySelector('ul.list')!
        expect(ul).toHaveEachTemplate()
      })

      it('with empty calculations, only the template row exists', () => {
        const root = mount()
        const rows = root.querySelectorAll('li.item')
        expect(rows).toHaveLength(1)
        expect(rows[0]!.getAttribute('data-each-item')).toBe('__KEY__')
      })
    })


    describe('Calculator — row button wiring', () => {
      it('template row buttons wire to row-scoped actions', () => {
        const root = mount()
        const buttons = root.querySelectorAll('#calculator .list .item .buttons button')
        expect(buttons).toHaveLength(3)

        expect(buttons[0]).toHaveOnEvent('click', {
          id: calculator.moveCalculation,
          beArgs: { way: 'moveUp' },
          feEachItem: true,
        })
        expect(buttons[1]).toHaveOnEvent('click', {
          id: calculator.moveCalculation,
          beArgs: { way: 'moveDown' },
          feEachItem: true,
        })
        expect(buttons[2]).toHaveOnEvent('click', {
          id: calculator.removeCalculation,
          feEachItem: true,
        })
      })

      it('row buttons have accessible aria-labels', () => {
        const root = mount()
        const buttons = root.querySelectorAll('#calculator .list .buttons button')
        expect(buttons[0]!.getAttribute('aria-label')).toBe('Move up')
        expect(buttons[1]!.getAttribute('aria-label')).toBe('Move down')
        expect(buttons[2]!.getAttribute('aria-label')).toBe('Remove')
      })
    })


    describe('Calculator — row behavior', () => {
      it('renders a row for each saved calculation with the correct sum', () => {
        calculator.calculations.set([
          { id: 'a', sum: 5 },
          { id: 'b', sum: 12 },
        ])
        const root = mount()

        const rows = root.querySelectorAll('#calculator .list .item')
        expect(rows).toHaveLength(3)  // 2 real + 1 template

        const realSums = Array.from(rows)
          .map(r => r.querySelector('.sum')?.textContent)
          .filter(t => t && t !== '')
        expect(realSums).toEqual(['5', '12'])
      })
    })


    describe('Calculator — interactions', () => {
      it('clicking Reset clears num1, num2, and calculations', () => {
        calculator.num1.set('5')
        calculator.num2.set('3')
        calculator.calculations.set([{ id: 'a', sum: 8 }])
        const root = mount()

        const resetBtn = Array.from(
          root.querySelectorAll<HTMLButtonElement>('#calculator form .buttons button'),
        ).find(b => b.hasAttribute('data-state-on-click'))!
        resetBtn.click()

        expect(calculator.num1.get()).toBe('')
        expect(calculator.num2.get()).toBe('')
        expect(calculator.calculations.get()).toEqual([])
      })

      it('submitting the form adds a calculation with the current sum', () => {
        calculator.num1.set('5')
        calculator.num2.set('3')
        const root = mount()

        const saveBtn = root.querySelector<HTMLButtonElement>(
          '#calculator form button[type="submit"]',
        )!

        saveBtn.click()

        expect(calculator.calculations.get()).toHaveLength(1)
        expect(calculator.calculations.get()[0]!.sum).toBe(8)
      })

      it('typing into the first input updates num1', () => {
        const root = mount()
        const input = root.querySelectorAll<HTMLInputElement>('#calculator form input')[0]!

        input.value = '42'
        input.dispatchEvent(new Event('input', { bubbles: true }))

        expect(calculator.num1.get()).toBe('42')
      })

      it('updating num1 and num2 updates the sum span text', () => {
        const root = mount()
        const sumSpan = root.querySelector('span.sum')!

        calculator.num1.set('10')
        calculator.num2.set('5')

        expect(sumSpan.textContent).toBe('15')
      })
    })
    ```
- **src/renderer.tsx**
    ```tsx
    import { css, Style } from 'hono/css'
    import { jsxRenderer } from 'hono/jsx-renderer'
    import { StateScript } from '@onewhoknows/state/ssr'
    import { Script, ViteClient } from 'vite-ssr-components/hono'


    export const renderer = jsxRenderer(async ({ children }) => {
      return <>
        <html>
          <head>
            <StateScript />
            <Script src="/src/client.ts" />
            <ViteClient />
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
        padding: 0.3rem 0.6rem;
        &:focus {
          box-shadow: 0 0 0 0.3rem rgb(114 245 54 / 43%);
        }
      }

      button {
        color: #fafafa;
        background-color: #272727;
        border: 1px solid #333333;
        outline: none;
        cursor: pointer;
        transition: all 0.18s;
        &:hover {
          background-color: #2e2e2e;
          box-shadow: 0px 10px 9px 1px rgba(0 ,0, 0, 0.33);
          transform: translateY(-0.2rem);
        }
        &:active {
          transform: translateY(0) scale(0.98);
          box-shadow: 0px 9px 3px 0 rgba(0 ,0, 0, 0.33);
        }
        &.danger {
          color: #ff6367;
          background-color: #401d1e;
          border-color: #48292a;
          &:hover {
            background-color: #592727;
          }
        }
        &[type="submit"] {
          background: #1a5c11;
          border-color: #126e05;
          &:hover {
            background-color: #24701a;
          }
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
- **vite.config.ts**
    ```ts
    import path from 'path'
    import { defineConfig } from 'vite'
    import { fileURLToPath } from 'url'
    import ssrPlugin from 'vite-ssr-components/plugin'
    import { cloudflare } from '@cloudflare/vite-plugin'
    import { statePlugin } from '@onewhoknows/state/vite'

    const __dirname = path.dirname(fileURLToPath(import.meta.url))

    export default defineConfig({
      plugins: [cloudflare(), ssrPlugin(), statePlugin()],
      build: {
        minify: true
      },
      resolve: {
        alias: {
          '@src': path.resolve(__dirname, 'src'),
          '@onewhoknows/state/compiled': path.resolve(__dirname, '.state/index'),
        },
      },
    })
    ```
- **tsconfig.json**
    ```ts
    {
      "include": [
        "src"
      ],
      "compilerOptions": {
        "target": "ESNext",
        "module": "ESNext",
        "moduleResolution": "Bundler",
        "strict": true,
        "noEmit": true,
        "skipLibCheck": true,
        "allowImportingTsExtensions": true,
        "verbatimModuleSyntax": true,
        "isolatedModules": true,
        "jsx": "react-jsx",
        "jsxImportSource": "hono/jsx",
        "types": [
          "vite/client",
          "node"
        ],
        "lib": [
          "ESNext",
          "DOM",
          "DOM.Iterable"
        ],
        "paths": {
          "@src/*": [
            "./src/*"
          ],
          "@onewhoknows/state/compiled": [
            "./.state/index"
          ]
        }
      }
    }
    ```
- **package.json**
    ```ts
    {
      "name": "calculator",
      "type": "module",
      "scripts": {
        "dev": "cf dev",
        "build": "cf build",
        "deploy": "cf deploy",
        "typecheck": "cf workers types && tsc"
      },
      "dependencies": {
        "hono": "^5.0.0"
      },
      "devDependencies": {
        "@cloudflare/vite-plugin": "^2.0.0",
        "@hono/cli": "^1.0.0",
        "@onewhoknows/scripts": "^1.0.0",
        "@onewhoknows/state": "^1.0.0",
        "@vitest/coverage-v8": "^5.0.0",
        "cf": "^1.0.0",
        "hono": "^5.0.0",
        "jsdom": "^31.0.0",
        "typescript": "^7.0.0",
        "vite": "^8.0.0",
        "vite-ssr-components": "^0.9.0",
        "vitest": "^5.0.0"
      }
    }
    ```
