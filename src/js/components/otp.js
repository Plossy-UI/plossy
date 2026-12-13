import { clamp, Component, register, $, t } from '../core.js';
import { onControlReset } from '../form-reset.js';

/**
 * OTP: one-time code typed into separate boxes (created by JS).
 * An optional inner <input> is submitted with the full code.
 */
class Otp extends Component {
  static defaults = {
    length: 6,
    type: 'numeric', // numeric | alphanumeric
    letterCase: 'upper',
    separator: 0, // dash every N characters (0 = none)
    masked: false, // mask like a password
    name: '', // hidden input name (when there is no own <input>)
    autofocus: false,
    submit: false, // submit the form when complete
    label: null, // default: page language
  };
  static schema = {
    length: { type: 'number', min: 1, max: 32, integer: true },
    type: { values: ['numeric', 'alphanumeric'] },
    letterCase: { values: ['upper', 'lower', 'preserve'] },
    separator: { type: 'number', min: 0, max: 32, integer: true },
    masked: { type: 'boolean' },
    name: { type: 'string' },
    autofocus: { type: 'boolean' },
    submit: { type: 'boolean' },
    label: { type: 'string', nullable: true },
  };
  static primary = 'length';

  init() {
    const { el, options } = this;
    const length = clamp(Math.round(Number(options.length)) || 6, 1, 32);
    options.length = length;
    this.addClass(el, 'pl-otp');

    // Source input — existing or created.
    this.ownInput = false;
    this.input = $('input:not(.pl-otp-box)', el);
    if (!this.input) {
      this.input = document.createElement('input');
      this.input.type = 'hidden';
      if (options.name) this.input.name = options.name;
      el.append(this.input);
      this.ownInput = true;
    } else {
      this.addClass(this.input, 'pl-otp-value');
      this.attr(this.input, 'tabindex', '-1');
      this.attr(this.input, 'aria-hidden', 'true');
    }
    const disabled = this.input.disabled;
    const initial = this.sanitize(this.input.value || '');

    this.attr(el, 'role', 'group');
    if (!el.hasAttribute('aria-label') && !el.hasAttribute('aria-labelledby')) this.attr(el, 'aria-label', options.label ?? t('otp.label', {}, el));

    this.boxes = [];
    this.generated = [];
    this.shakes = new Map();
    let group = null;
    for (let i = 0; i < length; i++) {
      if (!group || (options.separator > 0 && i % options.separator === 0)) {
        if (group) {
          const sep = document.createElement('span');
          sep.className = 'pl-otp-separator';
          sep.setAttribute('aria-hidden', 'true');
          el.insertBefore(sep, this.input);
          this.generated.push(sep);
        }
        group = document.createElement('span');
        group.className = 'pl-otp-group';
        el.insertBefore(group, this.input);
        this.generated.push(group);
      }
      const box = document.createElement('input');
      box.className = 'pl-otp-box';
      box.type = options.masked ? 'password' : 'text';
      box.inputMode = options.type === 'numeric' ? 'numeric' : 'text';
      if (options.type === 'numeric') box.pattern = '[0-9]*';
      box.autocomplete = i === 0 ? 'one-time-code' : 'off';
      box.autocapitalize = options.letterCase === 'upper' ? 'characters' : 'off';
      box.spellcheck = false;
      box.disabled = disabled;
      box.style.setProperty('--pl-otp-index', i);
      box.setAttribute('aria-label', t('otp.char', { n: i + 1, count: length }, this.el));
      group.append(box);
      this.boxes.push(box);
    }

    this.on(el, 'focusin', (event) => {
      if (event.target.classList?.contains('pl-otp-box')) event.target.select();
    });

    // Clicking an empty box moves to the first unfilled one.
    this.on(el, 'pointerup', (event) => {
      const box = event.target.closest?.('.pl-otp-box');
      if (!box || box.value) return;
      const first = this.boxes.find((other) => !other.value);
      if (first && first !== box) first.focus();
    });

    this.on(el, 'beforeinput', (event) => {
      const box = event.target;
      if (!box.classList?.contains('pl-otp-box')) return;
      // A single character replaces the box content.
      if (event.inputType === 'insertText' && event.data && event.data.length === 1) {
        event.preventDefault();
        const char = this.sanitize(event.data);
        if (char) this.fill(this.boxes.indexOf(box), char);
        else this.reject(box);
      }
    });

    // SMS autofill, mobile paste, IME.
    this.on(el, 'input', (event) => {
      const box = event.target;
      if (!box.classList?.contains('pl-otp-box')) return;
      const index = this.boxes.indexOf(box);
      let chars = this.sanitize(box.value);
      const prev = this.prev?.[index];
      // On-screen keyboards may append a character instead of replacing it.
      if (prev && chars.length === 2) chars = chars.replace(prev, '') || prev;
      box.value = '';
      if (chars) this.fill(chars.length >= this.options.length ? 0 : index, chars);
      else this.update();
    });

    this.on(el, 'paste', (event) => {
      const box = event.target;
      if (!box.classList?.contains('pl-otp-box')) return;
      event.preventDefault();
      const chars = this.sanitize(event.clipboardData?.getData('text') || '');
      if (!chars) return this.reject(box);
      this.fill(chars.length >= this.options.length ? 0 : this.boxes.indexOf(box), chars);
    });

    this.on(el, 'keydown', (event) => {
      const box = event.target;
      if (!box.classList?.contains('pl-otp-box')) return;
      const index = this.boxes.indexOf(box);
      const go = (i) => {
        event.preventDefault();
        this.boxes[Math.min(Math.max(i, 0), this.boxes.length - 1)].focus();
      };
      switch (event.key) {
        case 'Backspace':
          event.preventDefault();
          if (box.value) {
            box.value = '';
          } else if (index > 0) {
            this.boxes[index - 1].value = '';
            this.boxes[index - 1].focus();
          }
          this.update();
          break;
        case 'Delete':
          event.preventDefault();
          // Delete and shift the following characters.
          this.write(this.chars().filter((_, i) => i !== index).join(''), true);
          box.select();
          break;
        case 'ArrowLeft':
          go(index - 1);
          break;
        case 'ArrowRight':
          go(index + 1);
          break;
        case 'Home':
          go(0);
          break;
        case 'End':
          go(this.boxes.length - 1);
          break;
        case 'ArrowUp':
        case 'ArrowDown':
          event.preventDefault();
          break;
        default:
      }
    });

    this.cancelPendingReset = onControlReset(this, this.input, this.boxes, () => this.clear());

    this.onDestroy(() => {
      this.shakes.forEach((timer) => clearTimeout(timer));
      this.shakes.clear();
      this.generated.forEach((node) => node.remove());
      if (this.ownInput) this.input.remove();
    });

    if (initial) this.write(initial, true);
    if (options.autofocus) this.focus();
  }

  sanitize(text) {
    const pattern = this.options.type === 'numeric' ? /[^0-9]/g : /[^0-9a-z]/gi;
    const clean = String(text).replace(pattern, '');
    if (this.options.letterCase === 'lower') return clean.toLowerCase();
    return this.options.letterCase === 'upper' ? clean.toUpperCase() : clean;
  }

  chars() {
    return this.boxes.map((box) => box.value);
  }

  get value() {
    return this.chars().join('');
  }

  set value(code) {
    this.setValue(code);
  }

  get complete() {
    return this.boxes.every((box) => box.value);
  }

  /** Types characters from `index` and moves focus on. */
  fill(index, chars) {
    index = Math.max(0, index);
    let last = index;
    [...chars].slice(0, this.boxes.length - index).forEach((char, offset) => {
      const box = this.boxes[index + offset];
      box.value = char;
      this.pop(box);
      last = index + offset;
    });
    const next = this.boxes[Math.min(last + 1, this.boxes.length - 1)];
    if (this.el.contains(document.activeElement) || document.activeElement === document.body) {
      next.focus();
      if (last === this.boxes.length - 1) next.select();
    }
    this.update();
  }

  pop(box) {
    box.classList.remove('pl-otp-pop');
    void box.offsetWidth;
    box.classList.add('pl-otp-pop');
  }

  /** Disallowed character — a short shake. */
  reject(box) {
    this.shake(box);
  }

  shake(node) {
    const { signal, shakes } = this;
    this.stopShake(node);
    this.toggleClass(node, 'pl-otp-shake', false);
    void node.offsetWidth;
    this.addClass(node, 'pl-otp-shake');
    const timer = setTimeout(() => {
      if (signal.aborted || shakes.get(node) !== timer) return;
      this.stopShake(node);
      this.toggleClass(node, 'pl-otp-shake', false);
    }, 450);
    shakes.set(node, timer);
  }

  stopShake(node) {
    clearTimeout(this.shakes.get(node));
    this.shakes.delete(node);
  }

  write(code, silent = false) {
    const chars = [...this.sanitize(code)];
    this.boxes.forEach((box, i) => {
      box.value = chars[i] || '';
    });
    this.update(silent);
  }

  update(silent = false, preserveStatus = false) {
    const value = this.value;
    this.prev = this.chars();
    this.boxes.forEach((box) => box.classList.toggle('pl-otp-filled', !!box.value));
    if (value === this.input.value) return;
    const wasComplete = this.input.value.length === this.boxes.length;
    this.input.value = value;
    if (!preserveStatus && this.el.matches('.pl-otp-danger, .pl-otp-success')) this.reset();
    if (silent) return;
    const { input, signal } = this;
    for (const type of ['input', 'change']) {
      input.dispatchEvent(new Event(type, { bubbles: true }));
      if (signal.aborted || input.value !== value) return;
    }
    this.emit('change', { value, complete: this.complete });
    if (signal.aborted || input.value !== value) return;
    if (this.complete && !(wasComplete && value === this.lastComplete)) {
      this.lastComplete = value;
      this.emit('complete', { value });
      if (!signal.aborted && input.value === value && this.options.submit) input.form?.requestSubmit?.();
    }
  }

  setValue(code) {
    this.cancelPendingReset();
    this.write(code ?? '');
  }

  clear(focus = false) {
    this.reset();
    this.lastComplete = null;
    this.write('');
    if (focus) this.focus();
  }

  focus() {
    (this.boxes.find((box) => !box.value) || this.boxes[this.boxes.length - 1])?.focus();
  }

  /** Error state with a shake; `clear: true` clears the code. */
  error({ clear = false } = {}) {
    const { el, signal } = this;
    this.toggleClass(el, 'pl-otp-success', false);
    this.addClass(el, 'pl-otp-danger');
    this.shake(el);
    this.boxes.forEach((box) => box.setAttribute('aria-invalid', 'true'));
    if (clear) {
      this.lastComplete = null;
      this.boxes.forEach((box) => { box.value = ''; });
      this.update(false, true);
      if (!signal.aborted && !this.value) this.boxes[0].focus();
    }
  }

  /** Success state (a wave across the boxes). */
  success() {
    this.stopShake(this.el);
    for (const name of ['pl-otp-danger', 'pl-otp-shake']) this.toggleClass(this.el, name, false);
    this.addClass(this.el, 'pl-otp-success');
    this.boxes.forEach((box) => {
      box.removeAttribute('aria-invalid');
      box.classList.remove('pl-otp-pop');
    });
  }

  reset() {
    this.stopShake(this.el);
    for (const name of ['pl-otp-danger', 'pl-otp-success', 'pl-otp-shake']) this.toggleClass(this.el, name, false);
    this.boxes.forEach((box) => box.removeAttribute('aria-invalid'));
  }

  disable(state = true) {
    this.boxes.forEach((box) => {
      box.disabled = state;
    });
    this.input.disabled = state;
  }
}

register('otp', Otp);
export default Otp;
