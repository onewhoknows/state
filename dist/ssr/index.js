import {
  entries
} from "../chunk-FBLS2P3W.js";

// src/ssr/serialize.ts
function serializeState(overrides) {
  const data = {};
  for (const [id, value] of entries()) {
    if (value.__kind === "signal") {
      data[id] = value.get();
    }
  }
  return { ...data, ...overrides };
}
function stateToJSON(overrides) {
  const json = JSON.stringify(serializeState(overrides));
  return json.replace(/</g, "\\u003c");
}

// src/ssr/StateScript.tsx
import { jsx } from "hono/jsx/jsx-runtime";
var StateScript = ({ overrides }) => /* @__PURE__ */ jsx(
  "script",
  {
    id: "onewhoknows-state",
    type: "application/json",
    dangerouslySetInnerHTML: { __html: stateToJSON(overrides) }
  }
);
export {
  StateScript,
  serializeState,
  stateToJSON
};
