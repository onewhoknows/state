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

export {
  parseSelector,
  matchesChain,
  walkVnode,
  find,
  readAttr,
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
