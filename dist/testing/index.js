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

// src/fe/makeDomContext.ts
function makeDomContext(el) {
  if (typeof document === "undefined") {
    return {
      doc: null,
      win: null,
      html: null,
      body: null,
      el: null
    };
  }
  return {
    doc: document,
    win: window,
    html: document.documentElement,
    body: document.body ?? document.documentElement,
    el: el ?? document.documentElement
  };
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

// src/makeEachItem/makeEachItem.ts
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

// src/testing/parseSelector.ts
function parseSelector(selector) {
  const parts = selector.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return [{}];
  return parts.map(parseSingle);
}
function parseSingle(s) {
  const result = {};
  let str = s;
  const attrMatch = str.match(/\[([^\]=]+)(?:=["']?([^"'\]]*)["']?)?\]/);
  if (attrMatch) {
    result.attr = attrMatch[1];
    if (attrMatch[2] !== void 0) {
      result.attrValue = attrMatch[2];
    }
    str = str.replace(attrMatch[0], "");
  }
  const classMatch = str.match(/\.([\w-]+)/);
  if (classMatch) {
    result.className = classMatch[1];
    str = str.replace(classMatch[0], "");
  }
  const idMatch = str.match(/#([\w-]+)/);
  if (idMatch) {
    result.id = idMatch[1];
    str = str.replace(idMatch[0], "");
  }
  str = str.trim();
  if (str) result.tag = str;
  return result;
}

// src/testing/matchesSelector.ts
function matchesSelector(node, sel) {
  const tagName = typeof node.tag === "string" ? node.tag : typeof node.tag === "function" ? node.tag.name || void 0 : void 0;
  if (sel.tag !== void 0 && tagName !== sel.tag) return false;
  const props = node.props ?? {};
  if (sel.className) {
    const cls = String(props.class ?? "");
    if (!cls.split(/\s+/).includes(sel.className)) return false;
  }
  if (sel.id && props.id !== sel.id) return false;
  if (sel.attr) {
    if (!(sel.attr in props)) return false;
    if (sel.attrValue !== void 0 && props[sel.attr] !== sel.attrValue) return false;
  }
  return true;
}

// src/testing/matchesChain.ts
function matchesChain(node, ancestors, chain) {
  if (chain.length === 0) return false;
  if (!matchesSelector(node, chain[chain.length - 1])) return false;
  let partIdx = chain.length - 2;
  for (let i = ancestors.length - 1; i >= 0 && partIdx >= 0; i--) {
    if (matchesSelector(ancestors[i], chain[partIdx])) {
      partIdx--;
    }
  }
  return partIdx < 0;
}

// src/testing/walkVnode.ts
function walkVnode(node, visit, ancestors = []) {
  if (node == null || typeof node === "string" || typeof node === "number" || typeof node === "boolean") {
    return false;
  }
  if (Array.isArray(node)) {
    for (const child of node) {
      if (walkVnode(child, visit, ancestors)) return true;
    }
    return false;
  }
  const v = node;
  if (visit(v, ancestors) === true) return true;
  if (v.children !== void 0) {
    ancestors.push(v);
    const stopped = walkVnode(v.children, visit, ancestors);
    ancestors.pop();
    return stopped;
  }
  return false;
}

// src/testing/find.ts
function find(vnode, selector) {
  const chain = parseSelector(selector);
  let found = null;
  walkVnode(vnode, (node, ancestors) => {
    if (matchesChain(node, ancestors, chain)) {
      found = node;
      return true;
    }
  });
  return found;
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

// src/testing/readAttr.ts
function readAttr(node, name) {
  if ("getAttribute" in node && typeof node.getAttribute === "function") {
    return node.getAttribute(name);
  }
  const val = node.props?.[name];
  return typeof val === "string" ? val : null;
}

// src/testing/getOnEvent.ts
function getOnEvent(node, eventName) {
  const raw = readAttr(node, `data-state-on-${eventName}`);
  if (raw === null) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

// src/testing/getOnChange.ts
function getOnChange(node) {
  const raw = readAttr(node, "data-state-on-change");
  if (raw === null) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

// src/testing/getOnMount.ts
function getOnMount(node) {
  const raw = readAttr(node, "data-state-on-mount");
  if (raw === null) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

// src/testing/getSetText.ts
function getSetText(node) {
  return readAttr(node, "data-state-text");
}

// src/testing/getModel.ts
function getModel(node) {
  return readAttr(node, "data-state-model");
}

// src/testing/getSetAttribute.ts
function getSetAttribute(node) {
  const raw = readAttr(node, "data-state-attribute");
  if (raw === null) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

// src/testing/getSetHtml.ts
function getSetHtml(node) {
  return readAttr(node, "data-state-html");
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

// src/testing/getEachConfig.ts
function getEachConfig(node) {
  const list = readAttr(node, "data-state-each");
  const key = readAttr(node, "data-state-key");
  if (list === null || key === null) return null;
  return { list, key };
}

// src/testing/getEachTemplate.ts
function getEachTemplate(node) {
  if ("querySelector" in node && typeof node.querySelector === "function") {
    return node.querySelector("template[data-each-template]");
  }
  return find(node.children, "template[data-each-template]");
}

// src/testing/getStateAttrs.ts
var STATE_ATTR_PREFIXES = ["data-state-", "data-each-"];
var IGNORED_ATTRS = /* @__PURE__ */ new Set([
  "data-state-wired",
  "data-state-on-change-wired"
]);
function isStateAttr(name) {
  if (IGNORED_ATTRS.has(name)) return false;
  for (const prefix of STATE_ATTR_PREFIXES) {
    if (name.startsWith(prefix)) return true;
  }
  return false;
}
function getAllAttrNames(node) {
  if ("getAttributeNames" in node && typeof node.getAttributeNames === "function") {
    return node.getAttributeNames();
  }
  return Object.keys(node.props ?? {});
}
function getStateAttrs(node) {
  const out = {};
  for (const name of getAllAttrNames(node)) {
    if (!isStateAttr(name)) continue;
    const raw = readAttr(node, name);
    if (raw === null) continue;
    try {
      out[name] = JSON.parse(raw);
    } catch {
      out[name] = raw;
    }
  }
  return out;
}

// src/fe/persist/signalsByKey.ts
var signalsByKey = /* @__PURE__ */ new Map();

// src/runtime/registry.ts
var registry = /* @__PURE__ */ new Map();
function lookup(id) {
  return registry.get(id);
}
function clearRegistry() {
  registry.clear();
}

// src/fe/persist/writePersist.ts
var pendingWrites = /* @__PURE__ */ new Map();
function writeNow(info, value) {
  try {
    const storage = info.type === "localStorage" ? globalThis.localStorage : globalThis.sessionStorage;
    if (!storage) return;
    storage.setItem(info.key, JSON.stringify(value));
  } catch {
  }
}
function flushPersistWrites() {
  for (const [key, pending] of Array.from(pendingWrites.entries())) {
    clearTimeout(pending.timeoutId);
    pendingWrites.delete(key);
    writeNow(pending.info, pending.value);
  }
}

// src/fe/persist/startStorageSync.ts
var storageSyncStarted = false;
function resetStorageSync() {
  storageSyncStarted = false;
}

// src/fe/scheduler/state.ts
var state = {
  pendingComputeds: /* @__PURE__ */ new Set(),
  isFlushing: false,
  /** Resolvers for domSettled() promises waiting for the scheduler to idle. */
  settledResolvers: []
};

// src/fe/batch.ts
var batchDepth = 0;
var flushing = false;
var pendingSignals = /* @__PURE__ */ new Set();
function resetBatch() {
  batchDepth = 0;
  flushing = false;
  pendingSignals.clear();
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

// src/fe/scheduler/domSettled.ts
function domSettled() {
  if (state.pendingComputeds.size === 0 && !state.isFlushing) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    state.settledResolvers.push(resolve);
  });
}

// src/testing/flush.ts
async function flush() {
  await domSettled();
  await Promise.resolve();
}

// src/testing/renderToDom.ts
import { render } from "hono/jsx/dom";

// src/runtime/eachState.ts
var STATES = /* @__PURE__ */ new WeakMap();
function setEachState(wrapper, state2) {
  STATES.set(wrapper, state2);
}
function getEachState(wrapper) {
  return STATES.get(wrapper);
}
function registerEachBinding(state2, keyValue, field, apply) {
  const record = state2.records.get(keyValue);
  if (!record) return;
  record.bindings.push({ field, apply });
}

// src/runtime/resolvePropSignal.ts
function resolvePropSignal(id) {
  const lastDot = id.lastIndexOf(".");
  if (lastDot === -1) return void 0;
  const parentId = id.slice(0, lastDot);
  const propKey = id.slice(lastDot + 1);
  if (!propKey) return void 0;
  const parent = lookup(parentId);
  if (!parent || parent.__kind !== "object") return void 0;
  return parent.prop(propKey);
}

// src/runtime/resolveSource.ts
function resolveSource(id) {
  const direct = lookup(id);
  if (direct) {
    const kind = direct.__kind;
    if (kind === "signal" || kind === "computed" || kind === "array" || kind === "object") {
      return direct;
    }
    return void 0;
  }
  return resolvePropSignal(id);
}

// src/runtime/wire/wireSet.ts
var SET_PREFIX = "data-state-set-";
function wireSet(el) {
  for (const name of el.getAttributeNames()) {
    if (!name.startsWith(SET_PREFIX)) continue;
    const signalId = name.slice(SET_PREFIX.length);
    if (!signalId) continue;
    const raw = el.getAttribute(name);
    if (!raw) continue;
    let value;
    try {
      value = JSON.parse(raw);
    } catch {
      continue;
    }
    const source = resolveSource(signalId);
    if (source && (source.__kind === "signal" || source.__kind === "propSignal")) {
      source.set(value);
    }
  }
}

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

// src/runtime/wire/wireText.ts
var TEXT_ATTR = "data-state-text";
function wireText(el) {
  const id = el.getAttribute(TEXT_ATTR);
  if (!id) return;
  const parsed = parseEachFieldId(id);
  if (parsed) {
    const wrapper = el.closest("[data-state-each]");
    if (!wrapper) return;
    const state2 = getEachState(wrapper);
    if (!state2) return;
    registerEachBinding(state2, parsed.keyValue, parsed.field, (value) => {
      el.textContent = String(value);
    });
    return;
  }
  const source = resolveSource(id);
  if (!source) return;
  if (source.__kind !== "signal" && source.__kind !== "computed" && source.__kind !== "propSignal") return;
  const elRef = new WeakRef(el);
  let unsub = null;
  unsub = source.subscribe((value) => {
    const derefed = elRef.deref();
    if (!derefed) {
      unsub?.();
      return;
    }
    derefed.textContent = String(value);
  });
}

// src/runtime/wire/wireSetAttribute.ts
var ATTR_ATTR = "data-state-attribute";
function wireSetAttribute(el) {
  const spec = el.getAttribute(ATTR_ATTR);
  if (!spec) return;
  let parsed;
  try {
    parsed = JSON.parse(spec);
  } catch {
    return;
  }
  if (!parsed || typeof parsed !== "object") return;
  const obj = parsed;
  const condId = obj.condition;
  const name = obj.name;
  if (typeof condId !== "string" || typeof name !== "string") return;
  if (typeof obj.value === "string") {
    const staticValue = obj.value;
    const condParsed = parseEachFieldId(condId);
    if (condParsed) {
      const wrapper = el.closest("[data-state-each]");
      if (!wrapper) return;
      const state2 = getEachState(wrapper);
      if (!state2) return;
      registerEachBinding(state2, condParsed.keyValue, condParsed.field, (value) => {
        if (value) el.setAttribute(name, staticValue);
        else el.removeAttribute(name);
      });
      return;
    }
    const cond = resolveSource(condId);
    if (!cond) return;
    if (cond.__kind !== "signal" && cond.__kind !== "computed" && cond.__kind !== "propSignal") return;
    const elRef = new WeakRef(el);
    let unsub = null;
    const callback = (flag) => {
      const derefed = elRef.deref();
      if (!derefed) {
        unsub?.();
        return;
      }
      if (flag) derefed.setAttribute(name, staticValue);
      else derefed.removeAttribute(name);
    };
    unsub = cond.subscribe(callback);
    return;
  }
  if (typeof obj.valueSignal === "string") {
    const valueSig = resolveSource(obj.valueSignal);
    if (!valueSig) return;
    if (valueSig.__kind !== "signal" && valueSig.__kind !== "computed" && valueSig.__kind !== "propSignal") return;
    const cond = resolveSource(condId);
    if (!cond) return;
    if (cond.__kind !== "signal" && cond.__kind !== "computed" && cond.__kind !== "propSignal") return;
    const elRef = new WeakRef(el);
    let unsubCond = null;
    let unsubVal = null;
    const condCb = (flag) => {
      const derefed = elRef.deref();
      if (!derefed) {
        unsubCond?.();
        unsubVal?.();
        return;
      }
      if (flag) derefed.setAttribute(name, String(valueSig.get()));
      else derefed.removeAttribute(name);
    };
    const valCb = (v) => {
      const derefed = elRef.deref();
      if (!derefed) {
        unsubCond?.();
        unsubVal?.();
        return;
      }
      if (cond.get()) {
        derefed.setAttribute(name, String(v));
      }
    };
    unsubCond = cond.subscribe(condCb);
    unsubVal = valueSig.subscribe(valCb);
  }
}

// src/runtime/wire/wireModel.ts
var MODEL_ATTR = "data-state-model";
function wireModel(el) {
  const id = el.getAttribute(MODEL_ATTR);
  if (!id) return;
  if (!(el instanceof HTMLInputElement) && !(el instanceof HTMLTextAreaElement)) return;
  const input = el;
  const parsed = parseEachFieldId(id);
  if (parsed) {
    const wrapper = el.closest("[data-state-each]");
    if (!wrapper) return;
    const state2 = getEachState(wrapper);
    if (!state2) return;
    const { keyValue, field } = parsed;
    registerEachBinding(state2, keyValue, field, (value) => {
      input.value = String(value ?? "");
    });
    input.addEventListener("input", () => {
      const listSignal = lookup(state2.listId);
      if (!listSignal || listSignal.__kind !== "signal") return;
      const newValue = input.value;
      listSignal.update(({ value }) => {
        let idx = -1;
        for (let i = 0; i < value.length; i++) {
          if (String(value[i][state2.keyField]) === keyValue) {
            idx = i;
            break;
          }
        }
        if (idx === -1) return value;
        const next = [...value];
        next[idx] = { ...value[idx], [field]: newValue };
        return next;
      });
    });
    return;
  }
  const source = resolveSource(id);
  if (!source) return;
  if (source.__kind !== "signal" && source.__kind !== "propSignal") return;
  const elRef = new WeakRef(input);
  let unsub = null;
  const callback = (v) => {
    const derefed = elRef.deref();
    if (!derefed) {
      unsub?.();
      return;
    }
    derefed.value = String(v ?? "");
  };
  unsub = source.subscribe(callback);
  input.addEventListener("input", () => {
    source.set(input.value);
  });
}

// src/runtime/wire/getAnEachItem.ts
function getAnEachItem(el) {
  const childEl = el.closest("[data-each-item]");
  if (!childEl) return void 0;
  const childKey = childEl.getAttribute("data-each-item");
  if (!childKey) return void 0;
  const wrapper = el.closest("[data-state-each]");
  if (!wrapper) return void 0;
  const state2 = getEachState(wrapper);
  if (!state2) return void 0;
  if (state2.records.size > 0) {
    const record = state2.records.get(childKey);
    if (!record) {
      return void 0;
    }
    if (record.item !== void 0) {
      const rawKey2 = record.item[state2.keyField];
      const keyValue2 = typeof rawKey2 === "string" || typeof rawKey2 === "number" ? rawKey2 : childKey;
      return makeEachItem(keyValue2, record.item, record.index);
    }
  }
  const listSignal = lookup(state2.listId);
  if (!listSignal) return void 0;
  if (listSignal.__kind !== "signal" && listSignal.__kind !== "array") return void 0;
  const list = listSignal.get();
  const index = list.findIndex((it) => String(it[state2.keyField]) === childKey);
  if (index === -1) return void 0;
  const item = list[index];
  const rawKey = item[state2.keyField];
  const keyValue = typeof rawKey === "string" || typeof rawKey === "number" ? rawKey : childKey;
  return makeEachItem(keyValue, item, index);
}

// src/runtime/wire/wireOnEvent/getCurrentEachItem.ts
function getCurrentEachItem(e) {
  const currentTarget = e.currentTarget;
  if (!currentTarget) return void 0;
  return getAnEachItem(currentTarget);
}

// src/runtime/wire/wireOnEvent/wireOnEvent.ts
var ON_PREFIX = "data-state-on-";
var ON_MOUNT_ATTR = "data-state-on-mount";
function wireOnEvent(el) {
  for (const name of el.getAttributeNames()) {
    if (!name.startsWith(ON_PREFIX)) continue;
    if (name === ON_MOUNT_ATTR) continue;
    const eventName = name.slice(ON_PREFIX.length);
    if (!eventName) continue;
    const raw = el.getAttribute(name);
    if (!raw) continue;
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      continue;
    }
    if (!parsed || typeof parsed !== "object") continue;
    const payload = parsed;
    if (typeof payload.id !== "string") continue;
    const actionId = payload.id;
    const beArgs = payload.beArgs && typeof payload.beArgs === "object" && !Array.isArray(payload.beArgs) ? payload.beArgs : {};
    const options = payload.options;
    const hasFeEachItem = payload.feEachItem === true;
    const listener = (e) => {
      const action = lookup(actionId);
      if (!action || action.__kind !== "action") return;
      let feEachItem = void 0;
      if (hasFeEachItem) {
        feEachItem = getCurrentEachItem(e);
        if (feEachItem === void 0) return;
      }
      const domCtx = makeDomContext(el);
      const ctx = {
        el,
        beArgs,
        feEachItem,
        doc: domCtx.doc,
        win: domCtx.win,
        html: domCtx.html,
        body: domCtx.body,
        __isEventContext: true,
        event: e
      };
      action(ctx);
    };
    if (options && Object.keys(options).length > 0) {
      el.addEventListener(eventName, listener, options);
    } else {
      el.addEventListener(eventName, listener);
    }
  }
}

// src/runtime/wire/wireHtml.ts
var HTML_ATTR = "data-state-html";
function wireHtml(el) {
  const id = el.getAttribute(HTML_ATTR);
  if (!id) return;
  const source = resolveSource(id);
  if (!source) return;
  if (source.__kind !== "signal" && source.__kind !== "computed" && source.__kind !== "propSignal") return;
  const elRef = new WeakRef(el);
  let unsub = null;
  const apply = (value) => {
    const derefed = elRef.deref();
    if (!derefed) {
      unsub?.();
      return;
    }
    derefed.innerHTML = String(value ?? "");
    for (const descendant of Array.from(derefed.querySelectorAll("*"))) {
      if (hasStateAttribute(descendant)) {
        wireElement(descendant);
      }
    }
  };
  unsub = source.subscribe(apply);
}
function hasStateAttribute(el) {
  for (const name of el.getAttributeNames()) {
    if (name.startsWith("data-state-")) return true;
  }
  return false;
}

// src/runtime/wire/wireOnMount.ts
var ON_MOUNT_ATTR2 = "data-state-on-mount";
function wireOnMount(el) {
  const spec = el.getAttribute(ON_MOUNT_ATTR2);
  if (!spec) return;
  let parsed;
  try {
    parsed = JSON.parse(spec);
  } catch {
    return;
  }
  if (!parsed || typeof parsed !== "object") return;
  const payload = parsed;
  if (typeof payload.id !== "string") return;
  const action = lookup(payload.id);
  if (!action || action.__kind !== "action") return;
  const actionArgs = payload.beArgs && typeof payload.beArgs === "object" && !Array.isArray(payload.beArgs) ? payload.beArgs : {};
  const hasChild = payload.feEachItem === true;
  let feEachItem = void 0;
  if (hasChild) {
    feEachItem = getAnEachItem(el);
    if (feEachItem === void 0) return;
  }
  const domCtx = makeDomContext(el);
  const ctx = {
    el,
    feEachItem,
    doc: domCtx.doc,
    win: domCtx.win,
    html: domCtx.html,
    body: domCtx.body,
    beArgs: actionArgs,
    __isMountContext: true
  };
  action(ctx);
}

// src/runtime/wire/wireOnChange.ts
var ON_CHANGE_ATTR = "data-state-on-change";
var WIRED_MARKER = "data-state-on-change-wired";
function wireOnChange(el) {
  if (el.hasAttribute(WIRED_MARKER)) return;
  const raw = el.getAttribute(ON_CHANGE_ATTR);
  if (!raw) return;
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return;
  }
  if (!parsed || typeof parsed !== "object") return;
  const payload = parsed;
  if (typeof payload.id !== "string") return;
  const action = lookup(payload.id);
  if (!action || action.__kind !== "action") return;
  const rawArgs = payload.beArgs;
  const actionArgs = rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs) ? rawArgs : {};
  const hasChild = payload.feEachItem === true;
  let child = void 0;
  if (hasChild) {
    child = getAnEachItem(el);
  }
  const domCtx = makeDomContext(el);
  const ctx = {
    doc: domCtx.doc,
    win: domCtx.win,
    html: domCtx.html,
    body: domCtx.body,
    el,
    feEachItem: child,
    beArgs: actionArgs,
    __isChangeContext: true
  };
  const result = action(ctx);
  el.__changeListenerUnsubs = Array.isArray(result) ? result : [];
  el.setAttribute(WIRED_MARKER, "");
}

// src/runtime/wire/wireEach/reorderEachItems.ts
function reorderEachItems(wrapper, state2, newList) {
  if (!state2.template) return;
  const template = state2.template;
  const expected = [];
  for (const item of newList) {
    const keyValue = String(item[state2.keyField]);
    const record = state2.records.get(keyValue);
    if (!record || record.elements.length === 0) continue;
    expected.push(...record.elements);
  }
  for (let i = expected.length - 1; i >= 0; i--) {
    const el = expected[i];
    const expectedNext = i === expected.length - 1 ? template : expected[i + 1];
    if (el.nextElementSibling !== expectedNext) {
      wrapper.insertBefore(el, expectedNext);
    }
  }
}

// src/runtime/wire/wireEach/reconcileEachItems/scanAndUpdate.ts
function scanAndUpdate(state2, newList) {
  const newKeys = /* @__PURE__ */ new Set();
  const toAdd = [];
  for (let i = 0; i < newList.length; i++) {
    const item = newList[i];
    const keyValue = String(item[state2.keyField]);
    newKeys.add(keyValue);
    const record = state2.records.get(keyValue);
    if (record) {
      record.index = i;
      if (Object.is(record.item, item)) continue;
      for (const binding of record.bindings) {
        binding.apply(item[binding.field]);
      }
      record.item = item;
    } else {
      state2.records.set(keyValue, {
        item,
        index: i,
        elements: [],
        bindings: []
      });
      toAdd.push(item);
    }
  }
  return { newKeys, toAdd };
}

// src/runtime/wire/wireEach/reconcileEachItems/removeOrphans.ts
function removeOrphans(state2, newKeys) {
  if (newKeys.size === state2.records.size) return;
  const toDelete = [];
  for (const keyValue of state2.records.keys()) {
    if (!newKeys.has(keyValue)) toDelete.push(keyValue);
  }
  for (const keyValue of toDelete) {
    const record = state2.records.get(keyValue);
    for (const el of record.elements) {
      if (el.childElementCount > 0) {
        for (const nested of Array.from(el.querySelectorAll("[data-state-each]"))) {
          const nestedState = getEachState(nested);
          if (nestedState?.cleanup) nestedState.cleanup();
        }
      }
      el.remove();
    }
    state2.records.delete(keyValue);
  }
}

// src/runtime/wire/wireEach/substituteKey.ts
function substituteKey(el, keyValue) {
  for (const attrName of el.getAttributeNames()) {
    const attrValue = el.getAttribute(attrName);
    if (!attrValue || !attrValue.includes("__KEY__")) continue;
    el.setAttribute(attrName, attrValue.replace(/__KEY__/g, keyValue));
  }
}

// src/runtime/wire/wireEach/cloneTemplateEachItem.ts
function cloneTemplateEachItem(template, keyValue) {
  const fragment = template.content.cloneNode(true);
  const elements = Array.from(fragment.children);
  for (const el of elements) {
    substituteKey(el, keyValue);
    for (const desc of Array.from(el.querySelectorAll("*"))) {
      substituteKey(desc, keyValue);
    }
  }
  return elements;
}

// src/runtime/wire/wireEach/reconcileEachItems/addNew.ts
function addNew(wrapper, state2, toAdd) {
  for (const item of toAdd) {
    const keyValue = String(item[state2.keyField]);
    if (!state2.template) continue;
    const record = state2.records.get(keyValue);
    if (!record) continue;
    const template = state2.template;
    const elements = cloneTemplateEachItem(template, keyValue);
    if (elements.length === 0) continue;
    for (const el of elements) {
      wrapper.insertBefore(el, template);
    }
    for (const el of elements) wireTree(el);
    record.elements = elements;
    for (const binding of record.bindings) {
      binding.apply(item[binding.field]);
    }
  }
}

// src/runtime/wire/wireEach/reconcileEachItems/checkOrderChanged.ts
function checkOrderChanged(state2, newList) {
  const currentOrder = state2.childrenOrder ?? Array.from(state2.records.keys());
  if (currentOrder.length !== newList.length) return true;
  for (let i = 0; i < newList.length; i++) {
    if (currentOrder[i] !== String(newList[i][state2.keyField])) return true;
  }
  return false;
}

// src/runtime/wire/wireEach/reconcileEachItems/reconcileEachItems.ts
function reconcileEachItems(wrapper, state2, newList) {
  const { newKeys, toAdd } = scanAndUpdate(state2, newList);
  removeOrphans(state2, newKeys);
  addNew(wrapper, state2, toAdd);
  if (state2.childrenOrder) {
    state2.childrenOrder.length = 0;
    for (const item of newList) {
      state2.childrenOrder.push(String(item[state2.keyField]));
    }
  }
  const orderChanged = checkOrderChanged(state2, newList);
  return { orderChanged };
}

// src/runtime/wire/wireEach/diff.ts
function diff(wrapper, state2) {
  const currentList = lookup(state2.listId);
  if (!currentList || currentList.__kind !== "signal") return;
  const newList = currentList.get();
  const { orderChanged } = reconcileEachItems(wrapper, state2, newList);
  if (orderChanged) {
    reorderEachItems(wrapper, state2, newList);
  }
}

// src/runtime/wire/wireEach/collectEachItems.ts
var EACH_ITEM_ATTR = "data-each-item";
function collectEachItems(wrapper) {
  const eachItems = /* @__PURE__ */ new Map();
  for (const child of Array.from(wrapper.children)) {
    const keyValue = child.getAttribute(EACH_ITEM_ATTR);
    if (!keyValue) continue;
    if (keyValue === "__KEY__") continue;
    let arr = eachItems.get(keyValue);
    if (!arr) {
      arr = [];
      eachItems.set(keyValue, arr);
    }
    arr.push(child);
  }
  return eachItems;
}

// src/runtime/wire/wireEach/findTemplateInChildren.ts
var TEMPLATE_ATTR = "data-each-template";
function findTemplateInChildren(wrapper) {
  for (const child of Array.from(wrapper.children)) {
    if (child.tagName === "TEMPLATE" && child.hasAttribute(TEMPLATE_ATTR)) {
      return child;
    }
  }
  return null;
}

// src/runtime/wire/wireEach/primeEachStateFromList.ts
function primeEachStateFromList(state2, initialList) {
  for (let i = 0; i < initialList.length; i++) {
    const item = initialList[i];
    const keyValue = String(item[state2.keyField]);
    const record = state2.records.get(keyValue);
    if (!record) continue;
    record.item = item;
    record.index = i;
    for (const binding of record.bindings) {
      binding.apply(item[binding.field]);
    }
  }
}

// src/runtime/wire/wireEach/addOneEachItem.ts
function addOneEachItem(wrapper, state2, item, index, keyValue) {
  const order = state2.childrenOrder;
  if (!order || !state2.template) return;
  const template = state2.template;
  const elements = cloneTemplateEachItem(template, keyValue);
  if (elements.length === 0) return;
  const existingKey = order[index];
  const referenceEl = existingKey ? state2.records.get(existingKey)?.elements[0] ?? template : template;
  for (const el of elements) {
    wrapper.insertBefore(el, referenceEl);
  }
  order.splice(index, 0, keyValue);
  const record = { item, index: -1, elements, bindings: [] };
  state2.records.set(keyValue, record);
  for (const el of elements) wireTree(el);
  for (const binding of record.bindings) {
    binding.apply(item[binding.field]);
  }
}

// src/runtime/wire/wireEach/removeOneEachItem.ts
function removeOneEachItem(state2, index, keyValue) {
  const order = state2.childrenOrder;
  if (!order) return;
  const record = state2.records.get(keyValue);
  if (!record) return;
  for (const el of record.elements) {
    if (el.childElementCount > 0) {
      for (const nested of Array.from(el.querySelectorAll("[data-state-each]"))) {
        const nestedState = getEachState(nested);
        if (nestedState?.cleanup) nestedState.cleanup();
      }
    }
    el.remove();
  }
  order.splice(index, 1);
  state2.records.delete(keyValue);
}

// src/runtime/wire/wireEach/updateOneEachItem.ts
function updateOneEachItem(state2, keyValue, item) {
  const record = state2.records.get(keyValue);
  if (!record) return;
  if (Object.is(record.item, item)) return;
  for (const binding of record.bindings) {
    binding.apply(item[binding.field]);
  }
  record.item = item;
}

// src/runtime/wire/wireEach/moveOneEachItem.ts
function moveOneEachItem(wrapper, state2, from, to, keyValue) {
  const order = state2.childrenOrder;
  if (!order) return;
  const record = state2.records.get(keyValue);
  if (!record) return;
  order.splice(from, 1);
  order.splice(to, 0, keyValue);
  const referenceKey = order[to + 1];
  const referenceEl = referenceKey ? state2.records.get(referenceKey)?.elements[0] ?? state2.template : state2.template;
  for (const el of record.elements) {
    wrapper.insertBefore(el, referenceEl ?? null);
  }
}

// src/runtime/wire/wireEach/handleArrayDelta.ts
function handleArrayDelta(wrapper, state2, delta) {
  const order = state2.childrenOrder;
  if (!order) return;
  switch (delta.kind) {
    case "add": {
      const keyValue = String(delta.item[state2.keyField]);
      addOneEachItem(wrapper, state2, delta.item, delta.index, keyValue);
      const record = state2.records.get(keyValue);
      if (!record) break;
      for (const [, r] of state2.records) {
        if (r.index >= delta.index) r.index++;
      }
      record.index = delta.index;
      break;
    }
    case "remove": {
      const keyValue = order[delta.index];
      if (!keyValue) return;
      if (!state2.records.has(keyValue)) return;
      removeOneEachItem(state2, delta.index, keyValue);
      if (delta.index < state2.records.size) {
        for (const [, r] of state2.records) {
          if (r.index > delta.index) r.index--;
        }
      }
      break;
    }
    case "update": {
      const keyValue = order[delta.index];
      if (!keyValue) return;
      updateOneEachItem(state2, keyValue, delta.item);
      break;
    }
    case "move": {
      const keyValue = order[delta.from];
      if (!keyValue) return;
      const record = state2.records.get(keyValue);
      if (!record) return;
      moveOneEachItem(wrapper, state2, delta.from, delta.to, keyValue);
      if (delta.from !== delta.to) {
        if (delta.from < delta.to) {
          for (const [, r] of state2.records) {
            if (r.index > delta.from && r.index <= delta.to) r.index--;
          }
        } else {
          for (const [, r] of state2.records) {
            if (r.index >= delta.to && r.index < delta.from) r.index++;
          }
        }
        record.index = delta.to;
      }
      break;
    }
    case "set": {
      reconcileEachItems(wrapper, state2, delta.list);
      break;
    }
  }
}

// src/runtime/wire/wireEach/wireEachFromArray.ts
function wireEachFromArray(wrapper, listSignal, listId, keyField) {
  const prev = getEachState(wrapper);
  prev?.cleanup?.();
  const template = findTemplateInChildren(wrapper);
  const feEachItems = collectEachItems(wrapper);
  const feEachItemOrder = Array.from(feEachItems.keys());
  const records = /* @__PURE__ */ new Map();
  for (const [keyValue, elements] of feEachItems) {
    records.set(keyValue, { item: void 0, index: -1, elements, bindings: [] });
  }
  const state2 = {
    listId,
    keyField,
    template,
    records,
    childrenOrder: feEachItemOrder
  };
  setEachState(wrapper, state2);
  for (const elements of feEachItems.values()) {
    for (const el of elements) wireTree(el);
  }
  const initialList = listSignal.get();
  primeEachStateFromList(state2, initialList);
  if (feEachItems.size !== initialList.length) {
    reconcileEachItems(wrapper, state2, initialList);
  }
  state2.cleanup = listSignal.subscribeDelta((delta) => {
    handleArrayDelta(wrapper, state2, delta);
  });
}

// src/runtime/wire/wireEach/subscribeSkipFirst.ts
function subscribeSkipFirst(signal, callback) {
  let isFirst = true;
  return signal.subscribe((v) => {
    if (isFirst) {
      isFirst = false;
      return;
    }
    callback(v);
  });
}

// src/runtime/wire/wireEach/wireEach.ts
var KEY_ATTR = "data-state-key";
var EACH_ATTR = "data-state-each";
function wireEach(wrapper) {
  const listId = wrapper.getAttribute(EACH_ATTR);
  const keyField = wrapper.getAttribute(KEY_ATTR);
  if (!listId || !keyField) return;
  const listSignal = lookup(listId);
  if (!listSignal) return;
  if (listSignal.__kind === "array") {
    wireEachFromArray(wrapper, listSignal, listId, keyField);
    return;
  }
  if (listSignal.__kind !== "signal") return;
  const prev = getEachState(wrapper);
  prev?.cleanup?.();
  const template = findTemplateInChildren(wrapper);
  const feEachItems = collectEachItems(wrapper);
  const records = /* @__PURE__ */ new Map();
  for (const [keyValue, elements] of feEachItems) {
    records.set(keyValue, { item: void 0, index: -1, elements, bindings: [] });
  }
  const state2 = {
    listId,
    keyField,
    template,
    records
  };
  setEachState(wrapper, state2);
  for (const elements of feEachItems.values()) {
    for (const el of elements) {
      wireTree(el);
    }
  }
  const initialList = listSignal.get();
  primeEachStateFromList(state2, initialList);
  const diffFn = () => diff(wrapper, state2);
  const ssrMatchesList = feEachItems.size === initialList.length;
  state2.cleanup = ssrMatchesList ? subscribeSkipFirst(listSignal, diffFn) : listSignal.subscribe(diffFn);
}

// src/runtime/wire/wireElement.ts
var WIRED_MARKER2 = "data-state-wired";
function wireElement(el) {
  if (el.hasAttribute(WIRED_MARKER2)) return;
  wireEach(el);
  wireSet(el);
  wireText(el);
  wireSetAttribute(el);
  wireModel(el);
  wireOnEvent(el);
  wireHtml(el);
  wireOnMount(el);
  wireOnChange(el);
  el.setAttribute(WIRED_MARKER2, "");
}

// src/runtime/wire/wireTree.ts
function wireTree(root) {
  if (root instanceof Element && hasStateAttribute2(root)) {
    wireElement(root);
  }
  for (const el of root.querySelectorAll("*")) {
    if (hasStateAttribute2(el)) {
      wireElement(el);
    }
  }
}
function hasStateAttribute2(el) {
  for (const attr of Array.from(el.attributes)) {
    if (attr.name.startsWith("data-state-")) return true;
  }
  return false;
}

// src/testing/renderToDom.ts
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
var STATE_ATTR_PREFIXES2 = ["data-state-", "data-each-"];
function isStateAttr2(name) {
  for (const prefix of STATE_ATTR_PREFIXES2) {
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
    if (!isStateAttr2(key)) continue;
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
