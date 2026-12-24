import type { CompiledStateFile } from '../types.ts';
export type WriteCompiledStateOptions = {
    outDir: string;
    srcDir: string;
};
export declare function writeCompiledState(compiled: CompiledStateFile, options: WriteCompiledStateOptions): {
    jsPath: string;
    dtsPath: string;
};
//# sourceMappingURL=writeCompiledState.d.ts.map