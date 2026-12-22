import type { Action, EventWith } from '../fe/types.ts';
export declare function onClick<E extends HTMLElement>(action: Action<[EventWith<E>]>): {
    'data-state-on-click': string;
};
//# sourceMappingURL=onClick.d.ts.map