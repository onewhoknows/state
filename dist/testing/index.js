// src/fe/scheduler.ts
var pendingComputeds = /* @__PURE__ */ new Set();
var isFlushing = false;
function resetScheduler() {
  pendingComputeds.clear();
  isFlushing = false;
}

// src/runtime/registry.ts
var registry = /* @__PURE__ */ new Map();
function clearRegistry() {
  registry.clear();
}

// src/fe/persist/signalsByKey.ts
var signalsByKey = /* @__PURE__ */ new Map();

// src/fe/persist/startStorageSync.ts
var storageSyncStarted = false;
function resetStorageSync() {
  storageSyncStarted = false;
}

// src/testing/testState.ts
function testState() {
  clearRegistry();
  signalsByKey.clear();
  resetStorageSync();
  resetScheduler();
  try {
    localStorage.clear();
  } catch {
  }
  try {
    sessionStorage.clear();
  } catch {
  }
}

// src/testing/createMountContext.ts
function createMountContext(el) {
  return {
    doc: document,
    win: window,
    html: document.documentElement,
    body: document.body,
    el: el ?? document.createElement("div")
  };
}
export {
  createMountContext,
  testState
};
