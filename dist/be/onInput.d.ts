import type { Action, EventWith } from '../fe/types.ts';
import type { FormControl } from './types.ts';
export declare function onInput<E extends FormControl>(action: Action<[EventWith<E>]>): {
    'data-state-on-input': string;
};
//# sourceMappingURL=onInput.d.ts.map