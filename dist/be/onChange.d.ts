import type { Action, EventWith } from '../fe/types.ts';
import type { FormControl } from './types.ts';
export declare function onChange<E extends FormControl>(action: Action<[EventWith<E>]>): {
    'data-state-on-change': string;
};
//# sourceMappingURL=onChange.d.ts.map