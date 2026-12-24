import type { Signal, SignalOptions } from '../types.ts';
/**
 * Create a reactive signal.
 *
 * @param initial Initial value. Must be JSON-serializable for SSR.
 * @param options Persistence: `{ localStorage: 'key' }` or `{ sessionStorage: 'key' }`.
 *
 * ## DOM-derived initial values
 *
 * For a signal whose initial value comes from the DOM (theme, width,
 * prefers-reduced-motion, etc.), use `mountListener`:
 *
 * ```typescript
 * export const theme = signal('light')
 *
 * export const initTheme = mountListener(({ doc }) => {
 *   theme.set(doc.documentElement.dataset.theme ?? 'light')
 * })
 * ```
 *
 * ```tsx
 * <html {...onMount(theme.initTheme)}>
 * ```
 *
 * `'light'` renders on the server. `initTheme` overrides with the actual
 * DOM value on the client. SSR-safe, explicit, no new API.
 *
 * ## Why not `signal(factory)`
 *
 * `signal(() => 42)` is ambiguous — is the value the function, or the
 * result of calling it? TypeScript can't disambiguate. A separate
 * `signal.lazy(fn, ssrFallback)` API would solve this but also needs
 * decisions about SSR/hydrate ordering (does the server serialize the
 * fallback, or the lazy-computed value?). Not worth the complexity for
 * the common case — `mountListener` handles it with existing primitives.
 */
export declare function signal<T>(initial: T, options?: SignalOptions): Signal<T>;
//# sourceMappingURL=signal.d.ts.map