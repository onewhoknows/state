import type { EventWith } from '../types.ts';
/**
 * Build a spy-friendly `EventWith<E>`. `preventDefault` / `stopPropagation`
 * default to no-ops — pass your own to spy. `target` / `currentTarget` can
 * be set for listeners that inspect them.
 */
export declare function makeEvent<E extends Element = Element>(type?: string, overrides?: {
    preventDefault?: () => void;
    stopPropagation?: () => void;
    target?: E;
    currentTarget?: E;
}): EventWith<E>;
//# sourceMappingURL=makeEvent.d.ts.map