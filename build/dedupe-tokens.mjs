// Derived tokens (the `derived` mixin) must be redeclared on every element where the theme, style or
// accent changes, so Sass emits the same block many times. This merges the copies into one rule with a
// selector list, placed right before the first copy. Each selector keeps its own specificity, so the
// only thing that could change is order: a copy is merged only if no declaration of the same tokens
// with a different value sits between the merged rule and the copy's original place.
import postcss from 'postcss';
import * as sass from 'sass';

let signature = null;

/** Declaration key with whitespace normalized (nested rules indent multi-line values differently). */
const key = (decl) => `${decl.prop}:${decl.value.replace(/\s+/g, ' ')}`;

/** Declarations of the derived block, as "prop:value" strings in order. */
function derivedSignature(loadPath) {
  if (signature) return signature;
  const css = sass.compileString("@use 'tokens-mixins' as t;\n.x {\n  @include t.derived;\n}", { loadPaths: [loadPath], style: 'expanded' }).css;
  signature = [];
  postcss.parse(css).walkDecls((decl) => signature.push(key(decl)));
  return signature;
}

/** Index where the derived block starts inside a rule's declarations, or -1. */
function blockStart(decls, sig) {
  const keys = decls.map(key);
  outer: for (let i = 0; i <= keys.length - sig.length; i++) {
    for (let j = 0; j < sig.length; j++) if (keys[i + j] !== sig[j]) continue outer;
    return i;
  }
  return -1;
}

export function dedupeDerived(css, loadPath) {
  const sig = derivedSignature(loadPath);
  const props = new Set(sig.map((s) => s.slice(0, s.indexOf(':'))));
  const root = postcss.parse(css);

  // Document order of every rule; derived copies found along the way.
  const rules = [];
  const copies = [];
  root.walkRules((rule) => {
    if (rule.parent?.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return;
    const decls = rule.nodes.filter((n) => n.type === 'decl');
    const start = blockStart(decls, sig);
    const entry = { rule, decls, start, index: rules.length };
    rules.push(entry);
    if (start >= 0) copies.push(entry);
  });
  if (copies.length < 2) return css;

  // A conflict is a declaration of a derived token with a different value; identical ones can't change the result.
  const same = new Set(sig);
  const isConflict = (entry, from = 0, to = entry.decls.length) =>
    entry.decls.slice(from, to).some((d) => props.has(d.prop) && !same.has(key(d)));

  let saved = 0;
  const byParent = new Map();
  for (const copy of copies) {
    const list = byParent.get(copy.rule.parent) || [];
    list.push(copy);
    byParent.set(copy.rule.parent, list);
  }

  for (let list of byParent.values()) {
    // Several groups per parent: copies that can't join one group may start the next.
    while (list.length > 1) {
      const anchorIndex = list.findIndex((c) => !isConflict(c, 0, c.start));
      if (anchorIndex < 0) break;
      const anchor = list[anchorIndex];
      const merged = [anchor];
      for (const copy of list.slice(anchorIndex + 1)) {
        if (isConflict(copy, 0, copy.start)) continue;
        if (rules.slice(anchor.index, copy.index).some((entry) => isConflict(entry))) continue;
        merged.push(copy);
      }
      list = list.slice(anchorIndex + 1).filter((copy) => !merged.includes(copy));
      if (merged.length < 2) continue;

      const selectors = [];
      for (const copy of merged) {
        for (const selector of copy.rule.selectors) if (!selectors.includes(selector)) selectors.push(selector);
      }
      const group = postcss.rule({ selectors });
      for (const decl of anchor.decls.slice(anchor.start, anchor.start + sig.length)) group.append(decl.clone());
      anchor.rule.before(group);

      for (const copy of merged) {
        copy.decls.slice(copy.start, copy.start + sig.length).forEach((decl) => decl.remove());
        if (!copy.rule.nodes.some((n) => n.type !== 'comment')) copy.rule.remove();
      }
      saved += merged.length - 1;
    }
  }

  return saved > 0 ? root.toResult().css : css;
}
