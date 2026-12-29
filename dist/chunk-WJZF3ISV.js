import {
  makeEachItem,
  parseEachFieldId
} from "./chunk-O5IV23JC.js";
import {
  lookup,
  signalsByKey
} from "./chunk-FBLS2P3W.js";

// src/fe/subscribers/subscribersMap.ts
var SUBSCRIBERS = /* @__PURE__ */ new WeakMap();
var EMPTY_SET = /* @__PURE__ */ new Set();

// src/fe/subscribers/getSubscribers.ts
function getSubscribers(source) {
  return SUBSCRIBERS.get(source) ?? EMPTY_SET;
}

// src/fe/scheduler/state.ts
var state = {
  pendingComputeds: /* @__PURE__ */ new Set(),
  isFlushing: false,
  /** Resolvers for domSettled() promises waiting for the scheduler to idle. */
  settledResolvers: []
};

// src/fe/scheduler/flushScheduler.ts
function isDepCallback(sub) {
  return sub.__isDepCallback === true;
}
function bucketByDepth(items) {
  const buckets = [];
  for (const comp of items) {
    const d = comp._depth;
    let bucket = buckets[d];
    if (bucket === void 0) {
      bucket = [];
      buckets[d] = bucket;
    }
    bucket.push(comp);
  }
  return buckets;
}
function flushScheduler() {
  if (state.isFlushing) return;
  state.isFlushing = true;
  try {
    while (state.pendingComputeds.size > 0) {
      const changed = /* @__PURE__ */ new Map();
      const recomputed = /* @__PURE__ */ new Set();
      while (state.pendingComputeds.size > 0) {
        const buckets = bucketByDepth(state.pendingComputeds);
        state.pendingComputeds.clear();
        for (let depth = 0; depth < buckets.length; depth++) {
          const batch2 = buckets[depth];
          if (batch2 === void 0) continue;
          for (const comp of batch2) {
            if (recomputed.has(comp)) continue;
            recomputed.add(comp);
            const oldVal = comp._peekValue();
            comp._forceRecompute();
            const newVal = comp._peekValue();
            if (!Object.is(oldVal, newVal)) {
              changed.set(comp, oldVal);
            }
          }
        }
        for (let depth = 0; depth < buckets.length; depth++) {
          const batch2 = buckets[depth];
          if (batch2 === void 0) continue;
          for (const comp of batch2) {
            if (!changed.has(comp)) continue;
            const newVal = comp._peekValue();
            const subs = Array.from(getSubscribers(comp));
            for (const sub of subs) {
              if (isDepCallback(sub)) sub(newVal);
            }
          }
        }
      }
      const changedBuckets = bucketByDepth(changed.keys());
      for (let depth = 0; depth < changedBuckets.length; depth++) {
        const batch2 = changedBuckets[depth];
        if (batch2 === void 0) continue;
        for (const comp of batch2) {
          const newVal = comp._peekValue();
          const subs = Array.from(getSubscribers(comp));
          for (const sub of subs) {
            if (!isDepCallback(sub)) sub(newVal);
          }
        }
      }
    }
  } finally {
    state.isFlushing = false;
    if (state.settledResolvers.length > 0) {
      const resolvers = state.settledResolvers;
      state.settledResolvers = [];
      for (const r of resolvers) r();
    }
  }
}

// src/fe/batch.ts
var batchDepth = 0;
var flushing = false;
var pendingSignals = /* @__PURE__ */ new Set();
function deferNotify(sig) {
  pendingSignals.add(sig);
}
function batch(fn) {
  batchDepth++;
  try {
    return fn();
  } finally {
    batchDepth--;
    if (batchDepth === 0 && pendingSignals.size > 0) {
      flush();
    }
  }
}
function resetBatch() {
  batchDepth = 0;
  flushing = false;
  pendingSignals.clear();
}
function flush() {
  if (flushing) return;
  flushing = true;
  try {
    while (pendingSignals.size > 0) {
      const currentBatch = pendingSignals;
      pendingSignals = /* @__PURE__ */ new Set();
      for (const sig of currentBatch) {
        const value = sig.get();
        for (const sub of Array.from(getSubscribers(sig))) {
          sub(value);
        }
      }
      flushScheduler();
    }
  } finally {
    flushing = false;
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

// src/fe/persist/writePersist.ts
var pendingWrites = /* @__PURE__ */ new Map();
var DEBOUNCE_MS = 100;
function writeNow(info, value) {
  try {
    const storage = info.type === "localStorage" ? globalThis.localStorage : globalThis.sessionStorage;
    if (!storage) return;
    storage.setItem(info.key, JSON.stringify(value));
  } catch {
  }
}
function writePersist(info, value) {
  const key = `${info.type}:${info.key}`;
  const pending = pendingWrites.get(key);
  if (pending) {
    pending.value = value;
    return;
  }
  writeNow(info, value);
  const timeoutId = setTimeout(() => {
    const latest = pendingWrites.get(key);
    pendingWrites.delete(key);
    if (!latest) return;
    if (latest.value !== value) {
      writeNow(info, latest.value);
    }
  }, DEBOUNCE_MS);
  pendingWrites.set(key, { info, value, timeoutId });
}
function flushPersistWrites() {
  for (const [key, pending] of Array.from(pendingWrites.entries())) {
    clearTimeout(pending.timeoutId);
    pendingWrites.delete(key);
    writeNow(pending.info, pending.value);
  }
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
  console.log("[wireEachFromArray] ENTRY", { listId, keyField });
  const prev = getEachState(wrapper);
  console.log("[wireEachFromArray] prev state exists:", !!prev);
  prev?.cleanup?.();
  const template = findTemplateInChildren(wrapper);
  const feEachItems = collectEachItems(wrapper);
  console.log("[wireEachFromArray] collected items", {
    size: feEachItems.size,
    keys: Array.from(feEachItems.keys())
  });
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
  console.log("[wireEachFromArray] initialList length:", initialList.length);
  primeEachStateFromList(state2, initialList);
  if (feEachItems.size !== initialList.length) {
    console.log("[wireEachFromArray] \u2192 RECONCILE path (adding", initialList.length - feEachItems.size, "new rows)");
    reconcileEachItems(wrapper, state2, initialList);
  } else {
    console.log("[wireEachFromArray] \u2192 MATCHED path (no reconcile needed)");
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
  if (el.hasAttribute(WIRED_MARKER2)) {
    console.log("[wireElement] SKIP (already wired):", el.tagName, el.id);
    return;
  }
  const attrs = el.getAttributeNames().filter((n) => n.startsWith("data-state-"));
  console.log("[wireElement] WIRE:", el.tagName, el.id, attrs);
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
  console.log("[wireTree]", {
    root: root instanceof Document ? "Document" : `${root.tagName}${root.id ? "#" + root.id : ""}`,
    descendants: root.querySelectorAll("*").length
  });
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

// src/fe/persist/handleStorageEvent.ts
function handleStorageEvent(e) {
  if (!e.key) return;
  if (e.storageArea !== localStorage) return;
  const entries = signalsByKey.get(e.key);
  if (!entries) return;
  if (e.newValue === null) {
    for (const { signal, initial } of entries) signal.set(initial);
    return;
  }
  let parsed;
  try {
    parsed = JSON.parse(e.newValue);
  } catch {
    return;
  }
  for (const { signal } of entries) {
    signal.set(parsed);
  }
}

// src/fe/persist/handleVisibilityChange.ts
function handleVisibilityChange() {
  if (document.visibilityState === "hidden") {
    flushPersistWrites();
    return;
  }
  if (document.visibilityState !== "visible") return;
  for (const [key, entries] of signalsByKey) {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      for (const { signal, initial } of entries) signal.set(initial);
      continue;
    }
    try {
      const parsed = JSON.parse(raw);
      for (const { signal } of entries) signal.set(parsed);
    } catch {
    }
  }
}

// src/fe/persist/startStorageSync.ts
var storageSyncStarted = false;
function startStorageSync() {
  if (storageSyncStarted) return;
  storageSyncStarted = true;
  if (typeof window === "undefined") return;
  window.addEventListener("storage", handleStorageEvent);
  document.addEventListener("visibilitychange", handleVisibilityChange);
}
function resetStorageSync() {
  storageSyncStarted = false;
}

export {
  writePersist,
  flushPersistWrites,
  SUBSCRIBERS,
  getSubscribers,
  state,
  flushScheduler,
  batchDepth,
  flushing,
  deferNotify,
  batch,
  resetBatch,
  makeDomContext,
  domSettled,
  getEachState,
  wireOnChange,
  wireTree,
  startStorageSync,
  resetStorageSync
};
