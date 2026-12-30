# `@onewhoknows/state`


[![Coverage](vitest/badge.svg)]()


## ❤️ [Hono's](https://hono.dev/) Optimal State Library!

### Fundamentals:
1. **Signals:**
    - A signal is a value that announces when it changes
        1. Change `person.name`
        1. Only the `<span/>` with `person.name` updates
        1. The `<span/>` with `person.email` is left alone
    - Signals sync values between files and components with ease
    - Signals sync values **between** browser tabs and post browser **restart** with ease, example:
        - `export const todos = arr([], { localStorage: 'todos' })`
        - We support `sessionStorage` and `localStorage` natively
    - Define signals based on their data type:
        - `bool()` provides a **boolean** signal w/ `flip()`
        - `obj()` provides an **object** signal w/ `assign()`
        - `num()` provides a **number** signal w/ `add()`, `sub()` and `clamp()`
        - `str()` provides a **string** signal w/ `prepend()`, `append()`, `trim()`, etc.,
        - `arr()` provides an **array** signal w/ `push()`, `unshift()`, `move()`, etc.,
    - Compute their values based on one to many signals:
        - `const sum = computed(() => num1.get() + num2.get())`
1. **Listeners:**
    - Listeners are functions that run when something happens
        - `mountListener()`: Run on element mount
        - `changeListener()`: Run on signal change
        - `eventListener()`: Run on event (e.g., `click`, `scroll`, `submit`)
    - Every listeners receives `{ el, doc, win, body, html }`
    - TypeScript knows every listener's `be` (backend / server) and `fe` (frontend / browser) props at compile time, so errors are announced in our editor
1. **HMR:**
    - `HMR` (Hot Module Replacement) in [Vite](https://vite.dev/) is a dev-server feature that updates elements within a file we just edited in the browser, without reloading the page
    - We align with this feature by ensuring all signal values are preserved during Vite's `HMR`
1. **Lists:**
    - Render with **Hono** on the `be` (backend / server)
    - Update with **State** on the `fe` (frontend / browser)
    - New rows `template.clone()` a native browser `<template />`
    - 10-50× faster then building from a virtual node (what everyone else does), because `<template/>` is compiled by the browser once and `.clone()` runs compiled native C++
1. **Hydration:**
    - Hydration is the process of attaching event listeners to HTML (e.g., `click`, `submit`, `scroll`)
    - We walk the DOM tree **ONCE** to place listeners onto elements with `data-state-*` attributes.
    - React hydrates and builds it's virtual DOM (JavaScript objects that describe the UI) simultaneously, so it takes longer for them to hydrate.
    - If someone clicks a button before its listener has been attached because hydration is slow then that click will be a no-op and they'll think our site is broken.
    - Hydration must be as swift and optimal as possible.
1. **Testing:**
    - Component tests use the same type-safe signals, computed objects, and listeners that the app's use
    - `renderToDom()` mounts the component, binds listeners and provides the HTML the browser gets
    - Our helpers (e.g., `toHaveModel()`, `toHaveText()`, `toHaveHtml()`) assert against the HTML in one line, to help us ensure that signals, computed objects, and listeners are bound to the HTML how we expect


## General
- [Comparison](./src/docs/general/comparison.md)
- [Getting Started](./src/docs/general/gettingStarted.md)


## `@onewhoknows/state/fe`
- [`arr(initial?, options?)`](./src/docs/fe/arr.md)
- [`ArraySignal<T>`](./src/docs/fe/ArraySignal.md)
- [`Signal<T[]>`](./src/docs/fe/Signal.md)


## `@onewhoknows/state/be`
- [`each(config)`](./src/docs/be/each.md)
