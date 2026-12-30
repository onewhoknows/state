
# Getting Started
- **Create Project**
    - `npm create hono@latest`
- **Install Dependencies**
    - `npm i @onewhoknows/state -D` ➡️ Required: Provides Vite `statePlugin`, helpful **State** types and helpful **State** functions
    - `npm i vite-ssr-components -D` ➡️ Required: Provides Vite `ssrPlugin` and the components `Script` and `ViteClient`
    - `npm i @onewhoknows/scripts -D` ➡️ Optional: Provides helpful scripts like `scripts git:push`, `scripts test:dev` and `scripts cf:align`
- **package.json**
    ```json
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
- **tsconfig.json**
    ```json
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
- **src/client.ts**
    ```ts
    import '@onewhoknows/state/compiled'
    import { runOnPageLoad } from '@onewhoknows/state/fe'

    runOnPageLoad()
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
            <StateScript /> { /* State Data as JSON */}
            <Script src="/src/client.ts" /> { /* State's On Page Load Function */}
            <ViteClient /> {/* HMR Support while in Development */}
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
- **src/calculator.state.ts** - 🚨 State files must end in `.state.ts`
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
      calculations.push({ id: crypto.randomUUID(), sum: sum.get() })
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
          flex-direction: column-reverse; /* let's us push onto the array signal rather then unshift, push is O(1), unshift is O(n) b/c all array index values update */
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
- **src/home.route.tsx**
    ```tsx
    import { Hono } from 'hono'
    import { Calculator } from '@src/Calculator'

    export default new Hono().get('/', (c) => {
      return c.render(<>
        <Calculator />
      </>)
    })
    ```
- **src/index.ts**
    ```ts
    import { Hono } from 'hono'
    import home from '@src/home.route'
    import { renderer } from '@src/renderer'

    const app = new Hono()
      .use(renderer)
      .route('/', home)

    export default app

    export type AppType = typeof app
    ```
- **/vitest/vitest.config.ts**
    ```ts
    import path from 'node:path'
    import { fileURLToPath } from 'node:url'
    import { defineConfig } from 'vitest/config'
    import { statePlugin } from '@onewhoknows/state/vite'


    const __dirname = path.dirname(fileURLToPath(import.meta.url))
    const webRoot = path.resolve(__dirname, '..')


    export default defineConfig({
      plugins: [statePlugin()],
      resolve: {
        alias: {
          '@src': path.resolve(webRoot, 'src'),
          '@onewhoknows/state/compiled': path.resolve(webRoot, '.state/index'),
        },
      },
      test: {
        coverage: {
          provider: 'v8',
          reporter: ['text', 'json-summary'],
          include: ['src/**/*.ts'],
          exclude: [
            'src/**/*.d.ts',
            'src/**/*.test.ts'
          ],
          thresholds: {
            lines: 100,
            statements: 100,
            functions: 100,
            branches: 100,
          },
        },
      },
    })
    ```
- **src/calculator.state.test.ts**
    ```ts
    import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
    import { invokeListener, invokeChangeListener, makeDoc, makeSubmitContext, resetTestState } from '@onewhoknows/state/testing'
    import { num1, num2, calculations, sum, hasCalculations, changeTitle, reset, saveCalculation, removeCalculation, moveCalculation } from '@src/calculator.state.ts'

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
- **src/Calculator.test.tsx**
    ```ts
    import '@onewhoknows/state/testing/vitest'
    import { Calculator } from '@src/Calculator.tsx'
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
- **Run Tests Swiftly:**
    - `npx scripts test:dev`
    - Requires `npm i @onewhoknows/scripts -D`
    - @ `package.json` > `scripts` section the `npx` prefix is not required
    - @ `bash terminal` the `npx` prefix is required
- **Create Test Badge:**
    - `npx scripts test:build`
    - Writes a `.svg` file locally that can be used in a README.md like this: `[![Coverage](vitest/badge.svg)]()`
    - Requires `npm i @onewhoknows/scripts -D`
    - @ `package.json` > `scripts` section the `npx` prefix is not required
    - @ `bash terminal` the `npx` prefix is required
- **Deploy to Cloudflare Workers on GitHub Push:**
    1. Update `package.json`
        ```json
        {
          "scripts": {
            "deploy": "scripts cf:deploy",
            "dev": "state build && cf dev",
            "typecheck": "scripts cf:typecheck",
            "git:push": "npm run build && scripts git:push",
            "build": "state build && scripts test:build && cf build"
          },
        }
        ```
    1. `npm run git:push -- "<commit_message>"`
        - Locally a git add, commit and push will only happen if a build (`npm run build`) completes
    1. [Sync Cloudflare with Github](https://developers.cloudflare.com/workers/ci-cd/builds/git-integration/github-integration/)
        - Cloudflare's Cloud will not deploy our app unless a build (`npm run build`) completes
