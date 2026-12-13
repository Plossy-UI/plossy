import { escape, object, requireValid } from './validation.mjs';

const common = ['name', 'label', 'required', 'disabled'];
export const formProps = {
  form: ['action', 'method', 'validate', 'submitLabel', 'resetLabel'],
  field: [...common, 'type', 'initialValue', 'initialChecked'],
  combobox: [...common, 'multiple', 'options', 'initialSelection'],
};

export const formNode = (kind) => Object.hasOwn(formProps, kind);
const inputTypes = ['text', 'number', 'email', 'checkbox', 'password'];
const reserved = new Set([
  'action', 'method', 'elements', 'length', 'submit', 'requestSubmit', 'reset', 'checkValidity', 'reportValidity',
  'id', 'className', 'classList', 'style', 'dataset', 'tagName', 'nodeType', 'ownerDocument', 'parentNode',
  'parentElement', 'isConnected', 'matches', 'closest', 'contains', 'getRootNode', 'querySelector',
  'querySelectorAll', 'getAttribute', 'setAttribute', 'hasAttribute', 'removeAttribute',
  'addEventListener', 'removeEventListener', 'dispatchEvent', 'constructor', 'prototype', '__proto__',
]);
const named = (value) => typeof value === 'string' && /^[A-Za-z][A-Za-z0-9_.\[\]-]*$/.test(value) && !reserved.has(value);
const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;
const number = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?$/;
const actionPath = /^\/(?:[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*\/)*(?:[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*)?$/;

function booleans(props, keys, path) {
  for (const key of keys) {
    if (Object.hasOwn(props, key)) requireValid(typeof props[key] === 'boolean', `${path}.${key}`, 'expected boolean');
  }
}

export function validateFormNode(node, props, form, path) {
  const at = `${path}.props`;
  if (node.kind === 'form') {
    requireValid(!form, path, 'nested forms are invalid');
    if (Object.hasOwn(props, 'action')) requireValid(typeof props.action === 'string' && actionPath.test(props.action), `${at}.action`, 'expected a site-root path without query or fragment');
    if (Object.hasOwn(props, 'method')) requireValid(['get', 'post'].includes(props.method), `${at}.method`, 'expected get or post');
    for (const key of ['submitLabel', 'resetLabel']) {
      if (Object.hasOwn(props, key)) requireValid(nonempty(props[key]), `${at}.${key}`, 'expected a button label');
    }
    booleans(props, ['validate'], at);
    return;
  }
  requireValid(form, path, 'field must belong to a form');
  requireValid(named(node.id), `${path}.id`, 'reserved form control identifier');
  requireValid(named(props.name), `${at}.name`, 'invalid or reserved form control name');
  requireValid(nonempty(props.label), `${at}.label`, 'expected an accessible label');
  if (node.kind === 'field') {
    booleans(props, ['required', 'disabled', 'initialChecked'], at);
    requireValid(inputTypes.includes(props.type), `${at}.type`, 'unsupported input type');
    if (props.type === 'password') requireValid(form.props?.method === 'post', at, 'password controls require a POST form');
    if (Object.hasOwn(props, 'initialChecked')) requireValid(props.type === 'checkbox', `${at}.initialChecked`, 'expected a checkbox');
    if (Object.hasOwn(props, 'initialValue')) {
      const value = props.initialValue;
      const valid = typeof value === 'string' && !/[\u0000\r\n]/.test(value) &&
        (props.type === 'number' ? value === '' || (number.test(value) && Number.isFinite(Number(value)))
          : props.type === 'text' || props.type === 'checkbox');
      requireValid(valid, `${at}.initialValue`, 'invalid design default for this input type');
    }
    return;
  }

  booleans(props, ['required', 'disabled', 'multiple'], at);
  requireValid(Array.isArray(props.options) && props.options.length > 0, `${at}.options`, 'expected a non-empty list of static options');
  const options = new Map();
  for (const [i, option] of props.options.entries()) {
    const field = `${at}.options[${i}]`;
    object(option, ['value', 'label', 'disabled'], field);
    requireValid(typeof option.value === 'string' && !/[\u0000\r\n]/.test(option.value) && !options.has(option.value), field, 'expected a unique option value');
    requireValid(nonempty(option.label), `${field}.label`, 'expected an option label');
    requireValid(option.value !== '' || !props.multiple, `${field}.value`, 'placeholder is supported only for single selection');
    requireValid(option.value !== '' || i === 0, `${field}.value`, 'placeholder must be the first option');
    booleans(option, ['disabled'], field);
    options.set(option.value, option);
  }
  if (Object.hasOwn(props, 'initialSelection')) {
    const chosen = props.initialSelection;
    requireValid(Array.isArray(chosen) && (props.multiple || chosen.length === 1) &&
      new Set(chosen).size === chosen.length &&
      chosen.every((value) => options.has(value) && !options.get(value).disabled),
    `${at}.initialSelection`, 'expected unique enabled option values');
  }
}

export function renderField(node, attributes) {
  const props = node.props;
  const label = `<label class="pl-form-label${props.required ? ' pl-form-required' : ''}" for="${node.id}">${escape(props.label)}</label>`;
  const field = `${attributes} name="${escape(props.name)}"${props.required ? ' required' : ''}${props.disabled ? ' disabled' : ''}`;
  if (node.kind === 'field') {
    const value = Object.hasOwn(props, 'initialValue') ? ` value="${escape(props.initialValue)}"` : '';
    const checked = props.initialChecked ? ' checked' : '';
    if (props.type === 'checkbox') {
      return `<label class="pl-form-check"><input ${field} class="pl-checkbox" type="checkbox"${value}${checked}>${escape(props.label)}</label>`;
    }
    return `<div class="pl-form-field">${label}<input ${field} class="pl-input" type="${props.type}"${value}></div>`;
  }
  const selected = new Set(props.initialSelection || []);
  const options = props.options.map((option) =>
    `<option value="${escape(option.value)}"${option.disabled ? ' disabled' : ''}${selected.has(option.value) ? ' selected' : ''}>${escape(option.label)}</option>`).join('\n');
  return `<div class="pl-form-field">${label}<select ${field} class="pl-select" data-pl-combobox${props.multiple ? ' multiple' : ''}>\n${options}\n</select></div>`;
}
