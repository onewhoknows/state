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
    }
  } finally {
    flushing = false;
  }
}

// src/fe/persist.ts
function createPersist(config) {
  if ("localStorage" in config) {
    return { type: "localStorage", key: config.localStorage };
  }
  return { type: "sessionStorage", key: config.sessionStorage };
}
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
function writePersist(info, value) {
  try {
    const storage = info.type === "localStorage" ? globalThis.localStorage : globalThis.sessionStorage;
    if (!storage) return;
    storage.setItem(info.key, JSON.stringify(value));
  } catch {
  }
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
    set: (next) => {
      const newValue = typeof next === "function" ? next(value) : next;
      if (Object.is(newValue, value)) return;
      value = newValue;
      if (persist) writePersist(persist, value);
      if (shouldDefer()) {
        deferNotify(s);
      } else {
        for (const fn of Array.from(subscribers)) fn(value);
      }
    },
    subscribe: (fn) => {
      subscribers.add(fn);
      fn(value);
      return () => {
        subscribers.delete(fn);
      };
    }
  };
  attachSubscribers(s, subscribers);
  return s;
}

// src/fe/computed.ts
function computed(fn) {
  let value;
  let cached = false;
  const deps = [];
  const subscribers = /* @__PURE__ */ new Set();
  const recompute = () => {
    if (cached) return;
    const tracked = /* @__PURE__ */ new Set();
    value = withTracking(fn, tracked);
    if (deps.length === 0) {
      for (const dep of tracked) {
        deps.push(dep);
        let isInitial = true;
        dep.subscribe(() => {
          if (isInitial) {
            isInitial = false;
            return;
          }
          const oldValue = value;
          cached = false;
          recompute();
          if (!Object.is(oldValue, value)) {
            for (const sub of Array.from(subscribers)) sub(value);
          }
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
    }
  };
  attachSubscribers(c, subscribers);
  return c;
}

// src/fe/action.ts
function action(fn) {
  return Object.assign(fn, { __kind: "action" });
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

// src/runtime/wireElement.ts
var WIRED_MARKER = "data-state-wired";
var ON_PREFIX = "data-state-on-";
var TEXT_ATTR = "data-state-text";
var ATTR_ATTR = "data-state-attribute";
var MODEL_ATTR = "data-state-model";
var HTML_ATTR = "data-state-html";
function wireElement(el) {
  if (el.hasAttribute(WIRED_MARKER)) return;
  wireSet(el);
  wireText(el);
  wireAttribute(el);
  wireModel(el);
  wireOn(el);
  wireHtml(el);
  el.setAttribute(WIRED_MARKER, "");
}
function wireText(el) {
  const id = el.getAttribute(TEXT_ATTR);
  if (!id) return;
  const source = lookup(id);
  if (!source || source.__kind !== "signal" && source.__kind !== "computed") return;
  source.subscribe((value) => {
    el.textContent = String(value);
  });
}
function wireAttribute(el) {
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
function wireOn(el) {
  for (const name of el.getAttributeNames()) {
    if (!name.startsWith(ON_PREFIX)) continue;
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
      const action2 = lookup(actionId);
      if (action2 && action2.__kind === "action") {
        ;
        action2(e, ...actionArgs);
      }
    };
    if (options && Object.keys(options).length > 0) {
      el.addEventListener(eventName, listener, options);
    } else {
      el.addEventListener(eventName, listener);
    }
  }
}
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

// src/runtime/wireTree.ts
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
}

// src/runtime/runOnDemand.ts
function runOnDemand(root = document) {
  wireTree(root);
}
export {
  action,
  batch,
  computed,
  register,
  runOnDemand,
  runOnPageLoad,
  signal,
  transferSignals
};
