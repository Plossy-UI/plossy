export const escape = (value) => value.replace(/[&<>"']/g, (char) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function requireValid(condition, path, message) {
  if (!condition) throw new TypeError(`${path}: ${message}`);
}
export function object(value, keys, path) {
  requireValid(value !== null && typeof value === 'object' && !Array.isArray(value), path, 'expected object');
  for (const key of Object.keys(value)) requireValid(keys.includes(key), `${path}.${key}`, 'unknown property');
}

