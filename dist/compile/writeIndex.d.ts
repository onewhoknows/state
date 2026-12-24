import type { CompiledStateFile } from '../types.ts';
export type WriteIndexOptions = {
    outDir: string;
    srcDir: string;
};
export declare function writeIndex(compiled: CompiledStateFile[], options: WriteIndexOptions): {
    path: string;
    content: string;
};
//# sourceMappingURL=writeIndex.d.ts.map