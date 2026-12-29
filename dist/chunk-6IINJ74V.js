// src/testing/getOnEvent.ts
function getOnEvent(el, eventName) {
  const raw = el.getAttribute(`data-state-on-${eventName}`);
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
function getOnChange(el) {
  const raw = el.getAttribute("data-state-on-change");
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
function getOnMount(el) {
  const raw = el.getAttribute("data-state-on-mount");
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
function getSetText(el) {
  return el.getAttribute("data-state-text");
}

// src/testing/getModel.ts
function getModel(el) {
  return el.getAttribute("data-state-model");
}

// src/testing/getSetAttribute.ts
function getSetAttribute(el) {
  const raw = el.getAttribute("data-state-attribute");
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
function getSetHtml(el) {
  return el.getAttribute("data-state-html");
}

// src/testing/getEachConfig.ts
function getEachConfig(el) {
  const list = el.getAttribute("data-state-each");
  const key = el.getAttribute("data-state-key");
  if (list === null || key === null) return null;
  return { list, key };
}

// src/testing/getEachTemplate.ts
function getEachTemplate(el) {
  return el.querySelector("template[data-each-template]");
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
function getStateAttrs(el) {
  const out = {};
  for (const name of el.getAttributeNames()) {
    if (!isStateAttr(name)) continue;
    const raw = el.getAttribute(name);
    if (raw === null) continue;
    try {
      out[name] = JSON.parse(raw);
    } catch {
      out[name] = raw;
    }
  }
  return out;
}

export {
  getOnEvent,
  getOnChange,
  getOnMount,
  getSetText,
  getModel,
  getSetAttribute,
  getSetHtml,
  getEachConfig,
  getEachTemplate,
  getStateAttrs
};
