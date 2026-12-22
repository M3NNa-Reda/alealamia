import { lookupArabic } from "./translate.js";

const ATTRS = ["placeholder", "title", "aria-label", "alt"];
const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE", "PRE", "NOSCRIPT"]);
const textState = new WeakMap(); // Text -> { orig, out }
const attrState = new WeakMap(); // Element -> { [attr]: { orig, out } }
let observer = null;
let active = false;

const skipped = (el) => !el || SKIP.has(el.tagName) || !!el.closest?.("[data-no-translate]");

function doText(node) {
  if (skipped(node.parentElement)) return;
  const cur = node.nodeValue;
  const rec = textState.get(node);
  if (rec && cur === rec.out) return;
  const out = lookupArabic(cur);
  if (out == null) { textState.delete(node); return; }
  textState.set(node, { orig: cur, out });
  node.nodeValue = out;
}

function doAttrs(el) {
  if (skipped(el)) return;
  let rec = attrState.get(el);
  for (const a of ATTRS) {
    if (!el.hasAttribute(a)) continue;
    const cur = el.getAttribute(a);
    if (rec?.[a] && rec[a].out === cur) continue;
    const out = lookupArabic(cur);
    if (out == null) { if (rec) delete rec[a]; continue; }
    if (!rec) { rec = {}; attrState.set(el, rec); }
    rec[a] = { orig: cur, out };
    el.setAttribute(a, out);
  }
}

function walk(root) {
  if (root.nodeType === 3) { doText(root); return; }
  if (root.nodeType !== 1) return;
  doAttrs(root);
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let n = tw.nextNode();
  while (n) {
    if (n.nodeType === 3) doText(n); else doAttrs(n);
    n = tw.nextNode();
  }
}

function restore(root) {
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let n = tw.currentNode;
  while (n) {
    if (n.nodeType === 3) {
      const r = textState.get(n);
      if (r && n.nodeValue === r.out) n.nodeValue = r.orig;
      textState.delete(n);
    } else {
      const r = attrState.get(n);
      if (r) for (const a of Object.keys(r)) if (n.getAttribute(a) === r[a].out) n.setAttribute(a, r[a].orig);
      attrState.delete(n);
    }
    n = tw.nextNode();
  }
}

export function startDomTranslation(root = document.body) {
  if (active) return;
  active = true;
  walk(root);
  observer = new MutationObserver((records) => {
    if (!active) return;
    observer.disconnect();
    for (const r of records) {
      if (r.type === "characterData") doText(r.target);
      else if (r.type === "attributes") doAttrs(r.target);
      else r.addedNodes.forEach(walk);
    }
    observe(root);
  });
  observe(root);
}

function observe(root) {
  observer.observe(root, {
    subtree: true, childList: true, characterData: true,
    attributes: true, attributeFilter: ATTRS,
  });
}

export function stopDomTranslation(root = document.body) {
  if (!active) return;
  active = false;
  observer?.disconnect();
  observer = null;
  restore(root);
}
