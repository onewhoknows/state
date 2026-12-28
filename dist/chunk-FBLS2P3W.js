// src/fe/persist/signalsByKey.ts
var signalsByKey = /* @__PURE__ */ new Map();

// src/fe/persist/removePersistSignal.ts
function removePersistSignal(sig) {
  for (const [key, entries2] of signalsByKey) {
    const idx = entries2.findIndex((e) => e.signal === sig);
    if (idx !== -1) {
      entries2.splice(idx, 1);
      if (entries2.length === 0) signalsByKey.delete(key);
    }
  }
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
function clearRegistry() {
  registry.clear();
}
function entries() {
  return Array.from(registry.entries());
}
function unregister(id) {
  const val = registry.get(id);
  if (val && (val.__kind === "signal" || val.__kind === "array" || val.__kind === "object")) {
    removePersistSignal(val);
  }
  registry.delete(id);
}

export {
  signalsByKey,
  removePersistSignal,
  register,
  lookup,
  clearRegistry,
  entries,
  unregister
};
