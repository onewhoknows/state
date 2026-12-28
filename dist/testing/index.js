import {
  domSettled,
  flushPersistWrites,
  getEachState,
  makeDomContext,
  resetBatch,
  resetStorageSync,
  state,
  wireTree
} from "../chunk-2ASEGYB5.js";
import {
  makeEachItem
} from "../chunk-O5IV23JC.js";
import {
  clearRegistry,
  signalsByKey
} from "../chunk-FBLS2P3W.js";
import {
  find,
  getEachConfig,
  getEachTemplate,
  getModel,
  getOnChange,
  getOnEvent,
  getOnMount,
  getSetAttribute,
  getSetHtml,
  getSetText,
  getStateAttrs,
  matchesChain,
  parseSelector,
  readAttr,
  walkVnode
} from "../chunk-PLSWBVXE.js";

// src/testing/makeEvent.ts
function makeEvent(type = "click", overrides) {
  const event = new Event(type);
  if (overrides?.preventDefault) event.preventDefault = overrides.preventDefault;
  if (overrides?.stopPropagation) event.stopPropagation = overrides.stopPropagation;
  if (overrides?.target !== void 0) {
    Object.defineProperty(event, "target", { value: overrides.target, configurable: true });
  }
  if (overrides?.currentTarget !== void 0) {
    Object.defineProperty(event, "currentTarget", { value: overrides.currentTarget, configurable: true });
  }
  return event;
}

// src/testing/makeEventContext.ts
function makeEventContext(overrides) {
  const el = overrides?.el ?? document.createElement("div");
  const dom = makeDomContext(el);
  return {
    doc: dom.doc,
    win: dom.win,
    html: dom.html,
    body: dom.body,
    el,
    event: overrides?.event ?? makeEvent(),
    feEachItem: overrides?.feEachItem ?? void 0,
    beArgs: overrides?.beArgs ?? {},
    __isEventContext: true
  };
}

// src/testing/makeChangeContext.ts
function makeChangeContext(overrides) {
  const el = overrides?.el ?? document.createElement("div");
  const dom = makeDomContext(el);
  return {
    doc: dom.doc,
    win: dom.win,
    html: dom.html,
    body: dom.body,
    el,
    feEachItem: overrides?.feEachItem ?? void 0,
    beArgs: overrides?.beArgs ?? {},
    __isChangeContext: true
  };
}

// src/testing/makeMountContext.ts
function makeMountContext(overrides) {
  const el = overrides?.el ?? document.createElement("div");
  const dom = makeDomContext(el);
  return {
    doc: dom.doc,
    win: dom.win,
    html: dom.html,
    body: dom.body,
    el,
    feEachItem: overrides?.feEachItem ?? void 0,
    beArgs: overrides?.beArgs ?? {},
    __isMountContext: true
  };
}

// src/testing/makeEachItem.ts
function makeEachItem2(keyValue, item, index = 0) {
  return makeEachItem(keyValue, item, index);
}

// src/testing/invokeListener.ts
function invokeListener(listener, overrides) {
  let feEachItem = void 0;
  if (overrides?.feEachItem !== void 0) {
    if (typeof overrides.feEachItem === "function") {
      feEachItem = overrides.feEachItem;
    } else {
      const item = overrides.feEachItem;
      const keyValue = item.id !== void 0 ? String(item.id) : "__KEY__";
      feEachItem = makeEachItem2(keyValue, overrides.feEachItem, overrides.index ?? 0);
    }
  }
  const ctx = makeEventContext({
    el: overrides?.el,
    event: overrides?.event,
    feEachItem,
    beArgs: overrides?.beArgs
  });
  listener(ctx);
  return ctx;
}

// src/testing/invokeChangeListener.ts
function invokeChangeListener(listener, overrides) {
  let feEachItem = void 0;
  if (overrides?.feEachItem !== void 0) {
    if (typeof overrides.feEachItem === "function") {
      feEachItem = overrides.feEachItem;
    } else {
      const item = overrides.feEachItem;
      const keyValue = item.id !== void 0 ? String(item.id) : "__KEY__";
      feEachItem = makeEachItem2(keyValue, overrides.feEachItem, overrides.index ?? 0);
    }
  }
  const ctx = makeChangeContext({
    el: overrides?.el,
    feEachItem,
    beArgs: overrides?.beArgs
  });
  listener(ctx);
  return ctx;
}

// src/testing/invokeMountListener.ts
function invokeMountListener(listener, overrides) {
  let feEachItem = void 0;
  if (overrides?.feEachItem !== void 0) {
    if (typeof overrides.feEachItem === "function") {
      feEachItem = overrides.feEachItem;
    } else {
      const item = overrides.feEachItem;
      const keyValue = item.id !== void 0 ? String(item.id) : "__KEY__";
      feEachItem = makeEachItem2(keyValue, overrides.feEachItem, overrides.index ?? 0);
    }
  }
  const ctx = makeMountContext({
    el: overrides?.el,
    feEachItem,
    beArgs: overrides?.beArgs
  });
  listener(ctx);
  return ctx;
}

// src/testing/findAll.ts
function findAll(vnode, selector) {
  const chain = parseSelector(selector);
  const results = [];
  walkVnode(vnode, (node, ancestors) => {
    if (matchesChain(node, ancestors, chain)) results.push(node);
  });
  return results;
}

// src/testing/getSetSignal.ts
function getSetSignal(node, id) {
  const raw = readAttr(node, `data-state-set-${id}`);
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

// src/fe/scheduler/resetScheduler.ts
function resetScheduler() {
  state.pendingComputeds.clear();
  state.isFlushing = false;
  if (state.settledResolvers.length > 0) {
    const resolvers = state.settledResolvers;
    state.settledResolvers = [];
    for (const r of resolvers) r();
  }
}

// src/testing/resetTestState.ts
function resetTestState() {
  clearRegistry();
  signalsByKey.clear();
  resetStorageSync();
  resetScheduler();
  resetBatch();
  try {
    flushPersistWrites();
  } catch {
  }
  try {
    localStorage.clear();
  } catch {
  }
  try {
    sessionStorage.clear();
  } catch {
  }
}

// src/testing/flush.ts
async function flush() {
  await domSettled();
  await Promise.resolve();
}

// src/testing/renderToDom.ts
import { render } from "hono/jsx/dom";
function renderToDom(component) {
  const root = document.createElement("div");
  document.body.appendChild(root);
  render(component, root);
  wireTree(root);
  return {
    root,
    cleanup: () => {
      for (const wrapper of root.querySelectorAll("[data-state-each]")) {
        getEachState(wrapper)?.cleanup?.();
      }
      for (const el of root.querySelectorAll("[data-state-on-change]")) {
        const unsubs = el.__changeListenerUnsubs;
        if (Array.isArray(unsubs)) for (const u of unsubs) u();
      }
      root.remove();
    }
  };
}

// src/testing/stateSnapshot.ts
import { Fragment } from "hono/jsx";
var STATE_ATTR_PREFIXES = ["data-state-", "data-each-"];
function isStateAttr(name) {
  for (const prefix of STATE_ATTR_PREFIXES) {
    if (name.startsWith(prefix)) return true;
  }
  return false;
}
function isFragment(node) {
  return node.tag === Fragment;
}
function isElement(node) {
  if (typeof node.tag === "string") return true;
  if (typeof node.tag === "function") {
    const name = node.tag.name;
    return name.length > 0 && name === name.toLowerCase();
  }
  return false;
}
function stateSnapshot(node) {
  if (node == null) return null;
  if (typeof node === "string" || typeof node === "number" || typeof node === "boolean") return null;
  if (Array.isArray(node)) {
    const out = [];
    for (const child of node) {
      const snap = stateSnapshot(child);
      if (snap === null) continue;
      if (Array.isArray(snap)) out.push(...snap);
      else out.push(snap);
    }
    return out.length === 0 ? null : out;
  }
  const v = node;
  if (isFragment(v)) return stateSnapshot(v.children ?? null);
  if (!isElement(v)) return null;
  const props = {};
  for (const [key, val] of Object.entries(v.props ?? {})) {
    if (!isStateAttr(key)) continue;
    if (typeof val === "string") props[key] = val;
  }
  const children = stateSnapshot(v.children ?? null);
  return {
    tag: typeof v.tag === "function" && v.tag.name ? v.tag.name : v.tag,
    props,
    children: children === null ? [] : Array.isArray(children) ? children : [children]
  };
}
export {
  find,
  findAll,
  flush,
  getEachConfig,
  getEachTemplate,
  getModel,
  getOnChange,
  getOnEvent,
  getOnMount,
  getSetAttribute,
  getSetHtml,
  getSetSignal,
  getSetText,
  getStateAttrs,
  invokeChangeListener,
  invokeListener,
  invokeMountListener,
  makeChangeContext,
  makeEvent,
  makeEventContext,
  makeMountContext,
  renderToDom,
  resetTestState,
  stateSnapshot
};
