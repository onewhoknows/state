# `@onewhoknows/state`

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
    - **vs best**: React — Testing Library `render(<Calculator />)`, then `fireEvent.submit(screen.getByRole('form'))`, then assert — ~15 lines, jsdom required. Solid — `render(() => <Calculator />) `+ `fireEvent.submit(screen.getByRole('form'))` — same. Svelte 5 — `render(Calculator)` + `fireEvent.submit(container.querySelector('form'))` — same but also requires @testing-library/svelte. We provide the same functionality w/ helpers to decrease the code required, no jsdom required (so the tests are fast b/c they run in pure node) **Ahead**


1. ✅ **Optional JSON-serializable HTML Attributes:**
    - **What**: Every binding shows up in the DOM as a `data-state-*` attribute (e.g., `data-state-on-click='{"id":"calculator.saveCalculation","beArgs":{}}'`, `data-state-text="calculator.sum"`)
    - **Why**: Open DevTools, look at the HTML and see exactly what state is bound. Makes unit tests super simple.
    - **vs best**: We are the only signal library that attaches its wiring to the DOM. **Unique**


1. ✅ **Compiler-generated proxy files**
    - **What**: Our Vite Plugin reads `calculator.state.ts` and writes `.state/calculator.js` + `.state/calculator.d.ts` which helps us do the type-safe bundle of our state via `import { calculator } from '@onewhoknows/state/compiled'`.
    - **Why**: ...
    - **vs best**: ...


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
