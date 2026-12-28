import {
  compileAll,
  compileIncremental
} from "../chunk-AXPXK4A6.js";
import "../chunk-OAA5BBVU.js";

// src/vite/statePlugin.ts
import path from "node:path";
function statePlugin(options = {}) {
  const srcDir = options.srcDir ?? "src";
  const outDir = options.outDir ?? ".state";
  const exclude = options.exclude;
  const run = () => compileAll({ srcDir, outDir, exclude });
  const runIncremental = (filePath) => compileIncremental(filePath, { srcDir, outDir, exclude });
  return {
    name: "@onewhoknows/state",
    enforce: "pre",
    config() {
      return {
        resolve: {
          alias: {
            "@onewhoknows/state/compiled": path.resolve(process.cwd(), outDir, "index.ts")
          }
        }
      };
    },
    async configResolved() {
      await run();
    },
    configureServer(server) {
      const handler = async (file) => {
        if (!file.endsWith(".state.ts")) return;
        await runIncremental(file);
      };
      server.watcher.on("add", handler);
      server.watcher.on("change", handler);
      server.watcher.on("unlink", handler);
    }
  };
}
export {
  statePlugin
};
