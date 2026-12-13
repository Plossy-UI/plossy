// Targets whose children may be replaced or whose position in the DOM may change.
export function isContentTarget(host, target) {
  return target instanceof Element &&
    !Element.prototype.matches.call(target, 'html, head, body') &&
    !Node.prototype.contains.call(target, host);
}

export function isTextOutput(host, target) {
  const protectedContent = 'main, nav, header, footer, form, input, select, textarea, button, dialog, iframe, script, style';
  return isContentTarget(host, target) &&
    !Element.prototype.matches.call(target, protectedContent) &&
    !Element.prototype.querySelector.call(target, protectedContent);
}
