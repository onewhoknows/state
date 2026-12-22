import type { Signal, Computed } from '../fe/types.ts';
export declare function setAttribute(condition: Signal<boolean> | Computed<boolean>, name: string, value: string): {
    'data-state-attribute': string;
};
export declare function setAttribute(condition: Signal<boolean> | Computed<boolean>, name: string, value: Signal<string> | Computed<string>): {
    'data-state-attribute': string;
};
//# sourceMappingURL=setAttribute.d.ts.map