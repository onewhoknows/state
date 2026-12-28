import type { EachState } from '../types.ts';
export type { EachState, EachRecord, EachBinding } from '../types.ts';
export declare function setEachState(wrapper: Element, state: EachState): void;
export declare function getEachState(wrapper: Element): EachState | undefined;
export declare function registerEachBinding(state: EachState, keyValue: string, field: string, apply: (value: unknown) => void): void;
//# sourceMappingURL=eachState.d.ts.map