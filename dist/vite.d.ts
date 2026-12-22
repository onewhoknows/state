import type { Plugin } from 'vite';
export type StatePluginOptions = {
    /** Directory to scan for `.state.ts` files. Default: `src`. */
    srcDir?: string;
    /** Directory to write compiled proxies. Default: `.state`. */
    outDir?: string;
    /** Directory names to skip during the scan. Default: `['node_modules']`. */
    exclude?: string[];
};
export declare function state(options?: StatePluginOptions): Plugin;
//# sourceMappingURL=vite.d.ts.map