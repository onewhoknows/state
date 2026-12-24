import type { Signal, Computed, EachField } from '../fe/types.ts';
export declare function setAttribute(condition: Signal<boolean> | Computed<boolean> | EachField<boolean>, name: string, value: string): {
    'data-state-attribute': string;
};
export declare function setAttribute(condition: Signal<boolean> | Computed<boolean> | EachField<boolean>, name: string, value: Signal<string> | Computed<string> | EachField<string>): {
    'data-state-attribute': string;
};
//# sourceMappingURL=setAttribute.d.ts.map