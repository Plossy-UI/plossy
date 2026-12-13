import { Component, register, mediaQuery, $$, uid, toggleHeight } from '../core.js';
import { transitionHeight } from '../height-transition.js';

/**
 * Accordion: .pl-accordion-item with .pl-accordion-title and .pl-accordion-content.
 */
class Accordion extends Component {
  static defaults = {
    multiple: false, // allow several open items
    collapsible: true, // allow closing all
    active: null, // index open at start
    media: false, // works as an accordion only when this matches (px, '@m' or a media query); otherwise everything is shown
    duration: 380,
  };
  static schema = {
    duration: { type: 'number', min: 0, max: 600000 },
    multiple: { type: 'boolean' },
    collapsible: { type: 'boolean' },
    active: { type: 'number', nullable: true },
    media: { type: ['number', 'string'], values: [false], nullable: true },
  };

  init() {
    this.operations = new WeakMap();
    this.proposals = new WeakSet();
    this.opening = null;
    this.media = mediaQuery(this.options.media);
    const active = this.items[this.options.active];
    if (this.completeItem(active)) active.classList.add('pl-open');
    this.apply();
    this.on(this.media, 'change', () => this.apply(true));
    const observer = new MutationObserver((records) => {
      const item = (node) => node.nodeType === 1 && node.matches('.pl-accordion-item');
      for (const record of records) {
        const added = [...record.addedNodes].filter(item);
        const removed = [...record.removedNodes].filter(item);
        if (added.length === 1 && removed.length === 1 && this.completeItem(added[0]) && removed[0].classList.contains('pl-open')) added[0].classList.add('pl-open');
        added.forEach((node) => this.setup(node));
      }
    });
    observer.observe(this.el, { childList: true });
    this.onDestroy(() => observer.disconnect());

    this.on(this.el, 'click', (event) => {
      const title = event.target.closest('.pl-accordion-title');
      const item = title?.closest('.pl-accordion-item');
      if (!this.enabled || !this.completeItem(item)) return;
      event.preventDefault();
      this.toggle(item);
    });

    this.on(this.el, 'keydown', (event) => {
      const title = event.target.closest('.pl-accordion-title');
      if (!title || !this.enabled || !this.completeItem(title.closest('.pl-accordion-item'))) return;
      const titles = this.items.filter((item) => this.completeItem(item)).map((item) => this.parts(item).title);
      const index = titles.indexOf(title);
      if (index < 0) return;
      const move = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: titles.length - 1 }[event.key];
      if (move !== undefined) {
        event.preventDefault();
        titles[(move + titles.length) % titles.length].focus();
      } else if ((event.key === 'Enter' || event.key === ' ') && !title.matches('button, a[href]')) {
        event.preventDefault();
        this.toggle(title.closest('.pl-accordion-item'));
      }
    });
  }

  get enabled() {
    return !this.media || this.media.matches;
  }

  apply(live = false) {
    const on = this.enabled;
    this.toggleClass(this.el, 'pl-accordion-off', !on);
    for (const item of this.items) this.setup(item, live);
  }

  setup(item, live = false) {
    const on = this.enabled;
    const { title, content } = this.parts(item);
    if (!title || !content) return;
    const open = !on || item.classList.contains('pl-open');
    if (live) {
      this.operations.delete(item);
      toggleHeight(content, open, { duration: 0 });
    }
    else content.hidden = !open;
    if (!content.id) this.attr(content, 'id', uid('pl-accordion'));
    if (!title.id) this.attr(title, 'id', uid('pl-accordion-title'));
    this.attr(content, 'role', 'region');
    this.attr(content, 'aria-labelledby', title.id);
    const native = title.matches('button, a[href]');
    if (on) {
      this.attr(title, 'aria-controls', content.id);
      this.attr(title, 'aria-expanded', String(open));
      this.attr(title, 'aria-disabled', null);
      if (!native) {
        this.attr(title, 'role', 'button');
        this.attr(title, 'tabindex', '0');
      }
    } else {
      this.attr(title, 'aria-controls', null);
      this.attr(title, 'aria-expanded', null);
      if (title.matches('button')) this.attr(title, 'aria-disabled', 'true');
      if (!native) {
        this.attr(title, 'role', null);
        this.attr(title, 'tabindex', null);
      }
    }
  }

  get items() {
    return $$(':scope > .pl-accordion-item', this.el);
  }

  completeItem(item) {
    return item instanceof Element && item.parentElement === this.el && item.matches('.pl-accordion-item')
      && item.querySelector(':scope > .pl-accordion-title') && item.querySelector(':scope > .pl-accordion-content');
  }

  parts(item) {
    return {
      title: item.querySelector(':scope > .pl-accordion-title'),
      content: item.querySelector(':scope > .pl-accordion-content'),
    };
  }

  resolve(item) {
    return typeof item === 'number' ? this.items[item] : item;
  }

  toggle(item) {
    item = this.resolve(item);
    if (!this.enabled || !this.completeItem(item)) return;
    return item.classList.contains('pl-open') ? this.hide(item) : this.show(item);
  }

  async show(item) {
    const { signal } = this;
    if (signal.aborted) return;
    item = this.resolve(item);
    if (!this.enabled || !this.completeItem(item) || item.classList.contains('pl-open')) return;
    if (!this.accept(item, () => this.emit('beforeshow', { item }, true), signal) || !this.completeItem(item)) return;
    const { title, content } = this.parts(item);
    const operation = {};
    this.operations.set(item, operation);
    const current = () => !signal.aborted && this.operations.get(item) === operation && item.parentElement === this.el
      && title.parentElement === item && content.parentElement === item;
    if (!this.options.multiple) {
      this.opening = operation;
      for (const other of this.items) {
        if (other !== item && other.classList.contains('pl-open')) this.hide(other, true);
        if (!current() || this.opening !== operation) return;
      }
    }
    item.classList.add('pl-open');
    this.attr(title, 'aria-expanded', 'true');
    this.emit('show', { item });
    if (!current()) return;
    const completed = await transitionHeight(content, true, { duration: this.options.duration, signal });
    if (!current()) return;
    if (completed) this.emit('shown', { item });
    else this.restore(item, title, content);
  }

  async hide(item, force = false) {
    const { signal } = this;
    if (signal.aborted) return;
    item = this.resolve(item);
    if (!this.enabled || !this.completeItem(item) || !item.classList.contains('pl-open')) return;
    const openCount = this.items.filter((other) => other.classList.contains('pl-open') && this.completeItem(other)).length;
    if (!force && !this.options.collapsible && openCount <= 1) return;
    if (!this.accept(item, () => this.emit('beforehide', { item }, true), signal) || !this.completeItem(item)) return;
    const { title, content } = this.parts(item);
    const operation = {};
    this.operations.set(item, operation);
    const current = () => !signal.aborted && this.operations.get(item) === operation && item.parentElement === this.el
      && title.parentElement === item && content.parentElement === item;
    item.classList.remove('pl-open');
    this.attr(title, 'aria-expanded', 'false');
    this.emit('hide', { item });
    if (!current()) return;
    const completed = await transitionHeight(content, false, { duration: this.options.duration, signal });
    if (!current()) return;
    if (completed) this.emit('hidden', { item });
    else this.restore(item, title, content);
  }

  restore(item, title, content) {
    item.classList.toggle('pl-open', !content.hidden);
    this.attr(title, 'aria-expanded', String(!content.hidden));
  }

  // Skip recursion from a before-event until that proposal has been accepted or rejected.
  accept(item, before, signal) {
    if (this.proposals.has(item)) return false;
    this.proposals.add(item);
    const accepted = before();
    this.proposals.delete(item);
    return accepted && !signal.aborted;
  }
}

register('accordion', Accordion);
export default Accordion;
