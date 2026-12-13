// Spell out ECMAScript whitespace so recipe consumers get the same result with other regex engines.
const text = {
  type: 'string',
  minLength: 1,
  pattern: '[^\\u0009-\\u000D\\u0020\\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000\\uFEFF]',
};
const id = { type: 'string', pattern: '^[a-zA-Z][a-zA-Z0-9_-]*$' };
const variantClasses = { default: 'pl-button', primary: 'pl-button pl-button-primary' };
const shape = (properties) => ({
  type: 'object', additionalProperties: false, required: Object.keys(properties), properties,
});
const literal = (value) => ({ const: value });

const buttonProperties = shape({ label: text, variant: { enum: Object.keys(variantClasses) } });
const button = shape({ component: literal('button'), id, props: buttonProperties });
const modalSlots = shape({ title: text, body: text, close: button });
const modal = shape({ component: literal('modal'), id, slots: modalSlots });

export const scenarioId = 'toggle-modal';
export const recipeSchema = shape({
  scenario: literal(scenarioId),
  trigger: button,
  target: id,
  modal,
});

export const contracts = {
  button: {
    element: 'button',
    author: buttonProperties,
    variants: variantClasses,
    slots: { label: 'text' },
    runtimeByScenario: { [scenarioId]: { trigger: ['aria-expanded', 'aria-controls', 'pl-active'] } },
    accessibility: ['Visible text supplies the accessible name.', 'Uses type=button.'],
  },
  modal: {
    element: 'dialog',
    author: shape({ id, slots: modalSlots }),
    variants: { default: 'pl-modal' },
    slots: modalSlots.properties,
    runtime: ['open', 'native-modality', 'focus', 'scroll-lock'],
    accessibility: ['aria-labelledby references the visible title.', 'Contains a named close button.', 'Focus enters the dialog and returns to the trigger.'],
  },
};

export const relations = [
  { source: 'trigger', target: 'modal', attribute: 'data-pl-toggle', targetProperty: 'id' },
  { source: 'modal.slots.close', target: 'modal', attribute: 'data-pl-modal-close', relationship: 'ancestor' },
  { source: 'modal', target: 'modal.slots.title', attribute: 'aria-labelledby', targetProperty: 'generatedTitleId' },
];

function validate(schema, value, path = 'recipe') {
  if (Object.hasOwn(schema, 'const') && value !== schema.const) throw new TypeError(`Invalid ${path}`);
  if (schema.enum && !schema.enum.includes(value)) throw new TypeError(`Invalid ${path}`);
  if (schema.type === 'string') {
    if (typeof value !== 'string' || (schema.minLength && [...value].length < schema.minLength) ||
        (schema.pattern && !new RegExp(schema.pattern).test(value))) throw new TypeError(`Invalid ${path}`);
  }
  if (schema.type === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError(`Invalid ${path}`);
    for (const key of Object.keys(value)) {
      if (!Object.hasOwn(schema.properties, key)) throw new TypeError(`Unknown property ${path}.${key}`);
    }
    for (const [key, property] of Object.entries(schema.properties)) {
      if (!Object.hasOwn(value, key)) throw new TypeError(`Missing property ${path}.${key}`);
      validate(property, value[key], `${path}.${key}`);
    }
  }
}

const escape = (value) => value.replace(/[&<>"']/g, (char) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function createRecipeRenderer(existingIds = []) {
  const occupied = new Set(existingIds);
  return (recipe) => {
    validate(recipeSchema, recipe);
    const { trigger, target, modal } = recipe;
    if (target !== modal.id) throw new TypeError('Toggle target must reference the modal in this recipe');
    const { title, body, close } = modal.slots;
    const titleId = `${modal.id}-title`;
    const ids = [trigger.id, modal.id, titleId, close.id];
    if (new Set(ids).size !== ids.length || ids.some((value) => occupied.has(value))) {
      throw new TypeError('Duplicate HTML ID in Modal recipe');
    }
    for (const value of ids) occupied.add(value);
    const renderButton = ({ id, props }, action) =>
      `<button id="${id}" class="${variantClasses[props.variant]}" type="button" ${action}>${escape(props.label)}</button>`;
    return `${renderButton(trigger, `data-pl-toggle="#${target}"`)}
<dialog id="${modal.id}" class="pl-modal" data-pl-modal aria-labelledby="${titleId}">
  <div class="pl-modal-dialog">
    <div class="pl-modal-header">
      <h2 id="${titleId}" class="pl-modal-title">${escape(title)}</h2>
    </div>
    <div class="pl-modal-body">
      <p>${escape(body)}</p>
    </div>
    <div class="pl-modal-footer">
      ${renderButton(close, 'data-pl-modal-close')}
    </div>
  </div>
</dialog>`;
  };
}

export function exampleRecipe(locale = 'en') {
  const [label, title, body, close] = locale === 'pl'
    ? ['Otwórz modal', 'Szczegóły projektu', 'Tutaj znajdują się informacje o projekcie.', 'Zamknij']
    : ['Open modal', 'Project details', 'Project information goes here.', 'Close'];
  const target = 'demo-toggle-modal';
  return {
    scenario: scenarioId,
    trigger: { component: 'button', id: `${target}-trigger`, props: { label, variant: 'primary' } },
    target,
    modal: { component: 'modal', id: target, slots: {
      title, body, close: { component: 'button', id: `${target}-close`, props: { label: close, variant: 'default' } },
    } },
  };
}
