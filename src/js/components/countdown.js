import { clamp, Component, register, $, t } from '../core.js';

const UNITS = [
  ['days', 86400],
  ['hours', 3600],
  ['minutes', 60],
  ['seconds', 1],
];


/**
 * Countdown: to a date or for a number of seconds. Cells: .pl-countdown-days/-hours/-minutes/-seconds.
 */
class Countdown extends Component {
  static defaults = {
    date: '', // target date (ISO 8601 or a timestamp in ms)
    seconds: 0, // alternatively: relative countdown in seconds
    autostart: true,
    pad: 2, // minimum digits per cell
    reload: false, // relative countdown restarts when finished
  };
  static schema = {
    seconds: { type: 'number', min: 0, max: 31536000000 },
    pad: { type: 'number', min: 0, max: 10, integer: true },
    date: { type: ['number', 'string', 'date'], nullable: true },
    autostart: { type: 'boolean' },
    reload: { type: 'boolean' },
  };
  static primary = 'date';

  init() {
    this.timer = null;
    this.target = 0;
    this.remaining = 0; // ms left when stopped
    this.ended = false;
    this.values = {};

    // Cells present in the markup; a missing larger unit flows into the smaller one.
    this.cells = {};
    for (const [unit] of UNITS) {
      const cell = $(`.pl-countdown-${unit}`, this.el);
      if (cell) this.cells[unit] = cell;
    }

    if (!this.el.hasAttribute('role')) this.attr(this.el, 'role', 'timer');
    const original = new Map();
    for (const cell of Object.values(this.cells)) {
      this.attr(cell, 'aria-hidden', 'true');
      original.set(cell, [...cell.childNodes]);
    }

    // Screen reader text — updated every minute, not every second.
    this.sr = document.createElement('span');
    this.sr.className = 'pl-countdown-sr';
    this.sr.style.cssText =
      'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';
    this.el.append(this.sr);
    this.onDestroy(() => {
      this.stop();
      this.sr.remove();
      original.forEach((nodes, cell) => cell.replaceChildren(...nodes));
    });

    this.on(document, 'visibilitychange', () => {
      if (!document.hidden && this.timer) this.tick();
    });

    this.reset(false);
    if (this.options.autostart) this.start();
  }

  resolveTarget() {
    const { date, seconds } = this.options;
    if (date !== '' && date !== null && date !== undefined) {
      const time = typeof date === 'number' ? date : Date.parse(date);
      if (!Number.isNaN(time)) return time;
      console.warn(`[Plossy] countdown: invalid date "${date}"`);
    }
    return Date.now() + Math.max(0, Number(seconds) || 0) * 1000;
  }

  get running() {
    return this.timer !== null;
  }

  start() {
    if (this.running || this.ended) return;
    // A relative countdown resumes where it stopped.
    if (this.relative) this.target = Date.now() + this.remaining;
    this.addClass(this.el, 'pl-countdown-running');
    this.timer = 0;
    this.tick();
  }

  /** Stops (for absolute dates time keeps running). */
  stop() {
    if (this.timer === null) return;
    clearTimeout(this.timer);
    this.timer = null;
    this.remaining = Math.max(0, this.target - Date.now());
    this.toggleClass(this.el, 'pl-countdown-running', false);
  }

  reset(options) {
    const wasRunning = this.running;
    this.stop();
    if (options && typeof options === 'object') {
      if ('seconds' in options && !('date' in options)) this.options.date = '';
      Object.assign(this.options, options);
    }
    const { date } = this.options;
    this.relative = date === '' || date === null || date === undefined || Number.isNaN(typeof date === 'number' ? date : Date.parse(date));
    this.target = this.resolveTarget();
    this.remaining = Math.max(0, this.target - Date.now());
    this.total = this.remaining;
    this.ended = false;
    for (const name of ['pl-countdown-ended', 'pl-countdown-finish']) this.toggleClass(this.el, name, false);
    this.render(this.remaining, false);
    if (wasRunning || (options && typeof options === 'object' && this.options.autostart)) this.start();
  }

  tick() {
    clearTimeout(this.timer);
    const left = this.target - Date.now();
    this.render(Math.max(0, left));

    if (left <= 0) {
      this.timer = null;
      this.toggleClass(this.el, 'pl-countdown-running', false);
      this.ended = true;
      this.remaining = 0;
      this.addClass(this.el, 'pl-countdown-ended', 'pl-countdown-finish');
      this.emit('end');
      if (this.options.reload && this.relative && this.options.seconds > 0) {
        this.reset();
        this.start();
      }
      return;
    }
    // Next tick right after the second boundary.
    this.timer = setTimeout(() => this.tick(), (left % 1000) + 20);
  }

  /** Splits the remaining time into the units present in the markup. */
  split(ms) {
    let rest = Math.ceil(ms / 1000);
    const out = {};
    for (const [unit, size] of UNITS) {
      if (!this.cells[unit]) continue;
      out[unit] = Math.floor(rest / size);
      rest -= out[unit] * size;
    }
    return out;
  }

  render(ms, animate = true) {
    const values = this.split(ms);
    let changed = false;

    for (const [unit, value] of Object.entries(values)) {
      if (this.values[unit] === value) continue;
      changed = true;
      this.values[unit] = value;
      this.renderCell(this.cells[unit], String(value).padStart(clamp(Number(this.options.pad) || 0, 0, 10), '0'), animate);
    }

    if (!changed) return;
    this.style(this.el, '--pl-countdown-progress', this.total ? String(1 - ms / this.total) : '0');
    // Screen readers: refresh only when minutes change (or without a seconds cell).
    const key = Object.entries(values)
      .filter(([unit]) => unit !== 'seconds' || Object.keys(values).length === 1)
      .map(([unit, value]) => `${value} ${t(`countdown.${unit}`, {}, this.el)}`)
      .join(' ');
    if (key !== this.srKey) {
      this.srKey = key;
      this.sr.textContent = key;
    }
    if (animate) this.emit('tick', { ...values, remaining: ms });
  }

  /** Changed digits get a flip animation. */
  renderCell(cell, text, animate) {
    let digits = [...cell.querySelectorAll(':scope > .pl-countdown-digit')];
    if (digits.length !== text.length) {
      cell.textContent = '';
      digits = [...text].map(() => {
        const digit = document.createElement('span');
        digit.className = 'pl-countdown-digit';
        cell.append(digit);
        return digit;
      });
      animate = false;
    }
    digits.forEach((digit, index) => {
      const next = text[index];
      const prev = digit.dataset.value;
      if (prev === next) return;
      digit.dataset.value = next;
      const incoming = document.createElement('span');
      incoming.textContent = next;
      if (animate && prev !== undefined) {
        incoming.className = 'pl-countdown-digit-in';
        const outgoing = document.createElement('span');
        outgoing.className = 'pl-countdown-digit-out';
        outgoing.textContent = prev;
        outgoing.addEventListener('animationend', () => outgoing.remove(), { once: true });
        setTimeout(() => outgoing.remove(), 700);
        digit.replaceChildren(incoming, outgoing);
      } else {
        digit.replaceChildren(incoming);
      }
    });
  }
}

register('countdown', Countdown);
export default Countdown;
