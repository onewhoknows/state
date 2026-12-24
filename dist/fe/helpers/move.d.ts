import type { Signal } from '../../types.ts';
export type MoveTarget = {
    direction: 'up' | 'down';
} | {
    to: number;
};
export declare function move<T>(list: Signal<T[]>, predicate: (item: T, index: number) => boolean, target: MoveTarget): void;
//# sourceMappingURL=move.d.ts.map