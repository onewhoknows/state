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

// src/be/onEvent.ts
function onEvent(eventName, action, config) {
  const payload = {
    id: getId(action, "onEvent"),
    args: config?.args ?? []
  };
  const opts = config?.options;
  if (opts !== void 0) {
    if (typeof opts === "boolean") {
      if (opts) payload.options = { capture: true };
    } else if (Object.keys(opts).length > 0) {
      payload.options = opts;
    }
  }
  return {
    [`data-state-on-${eventName}`]: JSON.stringify(payload)
  };
}

// src/be/onMount.ts
function onMount(action, config) {
  const payload = {
    id: getId(action, "onMount"),
    args: config?.args ?? []
  };
  return {
    "data-state-on-mount": JSON.stringify(payload)
  };
}

// src/be/onChange.ts
function onChange(listener) {
  return {
    "data-state-on-change": getId(listener, "onChange")
  };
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

// src/be/model.ts
function model(signal) {
  return { "data-state-model": getId(signal, "model") };
}
export {
  model,
  onChange,
  onEvent,
  onMount,
  setAttribute,
  setHtml,
  setSignal,
  setText
};
