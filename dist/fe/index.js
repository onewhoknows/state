// src/fe/tracking.ts
var currentTracker = null;
function track(source) {
  if (currentTracker !== null) {
    currentTracker.add(source);
  }
}
function withTracking(fn, tracker) {
  const prev = currentTracker;
  currentTracker = tracker;
  try {
    return fn();
  } finally {
    currentTracker = prev;
  }
}

// src/fe/subscribers.ts
var SUBSCRIBERS = /* @__PURE__ */ new WeakMap();
var EMPTY_SET = /* @__PURE__ */ new Set();
function attachSubscribers(source, set) {
  SUBSCRIBERS.set(source, set);
}
function getSubscribers(source) {
  return SUBSCRIBERS.get(source) ?? EMPTY_SET;
}

// src/fe/persist/signalsByKey.ts
var signalsByKey = /* @__PURE__ */ new Map();

// src/fe/persist/createPersist.ts
function createPersist(config) {
  if ("localStorage" in config) {
    return { type: "localStorage", key: config.localStorage };
  }
  return { type: "sessionStorage", key: config.sessionStorage };
}

// src/fe/persist/readPersist.ts
function readPersist(info) {
  try {
    const storage = info.type === "localStorage" ? globalThis.localStorage : globalThis.sessionStorage;
    if (!storage) return void 0;
    const raw = storage.getItem(info.key);
    if (raw === null) return void 0;
    return JSON.parse(raw);
  } catch {
    return void 0;
  }
}

// src/fe/persist/writePersist.ts
function writePersist(info, value) {
  try {
    const storage = info.type === "localStorage" ? globalThis.localStorage : globalThis.sessionStorage;
    if (!storage) return;
    storage.setItem(info.key, JSON.stringify(value));
  } catch {
  }
}

// src/fe/persist/registerPersistKey.ts
function registerPersistKey(key, signal2, initial) {
  let arr = signalsByKey.get(key);
  if (!arr) {
    arr = [];
    signalsByKey.set(key, arr);
  }
  arr.push({ signal: signal2, initial });
}

// src/fe/persist/handleStorageEvent.ts
function handleStorageEvent(e) {
  if (!e.key) return;
  if (e.storageArea !== localStorage) return;
  const entries = signalsByKey.get(e.key);
  if (!entries) return;
  if (e.newValue === null) {
    for (const { signal: signal2, initial } of entries) signal2.set(initial);
    return;
  }
  let parsed;
  try {
    parsed = JSON.parse(e.newValue);
  } catch {
    return;
  }
  for (const { signal: signal2 } of entries) {
    signal2.set(parsed);
  }
}

// src/fe/persist/handleVisibilityChange.ts
function handleVisibilityChange() {
  if (document.visibilityState !== "visible") return;
  for (const [key, entries] of signalsByKey) {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      for (const { signal: signal2, initial } of entries) {
        signal2.set(initial);
      }
      continue;
    }
    try {
      const parsed = JSON.parse(raw);
      for (const { signal: signal2 } of entries) {
        signal2.set(parsed);
      }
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

// src/fe/scheduler.ts
var pendingComputeds = /* @__PURE__ */ new Set();
var isFlushing = false;
function scheduleRecompute(c) {
  pendingComputeds.add(c);
}
function flushScheduler() {
  if (isFlushing) return;
  isFlushing = true;
  try {
    while (pendingComputeds.size > 0) {
      const batch2 = Array.from(pendingComputeds);
      pendingComputeds.clear();
      batch2.sort((a, b) => a._depth - b._depth);
      const oldValues = /* @__PURE__ */ new Map();
      for (const comp of batch2) {
        oldValues.set(comp, comp._peekValue());
        comp._forceRecompute();
      }
      for (const comp of batch2) {
        const oldVal = oldValues.get(comp);
        const newVal = comp._peekValue();
        if (!Object.is(oldVal, newVal)) {
          const subs = Array.from(getSubscribers(comp));
          for (const sub of subs) {
            sub(newVal);
          }
        }
      }
    }
  } finally {
    isFlushing = false;
  }
}

// src/fe/batch.ts
var batchDepth = 0;
var flushing = false;
var pendingSignals = /* @__PURE__ */ new Set();
function shouldDefer() {
  return batchDepth > 0 || flushing;
}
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
function flush() {
  if (flushing) return;
  flushing = true;
  try {
    while (pendingSignals.size > 0) {
      const signals = Array.from(pendingSignals);
      pendingSignals.clear();
      for (const sig of signals) {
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

// src/fe/signal.ts
function signal(initial, options) {
  let value = initial;
  const subscribers = /* @__PURE__ */ new Set();
  const persist = options ? createPersist(options) : void 0;
  if (persist) {
    const stored = readPersist(persist);
    if (stored !== void 0) value = stored;
  }
  const s = {
    __kind: "signal",
    get: () => {
      track(s);
      return value;
    },
    set: (newValue) => {
      if (Object.is(newValue, value)) return;
      value = newValue;
      if (persist) writePersist(persist, value);
      if (shouldDefer()) {
        deferNotify(s);
      } else {
        for (const fn of Array.from(subscribers)) fn(value);
        flushScheduler();
      }
    },
    update: (fn) => {
      const ctx = { ...makeDomContext(), value };
      s.set(fn(ctx));
    },
    subscribe: (fn) => {
      subscribers.add(fn);
      fn(value);
      return () => {
        subscribers.delete(fn);
      };
    },
    untrack: () => value
  };
  attachSubscribers(s, subscribers);
  if (persist) {
    registerPersistKey(persist.key, s, initial);
  }
  return s;
}

// src/fe/computed.ts
function computed(fn) {
  let value;
  let cached = false;
  let depth = 1;
  const deps = [];
  const subscribers = /* @__PURE__ */ new Set();
  const recompute = () => {
    if (cached) return;
    const tracked = /* @__PURE__ */ new Set();
    const ctx = makeDomContext();
    value = withTracking(() => fn(ctx), tracked);
    if (deps.length === 0) {
      let maxDepDepth = 0;
      for (const dep of tracked) {
        const depDepth = dep.__kind === "signal" ? 0 : dep._depth;
        if (depDepth > maxDepDepth) maxDepDepth = depDepth;
      }
      depth = maxDepDepth + 1;
      c._depth = depth;
      for (const dep of tracked) {
        deps.push(dep);
        let isInitial = true;
        dep.subscribe(() => {
          if (isInitial) {
            isInitial = false;
            return;
          }
          scheduleRecompute(c);
        });
      }
    }
    cached = true;
  };
  const c = {
    __kind: "computed",
    get: () => {
      recompute();
      track(c);
      return value;
    },
    subscribe: (fn2) => {
      subscribers.add(fn2);
      fn2(c.get());
      return () => {
        subscribers.delete(fn2);
      };
    },
    untrack: () => {
      recompute();
      return value;
    }
  };
  Object.assign(c, {
    _depth: depth,
    _peekValue: () => value,
    _forceRecompute: () => {
      cached = false;
      recompute();
    }
  });
  attachSubscribers(c, subscribers);
  return c;
}

// src/fe/eventListener.ts
function eventListener(fn) {
  return Object.assign(fn, { __kind: "action" });
}

// src/fe/mountListener.ts
function mountListener(fn) {
  return Object.assign(fn, { __kind: "action" });
}

// src/fe/changeListener.ts
function changeListener(fn) {
  let isSetup = false;
  const wrapped = (ctx) => {
    if (isSetup) {
      fn(ctx);
      return [];
    }
    isSetup = true;
    const tracked = /* @__PURE__ */ new Set();
    withTracking(() => fn(ctx), tracked);
    const unsubs = [];
    for (const dep of tracked) {
      let isInitial = true;
      const unsub = dep.subscribe(() => {
        if (isInitial) {
          isInitial = false;
          return;
        }
        fn(makeDomContext(ctx.el));
      });
      unsubs.push(unsub);
    }
    return unsubs;
  };
  return Object.assign(wrapped, { __kind: "action" });
}

// src/runtime/registry.ts
var registry = /* @__PURE__ */ new Map();
function register(state) {
  for (const value of Object.values(state)) {
    const id = value.__id;
    if (typeof id === "string") {
      registry.set(id, value);
    }
  }
}
function lookup(id) {
  return registry.get(id);
}

// src/fe/createSignals.ts
function createSignals(factory, options) {
  const result = factory();
  if (options?.id) {
    const prefix = options.id;
    for (const [key, val] of Object.entries(result)) {
      if (val && (typeof val === "object" || typeof val === "function") && "__kind" in val) {
        Object.assign(val, { __id: `${prefix}.${key}` });
      }
    }
    register(result);
  }
  return {
    ...result,
    dispose: () => {
      for (const val of Object.values(result)) {
        if (val && (typeof val === "object" || typeof val === "function") && "__kind" in val) {
          const kind = val.__kind;
          if (kind === "signal" || kind === "computed") {
            const subs = getSubscribers(val);
            subs.clear();
          }
        }
      }
    }
  };
}

// src/runtime/hydrate.ts
var STATE_SCRIPT_ID = "onewhoknows-state";
function hydrate() {
  const script = document.getElementById(STATE_SCRIPT_ID);
  if (!script || !script.textContent) return;
  let data;
  try {
    data = JSON.parse(script.textContent);
  } catch {
    console.error(`@onewhoknows/state: failed to parse #${STATE_SCRIPT_ID}`);
    return;
  }
  for (const [id, value] of Object.entries(data)) {
    const source = lookup(id);
    if (source && source.__kind === "signal") {
      source.set(value);
    }
  }
}

// src/runtime/transferSignals.ts
function kindOrder(v) {
  const kind = v?.__kind;
  if (kind === "signal") return 0;
  if (kind === "computed") return 1;
  return 2;
}
function transferSignals(oldProxy, newProxy) {
  const keys = Object.keys(oldProxy).sort(
    (a, b) => kindOrder(oldProxy[a]) - kindOrder(oldProxy[b])
  );
  for (const key of keys) {
    const oldVal = oldProxy[key];
    const newVal = newProxy[key];
    if (!oldVal || !newVal) continue;
    if (oldVal.__kind === "signal" && newVal.__kind === "signal") {
      const oldSig = oldVal;
      const newSig = newVal;
      newSig.set(oldSig.get());
      for (const sub of getSubscribers(oldSig)) {
        newSig.subscribe(sub);
      }
    } else if (oldVal.__kind === "computed" && newVal.__kind === "computed") {
      const oldComp = oldVal;
      const newComp = newVal;
      for (const sub of getSubscribers(oldComp)) {
        newComp.subscribe(sub);
      }
    }
  }
}

// src/runtime/wire/wireOnChange.ts
var ON_CHANGE_ATTR = "data-state-on-change";
var WIRED_MARKER = "data-state-on-change-wired";
function wireOnChange(el) {
  if (el.hasAttribute(WIRED_MARKER)) return;
  const id = el.getAttribute(ON_CHANGE_ATTR);
  if (!id) return;
  const listener = lookup(id);
  if (!listener || listener.__kind !== "action") return;
  const ctx = makeDomContext(el);
  const result = listener(ctx);
  el.__changeListenerUnsubs = Array.isArray(result) ? result : [];
  el.setAttribute(WIRED_MARKER, "");
}

// src/runtime/rewireChangeListeners.ts
function rewireChangeListeners() {
  if (typeof document === "undefined") return;
  for (const el of document.querySelectorAll("[data-state-on-change]")) {
    const unsubs = el.__changeListenerUnsubs;
    if (unsubs && unsubs.length > 0) {
      for (const unsub of unsubs) unsub();
    }
    ;
    el.__changeListenerUnsubs = [];
    el.removeAttribute("data-state-on-change-wired");
    wireOnChange(el);
  }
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
    const signal2 = lookup(signalId);
    if (signal2 && signal2.__kind === "signal") {
      signal2.set(value);
    }
  }
}

// src/runtime/wire/wireText.ts
var TEXT_ATTR = "data-state-text";
function wireText(el) {
  const id = el.getAttribute(TEXT_ATTR);
  if (!id) return;
  const source = lookup(id);
  if (!source || source.__kind !== "signal" && source.__kind !== "computed") return;
  source.subscribe((value) => {
    el.textContent = String(value);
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
  const cond = lookup(condId);
  if (!cond || cond.__kind !== "signal" && cond.__kind !== "computed") return;
  if (typeof obj.value === "string") {
    const staticValue = obj.value;
    cond.subscribe((flag) => {
      if (flag) el.setAttribute(name, staticValue);
      else el.removeAttribute(name);
    });
    return;
  }
  if (typeof obj.valueSignal === "string") {
    const valueSig = lookup(obj.valueSignal);
    if (!valueSig || valueSig.__kind !== "signal" && valueSig.__kind !== "computed") return;
    cond.subscribe((flag) => {
      if (flag) el.setAttribute(name, String(valueSig.get()));
      else el.removeAttribute(name);
    });
    valueSig.subscribe((v) => {
      if (cond.get()) {
        el.setAttribute(name, String(v));
      }
    });
  }
}

// src/runtime/wire/wireModel.ts
var MODEL_ATTR = "data-state-model";
function wireModel(el) {
  const id = el.getAttribute(MODEL_ATTR);
  if (!id) return;
  const source = lookup(id);
  if (!source || source.__kind !== "signal") return;
  if (!(el instanceof HTMLInputElement) && !(el instanceof HTMLTextAreaElement)) return;
  const input = el;
  source.subscribe((v) => {
    input.value = String(v ?? "");
  });
  input.addEventListener("input", () => {
    ;
    source.set(input.value);
  });
}

// src/runtime/wire/wireOnEvent.ts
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
    const actionArgs = Array.isArray(payload.args) ? payload.args : [];
    const options = payload.options;
    const listener = (e) => {
      const action = lookup(actionId);
      if (action && action.__kind === "action") {
        ;
        action(e, ...actionArgs);
      }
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
  const source = lookup(id);
  if (!source || source.__kind !== "signal" && source.__kind !== "computed") return;
  const apply = (value) => {
    el.innerHTML = String(value ?? "");
    for (const descendant of Array.from(el.querySelectorAll("*"))) {
      if (hasStateAttribute(descendant)) {
        wireElement(descendant);
      }
    }
  };
  apply(source.get());
  source.subscribe(apply);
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
  const args = Array.isArray(payload.args) ? payload.args : [];
  const context = makeDomContext(el);
  action(context, ...args);
}

// src/runtime/wire/wireElement.ts
var WIRED_MARKER2 = "data-state-wired";
function wireElement(el) {
  if (el.hasAttribute(WIRED_MARKER2)) return;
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

// src/runtime/runOnPageLoad.ts
async function runOnPageLoad() {
  if (typeof document === "undefined") return;
  if (document.readyState === "loading") {
    await new Promise((resolve) => {
      document.addEventListener("DOMContentLoaded", () => resolve(), { once: true });
    });
  }
  hydrate();
  wireTree(document);
  startStorageSync();
}

// src/runtime/runOnDemand.ts
function runOnDemand(root = document) {
  wireTree(root);
}
export {
  batch,
  changeListener,
  computed,
  createSignals,
  eventListener,
  mountListener,
  register,
  rewireChangeListeners,
  runOnDemand,
  runOnPageLoad,
  signal,
  transferSignals
};
