import type { Signal } from '../types.ts';
export type PersistInfo = {
    type: 'localStorage' | 'sessionStorage';
    key: string;
};
export type PersistConfig = {
    localStorage: string;
} | {
    sessionStorage: string;
};
export type PersistEntry = {
    signal: Signal<unknown>;
    initial: unknown;
};
//# sourceMappingURL=types.d.ts.map