export type StateKind = 'signal' | 'computed' | 'action';
export type StateKey = {
    key: string;
    kind: StateKind;
};
export type CompiledStateFile = {
    /** Absolute path to the source `.state.ts` file */
    filePath: string;
    /** Basename without `.state.ts` — e.g. `home` for `home.state.ts` */
    fileBase: string;
    /** Every discovered state export, in declaration order */
    keys: StateKey[];
};
export type CompileAllOptions = {
    /** Directory to search for `.state.ts` files, relative to `process.cwd()` */
    srcDir: string;
    /** Directory to write compiled proxies to (e.g. `.state`), relative to cwd */
    outDir: string;
    /** Directory names to skip during walk. Defaults to `['node_modules']`. */
    exclude?: string[];
};
export type CompileAllResult = {
    /** Every compiled source, in the order they were processed */
    files: CompiledStateFile[];
    /** Absolute path to the generated `.state/index.ts` barrel */
    indexPath: string;
};
//# sourceMappingURL=types.d.ts.map