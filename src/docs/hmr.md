## HMR & `mountListener`

`mountListener` callbacks run once when their element is wired — the right
place for **document-level click delegation** and **window-level events**
(`resize`, `scroll` on window, `visibilitychange`). They run at wire time,
not on every state change.

### What happens on HMR

When `.state.ts` changes via HMR, the compiled proxy re-executes but
`wireElement` does **not** re-run — the DOM element already has
`data-state-wired`. So the mount listener does **not** re-fire in the normal
HMR path. Existing listeners keep working.

### When re-attachment can happen

If you call `runOnPageLoad()` more than once in the same document — for
example after replacing a container's `innerHTML` — the mount listener runs
again. Any `addEventListener` in it would attach a **second** listener.

### The guard pattern

Guard attachment with a module-level flag:

```typescript
let started = false

export const install = mountListener(({ doc }) => {
  if (started) return
  started = true
  doc.addEventListener('click', handleGlobalClick)
})
