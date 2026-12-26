import type { Signal, Computed, EachField, PropSignal } from '../types.ts';
type BooleanSource = Signal<boolean> | Computed<boolean> | EachField<boolean> | PropSignal<boolean>;
type StringSource = Signal<string> | Computed<string> | EachField<string> | PropSignal<string>;
export declare function setAttribute(condition: BooleanSource, name: string, value: string): {
    'data-state-attribute': string;
};
export declare function setAttribute(condition: BooleanSource, name: string, value: StringSource): {
    'data-state-attribute': string;
};
export {};
//# sourceMappingURL=setAttribute.d.ts.map