import type { EventWith } from '../types.ts'

/**
 * Build a spy-friendly `EventWith<E>`. `preventDefault` / `stopPropagation`
 * default to no-ops — pass your own to spy. `target` / `currentTarget` can
 * be set for listeners that inspect them.
 */
export function makeEvent<E extends Element = Element>(
  type: string = 'click',
  overrides?: {
    preventDefault?: () => void
    stopPropagation?: () => void
    target?: E
    currentTarget?: E
  },
): EventWith<E> {
  const event = new Event(type) as EventWith<E>
  if (overrides?.preventDefault) event.preventDefault = overrides.preventDefault
  if (overrides?.stopPropagation) event.stopPropagation = overrides.stopPropagation
  if (overrides?.target !== undefined) {
    Object.defineProperty(event, 'target', { value: overrides.target, configurable: true })
  }
  if (overrides?.currentTarget !== undefined) {
    Object.defineProperty(event, 'currentTarget', { value: overrides.currentTarget, configurable: true })
  }
  return event
}
