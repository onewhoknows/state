// src/be/parseEachFieldId.ts
var EACH_FIELD_PREFIX = "__each-item__:";
function parseEachFieldId(id) {
  if (!id.startsWith(EACH_FIELD_PREFIX)) return null;
  const rest = id.slice(EACH_FIELD_PREFIX.length);
  const lastColon = rest.lastIndexOf(":");
  if (lastColon === -1) return null;
  const keyValue = rest.slice(0, lastColon);
  const field = rest.slice(lastColon + 1);
  if (!keyValue || !field) return null;
  return { keyValue, field };
}
function isEachItemFieldId(id) {
  return id.startsWith(EACH_FIELD_PREFIX);
}

// src/fe/isStateValue.ts
function isStateValue(val) {
  return val !== null && (typeof val === "object" || typeof val === "function");
}

// src/be/ids.ts
function getId(x, bindingName) {
  if (isStateValue(x) && "__id" in x && typeof x.__id === "string") {
    return x.__id;
  }
  throw new Error(
    `@onewhoknows/state/${bindingName}: expected a value from @onewhoknows/state/compiled (a signal, computed, or action with an __id). Got ${typeof x}. This usually means you're passing a raw value from your .state.ts file \u2014 use the compiled proxy from '@onewhoknows/state/compiled' instead.`
  );
}

// src/be/makeEachItem.ts
function makeEachItem(keyValue, item, index) {
  const feEachItem = (key) => {
    if (key === void 0) return item;
    const field = {
      __kind: "eachField",
      __id: `__each-item__:${keyValue}:${String(key)}`,
      __eachItemKey: keyValue,
      __field: String(key),
      __index: index,
      get: () => item[key],
      untrack: () => item[key],
      subscribe: () => () => {
      }
    };
    return field;
  };
  Object.assign(feEachItem, {
    __kind: "feEachItem",
    __eachItemKey: keyValue,
    __index: index
  });
  return feEachItem;
}
function makeTemplateEachItem() {
  const feEachItem = (key) => {
    if (key === void 0) return void 0;
    const field = {
      __kind: "eachField",
      __id: `__each-item__:__KEY__:${String(key)}`,
      __eachItemKey: "__KEY__",
      __field: String(key),
      __index: -1,
      get: () => void 0,
      untrack: () => void 0,
      subscribe: () => () => {
      }
    };
    return field;
  };
  Object.assign(feEachItem, {
    __kind: "feEachItem",
    __eachItemKey: "__KEY__",
    __index: -1
  });
  return feEachItem;
}

// src/be/each/validateKeys.ts
var validated = /* @__PURE__ */ new WeakMap();
function validateKeys(items, keyField) {
  let keyFields = validated.get(items);
  if (keyFields?.has(keyField)) return;
  const seenKeys = /* @__PURE__ */ new Set();
  for (const item of items) {
    const keyVal = item[keyField];
    if (keyVal === void 0 || keyVal === null || keyVal === "") {
      throw new Error(
        `each: item is missing a value for key field "${keyField}". Every item must have a non-empty, non-null key value.`
      );
    }
    const keyStr = String(keyVal);
    if (seenKeys.has(keyStr)) {
      throw new Error(
        `each: duplicate key "${keyStr}" for field "${keyField}". Every item must have a unique key value.`
      );
    }
    seenKeys.add(keyStr);
  }
  if (!keyFields) {
    keyFields = /* @__PURE__ */ new Set();
    validated.set(items, keyFields);
  }
  keyFields.add(keyField);
}

// src/be/walkVnode.ts
import { Fragment } from "hono/jsx";
function isFragment(vnode) {
  if (vnode === null || vnode === void 0 || typeof vnode !== "object") return false;
  return vnode.tag === Fragment;
}
function isElement(vnode) {
  if (vnode === null || vnode === void 0 || typeof vnode !== "object") return false;
  return typeof vnode.tag === "string";
}
function walkTopLevelElements(vnode, fn) {
  if (Array.isArray(vnode)) {
    for (const child of vnode) walkTopLevelElements(child, fn);
    return;
  }
  if (isFragment(vnode)) {
    const children = vnode.children;
    if (Array.isArray(children)) {
      for (const child of children) walkTopLevelElements(child, fn);
    }
    return;
  }
  if (isElement(vnode)) {
    fn(vnode);
    return;
  }
}

// src/be/each/renderEachItem.ts
function renderEachItem(render, feEachItemAccessor, feEachItemKeyValue) {
  const vnode = render(feEachItemAccessor);
  let hasElement = false;
  walkTopLevelElements(vnode, (el) => {
    hasElement = true;
    el.props["data-each-item"] = feEachItemKeyValue;
  });
  if (!hasElement) {
    throw new Error(
      `each: render must return an element or fragment (got ${typeof vnode}). Bare text, component references, and null are not supported.`
    );
  }
  return vnode;
}

// src/be/each/buildWrapper.tsx
import { jsx } from "hono/jsx/jsx-runtime";
function buildWrapper(wrapper, listId, keyField, children, template) {
  let w;
  if (wrapper === void 0) w = /* @__PURE__ */ jsx("div", {});
  else {
    if (!isElement(wrapper)) {
      throw new Error(`each: wrapper must be an element (not a fragment or text). Got ${typeof wrapper}.`);
    }
    w = wrapper;
  }
  const existingChildren = Array.isArray(w.children) ? w.children : [];
  const allChildren = [...existingChildren, ...children, template];
  w.props["data-state-each"] = listId;
  w.props["data-state-key"] = keyField;
  w.props["children"] = allChildren;
  w.children = allChildren;
  return w;
}

// src/be/each/each.tsx
import { jsx as jsx2 } from "hono/jsx/jsx-runtime";
function each(config) {
  const { list, key, render, wrapper } = config;
  const listId = getId(list, "each");
  const keyField = String(key);
  const items = list.get();
  validateKeys(items, keyField);
  const eachItems = items.map((item, feIndex) => {
    const keyValue = item[keyField];
    return renderEachItem(
      render,
      makeEachItem(keyValue, item, feIndex),
      String(keyValue)
    );
  });
  const templateContent = renderEachItem(
    render,
    makeTemplateEachItem(),
    "__KEY__"
  );
  const template = /* @__PURE__ */ jsx2("template", { "data-each-template": "", children: templateContent });
  return buildWrapper(wrapper, listId, keyField, eachItems, template);
}

// src/be/model.ts
function model(signal) {
  return { "data-state-model": getId(signal, "model") };
}

// src/be/onChange.ts
function onChange(listener, config) {
  const payload = {
    id: getId(listener, "onChange")
  };
  if (config?.feEachItem !== void 0) payload.feEachItem = true;
  if (config?.beArgs && Object.keys(config.beArgs).length > 0) payload.beArgs = config.beArgs;
  return { "data-state-on-change": JSON.stringify(payload) };
}

// src/be/onEvent.ts
function onEvent(eventName, action, config) {
  const payload = {
    id: getId(action, "onEvent"),
    beArgs: config?.beArgs ?? {}
  };
  const opts = config?.options;
  if (opts !== void 0) {
    if (typeof opts === "boolean") {
      if (opts) payload.options = { capture: true };
    } else if (Object.keys(opts).length > 0) {
      payload.options = opts;
    }
  }
  if (config?.feEachItem !== void 0) {
    payload.feEachItem = true;
  }
  return { [`data-state-on-${eventName}`]: JSON.stringify(payload) };
}

// src/be/onMount.ts
function onMount(action, config) {
  const payload = {
    id: getId(action, "onMount"),
    beArgs: config?.beArgs ?? {}
  };
  if (config?.feEachItem !== void 0) {
    payload.feEachItem = true;
  }
  return { "data-state-on-mount": JSON.stringify(payload) };
}

// src/be/setAttribute.ts
function setAttribute(condition, name, value) {
  const condId = getId(condition, "setAttribute");
  if (typeof value === "string") {
    return {
      "data-state-attribute": JSON.stringify({ condition: condId, name, value })
    };
  }
  return {
    "data-state-attribute": JSON.stringify({
      condition: condId,
      name,
      valueSignal: getId(value, "setAttribute")
    })
  };
}

// src/be/setHtml.ts
function setHtml(source) {
  return { "data-state-html": getId(source, "setHtml") };
}

// src/be/setSignal.ts
function setSignal(signal, value) {
  const id = getId(signal, "setSignal");
  return {
    [`data-state-set-${id}`]: JSON.stringify(value)
  };
}

// src/be/setText.ts
function setText(source) {
  return { "data-state-text": getId(source, "setText") };
}
export {
  EACH_FIELD_PREFIX,
  each,
  isEachItemFieldId as isRowFieldId,
  model,
  onChange,
  onEvent,
  onMount,
  parseEachFieldId,
  setAttribute,
  setHtml,
  setSignal,
  setText
};
