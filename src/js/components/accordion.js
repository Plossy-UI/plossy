import { Component, register, mediaQuery, $$, uid, toggleHeight } from '../core.js';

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
    this.media = mediaQuery(this.options.media);
    const active = this.items[this.options.active];
    if (active) active.classList.add('pl-open');
    this.apply();
    this.on(this.media, 'change', () => this.apply(true));
    const observer = new MutationObserver((records) => {
      const item = (node) => node.nodeType === 1 && node.matches('.pl-accordion-item');
      for (const record of records) {
        const added = [...record.addedNodes].filter(item);
        const removed = [...record.removedNodes].filter(item);
        if (added.length === 1 && removed.length === 1 && removed[0].classList.contains('pl-open')) added[0].classList.add('pl-open');
        added.forEach((node) => this.setup(node));
      }
    });
    observer.observe(this.el, { childList: true });
    this.onDestroy(() => observer.disconnect());

    this.on(this.el, 'click', (event) => {
      const title = event.target.closest('.pl-accordion-title');
      const item = title?.closest('.pl-accordion-item');
      if (!item || item.parentElement !== this.el || !this.enabled) return;
      event.preventDefault();
      this.toggle(item);
    });

    this.on(this.el, 'keydown', (event) => {
      const title = event.target.closest('.pl-accordion-title');
      if (!title || title.closest('.pl-accordion-item')?.parentElement !== this.el || !this.enabled) return;
      const titles = this.items.map((item) => this.parts(item).title).filter(Boolean);
      const index = titles.indexOf(title);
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
    if (live) toggleHeight(content, open, { duration: 0 });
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
    if (!item || !this.enabled) return;
    return item.classList.contains('pl-open') ? this.hide(item) : this.show(item);
  }

  async show(item) {
    item = this.resolve(item);
    if (!item || !this.enabled || item.classList.contains('pl-open')) return;
    if (!this.emit('beforeshow', { item }, true)) return;
    if (!this.options.multiple) {
      this.items.filter((other) => other !== item && other.classList.contains('pl-open')).forEach((other) => this.hide(other, true));
    }
    const { title, content } = this.parts(item);
    item.classList.add('pl-open');
    this.attr(title, 'aria-expanded', 'true');
    this.emit('show', { item });
    const { signal } = this;
    await toggleHeight(content, true, { duration: this.options.duration });
    if (!signal.aborted) this.emit('shown', { item });
  }

  async hide(item, force = false) {
    item = this.resolve(item);
    if (!item || !this.enabled || !item.classList.contains('pl-open')) return;
    const openCount = this.items.filter((other) => other.classList.contains('pl-open')).length;
    if (!force && !this.options.collapsible && openCount <= 1) return;
    if (!this.emit('beforehide', { item }, true)) return;
    const { title, content } = this.parts(item);
    item.classList.remove('pl-open');
    this.attr(title, 'aria-expanded', 'false');
    this.emit('hide', { item });
    const { signal } = this;
    await toggleHeight(content, false, { duration: this.options.duration });
    if (!signal.aborted) this.emit('hidden', { item });
  }
}

register('accordion', Accordion);
export default Accordion;
