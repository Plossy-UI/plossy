import { Component, register, $, uid, t, langOf, parseOptions } from '../core.js';
import { MAX_TIMER_DELAY } from '../timers.js';
import icons from '../icons-ui.js';

const svg = (name) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ''}</svg>`;

const escapeHtml = (str) => String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function formatSize(bytes, lang = 'en') {
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  while (bytes >= 1024 && i < units.length - 1) {
    bytes /= 1024;
    i++;
  }
  return `${bytes.toLocaleString(lang, { maximumFractionDigits: i ? 1 : 0 })} ${units[i]}`;
}

function typeIcon(file) {
  const type = file.type || '';
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/')) return 'film';
  if (type.startsWith('audio/')) return 'music';
  if (/^(zip|rar|7z|tar|gz)$/.test(ext)) return 'package';
  if (/^(js|ts|json|html|css|scss|xml|php|py)$/.test(ext)) return 'code';
  if (/^(csv|xls|xlsx|ods)$/.test(ext)) return 'table';
  if (type === 'application/pdf' || type.startsWith('text/') || /^(doc|docx|odt|rtf|md)$/.test(ext)) return 'file-text';
  return 'file';
}

function matchesAccept(file, accept) {
  const rules = String(accept || '')
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean);
  if (!rules.length) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || '').toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

/**
 * Upload: drop zone with a file list (.pl-upload-list is created right after the zone).
 */
class Upload extends Component {
  static defaults = {
    multiple: null, // default: the input's `multiple` attribute
    accept: '', // e.g. "image/*, .pdf" (default: the input's `accept` attribute)
    maxSize: 0, // MB, 0 = no limit
    maxFiles: 0, // 0 = no limit
    url: '', // upload URL (XHR)
    name: 'file', // FormData field name
    method: 'POST',
    auto: true, // upload right after selecting
    thumbnails: true,
    list: '', // selector of a custom file list
    messages: true, // show error messages under the zone
    timeout: 120, // seconds without progress or a response, 0 = no limit
  };
  static sameOrigin = ['url'];
  static schema = {
    maxSize: { type: 'number', min: 0 },
    maxFiles: { type: 'number', min: 0, integer: true },
    timeout: { type: 'number', min: 0, max: MAX_TIMER_DELAY / 1000 },
    multiple: { type: 'boolean', nullable: true },
    accept: { type: 'string' },
    url: { type: 'string' },
    name: { type: 'string' },
    method: { type: 'string' },
    auto: { type: 'boolean' },
    thumbnails: { type: 'boolean' },
    list: { type: ['selector', 'element'] },
    messages: { type: 'boolean' },
  };

  init() {
    const { el, options } = this;
    const declared = parseOptions(el.getAttribute('data-pl-upload'), Upload.defaults, null, Upload.schema);
    const method = Object.hasOwn(declared, 'method') ? declared.method : options.method;
    this.validMethod = this._hasScriptOption('method')
      ? typeof this._scriptOption('method') === 'string'
      : typeof method === 'string' && /^(POST|PUT|PATCH)$/i.test(method);
    if (!this.validMethod) console.warn('[Plossy] upload: invalid HTTP method. Use POST, PUT, or PATCH in HTML. Requests are disabled.', el);
    this.entries = [];
    this.removals = new Map();
    this.dragDepth = 0;
    this.ownList = false;
    this.errorEl = null;

    this.input = $('input[type="file"]', el);
    if (!this.input) {
      this.input = document.createElement('input');
      this.input.type = 'file';
      this.input.tabIndex = -1;
      this.input.name = options.name;
      this.input.setAttribute('aria-label', t('upload.choose', {}, el));
      this.input.hidden = true; // the zone itself is the button — the input must not be a second clickable element
      el.append(this.input);
      this.onDestroy(() => this.input.remove());
      if (!el.hasAttribute('tabindex')) this.attr(el, 'tabindex', '0');
      this.attr(el, 'role', 'button');
    }
    if (options.multiple === null) options.multiple = this.input.multiple;
    else this.attr(this.input, 'multiple', options.multiple ? '' : null);
    if (options.accept) this.attr(this.input, 'accept', options.accept);
    else options.accept = this.input.accept || '';

    this.list =
      (options.list && $(options.list)) ||
      (el.nextElementSibling?.classList.contains('pl-upload-list') ? el.nextElementSibling : null);
    if (!this.list) {
      this.list = document.createElement('ul');
      this.list.className = 'pl-upload-list';
      el.after(this.list);
      this.ownList = true;
    }
    this.attr(this.list, 'aria-live', 'polite');

    this.on(this.input, 'change', () => {
      const files = [...this.input.files];
      if (files.length) this.add(files);
    });

    // Clicking anywhere in the zone opens the picker.
    this.on(el, 'click', (event) => {
      if (event.target.closest('a, button, label, input')) return;
      this.browse();
    });
    this.on(el, 'keydown', (event) => {
      if (event.target === el && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        this.browse();
      }
    });

    this.on(el, 'dragenter', (event) => {
      if (!this.hasFiles(event)) return;
      event.preventDefault();
      this.dragDepth++;
      this.addClass(el, 'pl-upload-dragover');
    });
    this.on(el, 'dragover', (event) => {
      if (!this.hasFiles(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    });
    this.on(el, 'dragleave', () => {
      this.dragDepth = Math.max(0, this.dragDepth - 1);
      if (!this.dragDepth) this.toggleClass(el, 'pl-upload-dragover', false);
    });
    this.on(el, 'drop', (event) => {
      if (!this.hasFiles(event)) return;
      event.preventDefault();
      this.dragDepth = 0;
      this.toggleClass(el, 'pl-upload-dragover', false);
      if (!this.disabled) this.add([...event.dataTransfer.files]);
    });

    this.on(this.list, 'click', (event) => {
      const button = event.target.closest('.pl-upload-remove');
      const item = button?.closest('.pl-upload-item');
      const entry = item && this.entries.find((candidate) => candidate.el === item);
      if (entry) this.remove(entry.file);
    });

    this.onDestroy(() => {
      this.kept = this.entries.map((entry) => ({ file: entry.file, done: entry.status === 'done' }));
      this.entries.forEach((entry) => {
        this.release(entry);
        entry.el.remove();
      });
      this.removals.forEach((timer, item) => {
        clearTimeout(timer);
        item.remove();
      });
      this.removals.clear();
      if (this.ownList) this.list.remove();
      this.errorEl?.remove();
      clearTimeout(this.invalidTimer);
    });

    // After a remount or configure(): files that still pass the (possibly new) limits return, sent ones stay sent.
    const kept = options.multiple ? this.kept || [] : (this.kept || []).slice(-1);
    this.kept = null;
    for (const { file, done } of kept) {
      if (this.invalid(file, this.entries.length)) continue;
      const entry = this.createEntry(file, this.entries.length);
      this.entries.push(entry);
      if (done) this.markDone(entry);
    }
    if (kept.length) this.sync();
  }

  get disabled() {
    return this.el.classList.contains('pl-disabled') || this.input.disabled;
  }

  get files() {
    return this.entries.map((entry) => entry.file);
  }

  hasFiles(event) {
    return [...(event.dataTransfer?.types || [])].includes('Files');
  }

  browse() {
    if (!this.disabled) this.input.click();
  }

  /** The reason a file can't be added as file number `count` + 1, or null. */
  invalid(file, count) {
    const { options } = this;
    if (!matchesAccept(file, options.accept)) return { type: 'type', message: t('upload.type', { name: file.name }, this.el) };
    if (options.maxSize && file.size > options.maxSize * 1024 * 1024) {
      return { type: 'size', message: t('upload.size', { name: file.name, size: formatSize(file.size, langOf(this.el)), max: options.maxSize }, this.el) };
    }
    if (options.maxFiles && count >= options.maxFiles) return { type: 'count', message: t('upload.count', { n: options.maxFiles }, this.el) };
    return null;
  }

  /** Adds files (validating type, size and count). */
  add(files) {
    const { options, signal } = this;
    if (signal.aborted) return [];
    const accepted = [];
    const errors = [];
    this.clearErrors();
    if (!options.multiple) {
      files = [...files].slice(0, 1);
    }
    // A single-file field replaces its file, so the one already chosen doesn't count towards the limit.
    const existing = options.multiple ? this.entries.length : 0;

    for (const file of files) {
      const error = this.invalid(file, existing + accepted.length);
      if (error) {
        if (error.type !== 'count' || !errors.some((other) => other.type === 'count')) errors.push({ ...error, file });
      } else {
        accepted.push(file);
      }
    }

    for (const error of errors) {
      this.emit('error', error);
      if (signal.aborted) return [];
    }

    if (!options.multiple && accepted.length) this.clear(true);
    if (errors.length) this.showErrors(errors);
    const entries = accepted.map((file, index) => this.createEntry(file, index));
    this.entries.push(...entries);
    this.sync();
    if (entries.length) {
      this.emit('select', { files: accepted });
      if (!signal.aborted && options.url && options.auto) entries.forEach((entry) => {
        if (!signal.aborted) this.send(entry);
      });
    }
    return accepted;
  }

  createEntry(file, index = 0) {
    const entry = { id: uid('pl-upload'), file, status: 'ready', percent: 0, xhr: null, objectUrl: null };
    const item = document.createElement('li');
    item.className = 'pl-upload-item';
    item.style.animationDelay = `${index * 50}ms`;
    let thumb = svg(typeIcon(file));
    if (this.options.thumbnails && file.type?.startsWith('image/') && typeof URL.createObjectURL === 'function') {
      entry.objectUrl = URL.createObjectURL(file);
      thumb = `<img src="${entry.objectUrl}" alt="">`;
    }
    const name = escapeHtml(file.name);
    item.innerHTML =
      `<span class="pl-upload-thumb">${thumb}</span>` +
      `<span class="pl-upload-info"><span class="pl-upload-name" title="${name}">${name}</span><span class="pl-upload-meta"></span></span>` +
      `<button class="pl-upload-remove" type="button" aria-label="${escapeHtml(t('upload.remove', { name: file.name }, this.el))}">${svg('x')}</button>` +
      `<span class="pl-upload-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="${escapeHtml(t('upload.progress', { name: file.name }, this.el))}"><span class="pl-upload-bar"></span></span>`;
    entry.el = item;
    this.list.append(item);
    this.describe(entry);
    return entry;
  }

  /** Line under the file name: size · type / progress / error. */
  describe(entry, text) {
    const { file } = entry;
    const ext = file.name.includes('.') ? file.name.split('.').pop().toUpperCase() : '';
    const base = [formatSize(file.size, langOf(this.el)), ext].filter(Boolean).join(' · ');
    const meta = $('.pl-upload-meta', entry.el);
    if (meta) meta.textContent = text ? `${text}` : base;
    entry.base = base;
  }

  find(target) {
    if (typeof target === 'number') return this.entries[target] || null;
    return this.entries.find((entry) => entry === target || entry.file === target || entry.id === target || entry.el === target) || null;
  }

  /** File progress (0–100) — for custom uploads. */
  setProgress(target, percent, detail = {}) {
    const entry = this.find(target);
    if (!entry || entry.status === 'done') return;
    percent = Math.min(100, Math.max(0, Math.round(percent)));
    entry.percent = percent;
    entry.status = 'uploading';
    entry.el.classList.add('pl-upload-item-uploading');
    entry.el.classList.remove('pl-upload-item-error');
    entry.el.style.setProperty('--pl-upload-value', percent / 100);
    $('.pl-upload-progress', entry.el)?.setAttribute('aria-valuenow', percent);
    this.describe(entry, t('upload.uploading', { percent }, this.el));
    this.emit('progress', { file: entry.file, percent, ...detail });
  }

  complete(target, response = null, xhr = null) {
    const { signal } = this;
    if (signal.aborted) return;
    const entry = this.find(target);
    if (!entry || entry.status === 'done') return;
    this.markDone(entry);
    this.emit('complete', { file: entry.file, response, xhr });
    if (!signal.aborted && this.entries.includes(entry) && this.entries.every((other) => other.status === 'done')) {
      this.emit('completeall', { files: this.files });
    }
  }

  markDone(entry) {
    entry.status = 'done';
    entry.percent = 100;
    entry.el.style.setProperty('--pl-upload-value', 1);
    entry.el.classList.remove('pl-upload-item-uploading', 'pl-upload-item-error');
    entry.el.classList.add('pl-upload-item-done');
    this.describe(entry);
    this.describe(entry, `${entry.base} · ${t('upload.done', {}, this.el)}`);
  }

  fail(target, message = t('upload.failed', {}, this.el), xhr = null) {
    const entry = this.find(target);
    if (!entry) return;
    entry.status = 'error';
    entry.el.classList.remove('pl-upload-item-uploading');
    entry.el.classList.add('pl-upload-item-error');
    this.describe(entry, message);
    this.emit('error', { type: 'upload', message, file: entry.file, xhr });
  }

  /** Uploads pending files to `url` (when `auto: false`). */
  upload() {
    if (!this.options.url) return;
    this.entries.filter((entry) => entry.status === 'ready' || entry.status === 'error').forEach((entry) => this.send(entry));
  }

  send(entry) {
    const { options, signal } = this;
    if (!this.validMethod || signal.aborted || entry.xhr || !this.entries.includes(entry)) return;
    const xhr = new XMLHttpRequest();
    const data = new FormData();
    data.append(options.name, entry.file, entry.file.name);
    entry.xhr = xhr;
    const current = () => !signal.aborted && entry.xhr === xhr && this.entries.includes(entry);
    try {
      const url = this._resolveAddress('url', options.url);
      if (!url) throw new TypeError('Invalid Upload URL.');
      xhr.open(options.method, url);
    } catch {
      entry.xhr = null;
      this.fail(entry, t('upload.failedNetwork', {}, this.el), xhr);
      return;
    }
    const limit = Math.min(Number(options.timeout) * 1000, MAX_TIMER_DELAY);
    let stall = 0;
    const watch = () => {
      clearTimeout(stall);
      if (!current() || !(limit > 0)) return;
      stall = setTimeout(() => {
        if (!current()) return;
        entry.xhr = null;
        xhr.abort();
        this.fail(entry, t('upload.failedTimeout', {}, this.el), xhr);
      }, limit);
    };
    xhr.addEventListener('loadend', () => clearTimeout(stall));
    xhr.addEventListener('progress', watch);
    xhr.upload.addEventListener('progress', (event) => {
      if (!current()) return;
      watch();
      if (event.lengthComputable) {
        this.setProgress(entry, (event.loaded / event.total) * 100, { loaded: event.loaded, total: event.total });
      }
    });
    xhr.addEventListener('load', () => {
      if (!current()) return;
      entry.xhr = null;
      if (xhr.status >= 200 && xhr.status < 300) {
        let response = xhr.responseText;
        try {
          response = JSON.parse(response);
        } catch {
          /* text response */
        }
        this.complete(entry, response, xhr);
      } else {
        this.fail(entry, t('upload.failedStatus', { status: xhr.status }, this.el), xhr);
      }
    });
    xhr.addEventListener('error', () => {
      if (!current()) return;
      entry.xhr = null;
      this.fail(entry, t('upload.failedNetwork', {}, this.el), xhr);
    });
    if (!this.emit('beforesend', { file: entry.file, xhr, data }, true)) {
      if (current()) this.release(entry);
      return;
    }
    if (!current()) return;
    this.setProgress(entry, 0);
    if (!current()) return;
    try {
      xhr.send(data);
      watch();
    } catch {
      entry.xhr = null;
      this.fail(entry, t('upload.failedNetwork', {}, this.el), xhr);
    }
  }

  release(entry) {
    const xhr = entry.xhr;
    entry.xhr = null;
    xhr?.abort();
    if (entry.objectUrl) {
      URL.revokeObjectURL(entry.objectUrl);
      entry.objectUrl = null;
    }
  }

  /** Removes a file (aborts its upload). */
  remove(target) {
    if (this.signal.aborted) return;
    const entry = this.find(target);
    if (!entry) return;
    this.entries.splice(this.entries.indexOf(entry), 1);
    this.release(entry);
    const item = entry.el;
    item.classList.add('pl-upload-item-leave');
    this.removals.set(item, setTimeout(() => {
      this.removals.delete(item);
      item.remove();
    }, 200));
    this.clearErrors();
    this.sync();
    this.emit('remove', { file: entry.file });
  }

  clear(silent = false) {
    const removed = this.entries.splice(0);
    removed.forEach((entry) => {
      this.release(entry);
      entry.el.remove();
    });
    this.clearErrors();
    this.sync();
    if (!silent) removed.forEach((entry) => this.emit('remove', { file: entry.file }));
  }

  /** Keeps `input.files` in sync with the list, so a plain form submits what is shown. */
  sync() {
    try {
      const transfer = new DataTransfer();
      this.entries.forEach((entry) => transfer.items.add(entry.file));
      this.input.files = transfer.files;
    } catch {
      /* no DataTransfer — the input keeps the last selection */
    }
    this.toggleClass(this.el, 'pl-upload-has-files', this.entries.length > 0);
  }

  showErrors(errors) {
    const { el } = this;
    this.toggleClass(el, 'pl-upload-invalid', false);
    void el.offsetWidth;
    this.addClass(el, 'pl-upload-invalid');
    clearTimeout(this.invalidTimer);
    this.invalidTimer = setTimeout(() => this.toggleClass(el, 'pl-upload-invalid', false), 1600);
    if (!this.options.messages) return;
    if (!this.errorEl) {
      this.errorEl = document.createElement('div');
      this.errorEl.className = 'pl-upload-error';
      this.errorEl.setAttribute('role', 'alert');
    }
    this.errorEl.innerHTML = `${svg('circle-alert')}<span>${errors.map((error) => escapeHtml(error.message)).join('<br>')}</span>`;
    el.after(this.errorEl);
  }

  clearErrors() {
    this.errorEl?.remove();
    this.toggleClass(this.el, 'pl-upload-invalid', false);
  }
}

register('upload', Upload);
export default Upload;
