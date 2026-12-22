import type { Action, EventWith } from '../fe/types.ts';
export declare function onSubmit<E extends HTMLFormElement>(action: Action<[EventWith<E>]>): {
    'data-state-on-submit': string;
};
//# sourceMappingURL=onSubmit.d.ts.map