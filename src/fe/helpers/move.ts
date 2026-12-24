// src/fe/helpers/move.ts
//
// Move the first item matching `predicate` to a new position.
//
// Target — discriminated union on the props object:
//   { direction: 'up' }   — one position toward index 0
//   { direction: 'down' } — one position toward end
//   { to: N }             — absolute position (0-based). Negative counts from
//                           end (-1 = last). Out-of-bounds → no-op.
//
// Uses splice semantics — everything shifts to make room. Moving item from
// index 1 to index 3 in [a, b, c, d, e] gives [a, c, d, b, e] (b at index 3).
// This is what reorder UIs expect (e.g. "move to top" shifts everything down).
//
// Predicate is index-aware — same signature as Array.prototype.findIndex:
//   move(list, (item) => item.id === 'x', { direction: 'up' })  — find by field
//   move(list, (_, i) => i === 3, { to: 0 })                    — move by index
//
// No-op cases (subscribers not notified):
//   - predicate matches nothing
//   - direction: 'up' at index 0
//   - direction: 'down' at last index
//   - to: N where N === current index
//   - to: N where N is out of bounds (after negative adjustment)

import type { Signal } from '../../types.ts'

export type MoveTarget =
  | { direction: 'up' | 'down' }
  | { to: number }

export function move<T>(
  list: Signal<T[]>,
  predicate: (item: T, index: number) => boolean,
  target: MoveTarget,
): void {
  list.update(({ value }) => {
    const idx = value.findIndex(predicate)
    if (idx === -1) return value

    let targetIdx: number

    if ('direction' in target) {
      if (target.direction === 'up') {
        targetIdx = idx - 1
        if (targetIdx < 0) return value
      } else {
        targetIdx = idx + 1
        if (targetIdx >= value.length) return value
      }
    } else {
      targetIdx = target.to
      if (targetIdx < 0) targetIdx = value.length + targetIdx
      if (targetIdx < 0 || targetIdx >= value.length) return value
      if (targetIdx === idx) return value
    }

    const next = [...value]
    const [item] = next.splice(idx, 1)
    next.splice(targetIdx, 0, item!)
    return next
  })
}
