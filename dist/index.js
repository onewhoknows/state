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

// src/fe/signal.ts
function signal(initial) {
  let value = initial;
  const subscribers = /* @__PURE__ */ new Set();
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
      for (const fn of Array.from(subscribers)) fn(value);
    },
    subscribe: (fn) => {
      subscribers.add(fn);
      fn(value);
      return () => {
        subscribers.delete(fn);
      };
    }
  };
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
  return c;
}

// src/fe/action.ts
function action(fn) {
  return Object.assign(fn, { __kind: "action" });
}
export {
  action,
  computed,
  signal
};
