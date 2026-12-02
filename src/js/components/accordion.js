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
  static schema = { duration: { type: 'number', min: 0, max: 600000 } };

  init() {
    this.media = mediaQuery(this.options.media);
    const active = this.items[this.options.active];
    if (active) active.classList.add('pl-open');
    this.apply();
    this.on(this.media, 'change', () => this.apply(true));
    this.onDestroy(() => {
      this.el.classList.remove('pl-accordion-off');
      for (const item of this.items) this.parts(item).title?.removeAttribute('aria-disabled');
    });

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
    this.el.classList.toggle('pl-accordion-off', !on);
    for (const item of this.items) {
      const { title, content } = this.parts(item);
      if (!title || !content) continue;
      const open = !on || item.classList.contains('pl-open');
      if (live) toggleHeight(content, open, { duration: 0 });
      else content.hidden = !open;
      content.id ||= uid('pl-accordion');
      title.id ||= uid('pl-accordion-title');
      content.setAttribute('role', 'region');
      content.setAttribute('aria-labelledby', title.id);
      const native = title.matches('button, a[href]');
      if (on) {
        title.setAttribute('aria-controls', content.id);
        title.setAttribute('aria-expanded', String(open));
        title.removeAttribute('aria-disabled');
        if (!native) {
          title.setAttribute('role', 'button');
          title.tabIndex = 0;
        }
      } else {
        title.removeAttribute('aria-controls');
        title.removeAttribute('aria-expanded');
        if (title.matches('button')) title.setAttribute('aria-disabled', 'true');
        if (!native) {
          title.removeAttribute('role');
          title.removeAttribute('tabindex');
        }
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
    title.setAttribute('aria-expanded', 'true');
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
    title.setAttribute('aria-expanded', 'false');
    this.emit('hide', { item });
    const { signal } = this;
    await toggleHeight(content, false, { duration: this.options.duration });
    if (!signal.aborted) this.emit('hidden', { item });
  }
}

register('accordion', Accordion);
export default Accordion;
