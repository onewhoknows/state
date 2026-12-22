import type { Signal } from './types';
export type PersistInfo = {
    type: 'localStorage' | 'sessionStorage';
    key: string;
};
export type PersistConfig = {
    localStorage: string;
} | {
    sessionStorage: string;
};
export declare function createPersist(config: PersistConfig): PersistInfo;
export declare function readPersist(info: PersistInfo): unknown;
export declare function writePersist(info: PersistInfo, value: unknown): void;
export declare function registerPersistKey(key: string, signal: Signal<unknown>, initial: unknown): void;
export declare function startStorageSync(): void;
//# sourceMappingURL=persist.d.ts.map