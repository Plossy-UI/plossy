// destroy() contract: what a component added through attr() / addClass() / style() is undone.
import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

test('attr(), addClass() and style() are undone in destroy(), also after configure()', async ({ page }) => {
  const errors = await bare(page, '<div id="box" class="own" role="note" style="color: red;"></div>');
  const result = await page.evaluate(() => {
    class Marker extends Plossy.Component {
      static defaults = { label: 'a' };
      init() {
        this.attr(this.el, 'role', 'group');
        this.attr(this.el, 'aria-label', this.options.label);
        this.addClass(this.el, 'own', 'added');
        this.style(this.el, 'color', 'blue');
        this.style(this.el, 'width', '10px');
      }
    }
    Plossy.register('marker', Marker);
    const el = document.querySelector('#box');
    const before = el.outerHTML;
    const instance = Plossy.marker(el);
    const mounted = el.outerHTML;
    for (let i = 0; i < 20; i++) instance.configure({ label: `b${i}` });
    const label = el.getAttribute('aria-label');
    instance.destroy();
    return { before, mounted, label, after: el.outerHTML };
  });
  expect(result.mounted).not.toBe(result.before);
  expect(result.label).toBe('b19');
  expect(result.after).toBe(result.before);
  expect(errors).toEqual([]);
});

test('icon: destroy() restores the original element', async ({ page }) => {
  const errors = await bare(page, '<span id="a">fallback</span><span id="b" class="pl-icon" aria-label="Like"></span>');
  const result = await page.evaluate(() => {
    const out = {};
    for (const id of ['a', 'b']) {
      const el = document.getElementById(id);
      const before = el.outerHTML;
      const instance = Plossy.icon(el, { name: 'heart' });
      out[id] = { rendered: !!el.querySelector('svg'), same: (instance.destroy(), el.outerHTML === before) };
    }
    return out;
  });
  expect(result).toEqual({ a: { rendered: true, same: true }, b: { rendered: true, same: true } });
  expect(errors).toEqual([]);
});

const CASES = {
  alert: '<div id="x" class="pl-alert">Saved</div>',
  totop: '<span id="x"></span>',
  rating: '<div id="x" style="--pl-rating-value: 2;"></div>',
  quantity: '<div id="x"><input type="number" value="2" class="own"></div>',
  counter: '<span id="x">120</span>',
  countdown: '<div id="x"><span class="pl-countdown-minutes">00</span><span class="pl-countdown-seconds">00</span></div>',
  strength: '<div id="x"><input type="password" value="Abc12345!"><ul class="pl-strength-rules"></ul></div>',
  accordion:
    '<div id="x"><div class="pl-accordion-item pl-open"><div class="pl-accordion-title">A</div><div class="pl-accordion-content">a</div></div>' +
    '<div class="pl-accordion-item"><button class="pl-accordion-title">B</button><div class="pl-accordion-content" hidden>b</div></div></div>',
  sticky: '<div id="x">Bar</div>',
  tooltip: '<span id="x" title="Hint"></span>',
  popover: '<button id="x" aria-describedby="note" title="Info">Open</button>',
  modal: '<dialog id="x"><h2 class="pl-modal-title">Title</h2></dialog>',
  drop: '<div id="x"><span>Menu</span><div id="t"><ul class="pl-dropdown-nav"><li><a href="#a">A</a></li></ul></div></div>',
  switcher:
    '<div id="x"><ul id="t"><li class="pl-active"><a href="#">One</a></li><li><a href="#">Two</a></li></ul>' +
    '<div class="pl-switcher"><div class="pl-active">1</div><div>2</div></div></div>',
  'height-viewport': '<div id="x">Tall</div>',
  otp: '<div id="x"><input name="code" class="own"></div>',
  autosize: '<textarea id="x" style="resize: vertical;">Text</textarea>',
  'password-toggle': '<div id="x" class="pl-form-icon"><input type="password"><span id="t"></span></div>',
  'form-validate': '<form id="x"><input required></form>',
  sortable: '<ul id="x"><li>One</li><li tabindex="0">Two</li></ul>',
  upload: '<div id="x"><div id="t">Drop files</div><ul class="pl-upload-list"></ul></div>',
  slider: '<div id="x"><ul class="pl-slider-items"><li>1</li><li>2</li><li>3</li></ul><a href="#" data-pl-slider-item="next"></a></div>',
  combobox: '<div id="x"><label for="t">City</label><select id="t" class="own"><option>A</option><option>B</option></select></div>',
  datepicker: '<div id="x"><input id="t" class="pl-input"></div>',
  toggle: '<div id="x"><span id="t">Menu</span><div hidden>Panel</div></div>',
};

for (const [name, html] of Object.entries(CASES)) {
  test(`${name}: destroy() leaves the element as it was`, async ({ page }) => {
    const errors = await bare(page, html);
    const result = await page.evaluate((component) => {
      const el = document.getElementById('x');
      const before = el.outerHTML;
      const instance = Plossy[component.replace(/-(.)/g, (_, c) => c.toUpperCase())](el.querySelector('#t') || el);
      const mounted = el.outerHTML;
      instance.configure({});
      instance.destroy();
      return { before, mounted, after: el.outerHTML };
    }, name);
    expect(result.mounted).not.toBe(result.before);
    expect(result.after).toBe(result.before);
    expect(errors).toEqual([]);
  });
}

test('two components on one attribute: each destroy() gives back what was there before it', async ({ page }) => {
  const errors = await bare(page, '<button id="a" aria-expanded="false">A</button><button id="b" aria-expanded="false">B</button><button id="c">C</button>');
  const result = await page.evaluate(() => {
    const make = (value) =>
      class extends Plossy.Component {
        init() {
          this.attr(this.el, 'aria-expanded', value);
          this.addClass(this.el, 'shared');
        }
      };
    Plossy.register('first', make('first'));
    Plossy.register('second', make('second'));
    const state = (el) => [el.getAttribute('aria-expanded'), el.className];
    const run = (id, order) => {
      const el = document.querySelector(id);
      const pair = { first: Plossy.first(el), second: Plossy.second(el) };
      const steps = [state(el)];
      for (const name of order) {
        pair[name].destroy();
        steps.push(state(el));
      }
      return [...steps, el.hasAttribute('class')];
    };
    const a = run('#a', ['first', 'second']);
    const b = run('#b', ['second', 'first']);
    // Changed by other code in the meantime: left alone.
    const c = document.querySelector('#c');
    const instance = Plossy.first(c);
    c.setAttribute('aria-expanded', 'app');
    instance.destroy();
    return { a, b, c: c.getAttribute('aria-expanded') };
  });
  expect(result.a).toEqual([['second', 'shared'], ['second', 'shared'], ['false', ''], false]);
  expect(result.b).toEqual([['second', 'shared'], ['first', 'shared'], ['false', ''], false]);
  expect(result.c).toBe('app');
  expect(errors).toEqual([]);
});

test('children replaced many times do not pile up in the list of changes', async ({ page }) => {
  const errors = await bare(page, '<ul id="list"></ul>');
  const size = await page.evaluate(async () => {
    class Rows extends Plossy.Component {
      mark() {
        for (const row of this.el.children) this.attr(row, 'role', 'option');
      }
    }
    Plossy.register('rows', Rows);
    const el = document.querySelector('#list');
    const instance = Plossy.rows(el);
    for (let i = 0; i < 50; i++) {
      el.innerHTML = '<li>One</li><li>Two</li>';
      instance.mark();
      await new Promise((resolve) => setTimeout(resolve));
    }
    return instance._undo.size;
  });
  expect(size).toBeLessThanOrEqual(32);
  expect(errors).toEqual([]);
});

test('stop() finishes removals that were still waiting', async ({ page }) => {
  const errors = await bare(page, '<div id="box"><div id="x" data-pl-waiting></div></div>');
  const result = await page.evaluate(async () => {
    let destroyed = 0;
    class Waiting extends Plossy.Component {
      init() {
        this.onDestroy(() => destroyed++);
      }
    }
    Plossy.register('waiting', Waiting);
    await new Promise((resolve) => setTimeout(resolve, 30));
    const el = document.querySelector('#x');
    const started = Boolean(Plossy.getInstance(el, 'waiting'));
    el.remove();
    Plossy.stop();
    const left = Plossy.getInstance(el, 'waiting');
    Plossy.start();
    return { started, destroyed, left };
  });
  expect(result).toEqual({ started: true, destroyed: 1, left: null });
  expect(errors).toEqual([]);
});

test('observeAttributes: an element added and changed in one task starts once, with the last options', async ({ page }) => {
  const errors = await bare(page, '<div id="box"></div>');
  const result = await page.evaluate(async () => {
    const seen = [];
    class Once extends Plossy.Component {
      static defaults = { label: 'none' };
      init() {
        seen.push(this.options.label);
      }
    }
    Plossy.register('once', Once);
    Plossy.config.observeAttributes = true;
    const el = document.createElement('div');
    el.setAttribute('data-pl-once', 'label: a');
    document.querySelector('#box').append(el);
    el.setAttribute('data-pl-once', 'label: b');
    await new Promise((resolve) => setTimeout(resolve, 30));
    const first = [...seen];
    el.setAttribute('data-pl-once', 'label: c');
    await new Promise((resolve) => setTimeout(resolve, 30));
    return { first, all: seen };
  });
  expect(result).toEqual({ first: ['b'], all: ['b', 'c'] });
  expect(errors).toEqual([]);
});

test('schema: validate() also runs when the option keeps its default', async ({ page }) => {
  await bare(page, '<div id="box"></div>');
  const result = await page.evaluate(() => {
    const warnings = [];
    const warn = console.warn;
    console.warn = (message) => warnings.push(String(message));
    class Pair extends Plossy.Component {
      static defaults = { mode: 'single', max: 1 };
      static schema = {
        mode: { values: ['single', 'range'] },
        max: { type: 'number', validate: (value, options) => options.mode !== 'range' || value >= 2 || 'must be at least 2 in range mode' },
      };
    }
    Plossy.register('pair', Pair);
    Plossy.pair(document.querySelector('#box'), { mode: 'range' });
    console.warn = warn;
    return warnings;
  });
  expect(result).toHaveLength(1);
  expect(result[0]).toContain('must be at least 2 in range mode');
});

test('many elements removed at once are dropped from the list of changes without further writes', async ({ page }) => {
  const errors = await bare(page, '<ul id="list"></ul>');
  const result = await page.evaluate(async () => {
    class Bulk extends Plossy.Component {
      mark() {
        for (const row of this.el.children) this.attr(row, 'role', 'option');
      }
    }
    Plossy.register('bulk', Bulk);
    const el = document.querySelector('#list');
    const instance = Plossy.bulk(el);
    el.innerHTML = '<li>Row</li>'.repeat(1000);
    instance.mark();
    await new Promise((resolve) => setTimeout(resolve, 50));
    const marked = instance._undo.size;
    el.innerHTML = '';
    await new Promise((resolve) => setTimeout(resolve, 100));
    return { marked, left: instance._undo.size };
  });
  expect(result).toEqual({ marked: 1000, left: 0 });
  expect(errors).toEqual([]);
});

test('an element moved within the page keeps what the component set on it', async ({ page }) => {
  const errors = await bare(page, '<ul id="list"></ul><ul id="other"></ul>');
  const label = await page.evaluate(async () => {
    class Mover extends Plossy.Component {
      mark() {
        for (const row of this.el.children) this.attr(row, 'aria-label', 'x');
      }
    }
    Plossy.register('mover', Mover);
    const el = document.querySelector('#list');
    const instance = Plossy.mover(el);
    el.innerHTML = '<li>Row</li>'.repeat(32);
    instance.mark();
    const row = el.firstElementChild;
    row.remove();
    await Promise.resolve();
    document.querySelector('#other').append(row);
    await new Promise((resolve) => setTimeout(resolve, 100));
    return row.getAttribute('aria-label');
  });
  expect(label).toBe('x');
  expect(errors).toEqual([]);
});

test('a value written by other code between two components survives both destroys', async ({ page }) => {
  const errors = await bare(page, '<button id="a">A</button><p id="b" style="color: green;">B</p>');
  const result = await page.evaluate(() => {
    const make = (value) =>
      class extends Plossy.Component {
        init() {
          this.attr(this.el, 'aria-expanded', value);
        }
      };
    Plossy.register('one', make('A'));
    Plossy.register('two', make('B'));
    const a = document.querySelector('#a');
    const one = Plossy.one(a);
    a.setAttribute('aria-expanded', 'external');
    const two = Plossy.two(a);
    const steps = [a.getAttribute('aria-expanded')];
    two.destroy();
    steps.push(a.getAttribute('aria-expanded'));
    one.destroy();
    steps.push(a.getAttribute('aria-expanded'));

    class Painter extends Plossy.Component {
      init() {
        this.style(this.el, 'color', 'red');
      }
    }
    Plossy.register('painter', Painter);
    const b = document.querySelector('#b');
    const painter = Plossy.painter(b);
    b.style.color = 'blue';
    painter.destroy();
    const kept = b.style.color;
    const again = Plossy.painter(b);
    again.destroy();
    return { steps, kept, untouched: b.style.color };
  });
  expect(result).toEqual({ steps: ['B', 'external', 'external'], kept: 'blue', untouched: 'blue' });
  expect(errors).toEqual([]);
});

// Two components per test: `first` writes `a`, `second` writes `b` on the same element.
const PAIR = (a, b) => `
  const el = document.querySelector('#box');
  const make = ([property, value]) => class extends Plossy.Component {
    init() { this.style(this.el, property, value); }
  };
  Plossy.register('first', make(${JSON.stringify(a)}));
  Plossy.register('second', make(${JSON.stringify(b)}));
  const read = (...names) => names.map((name) => el.style.getPropertyValue(name) + (el.style.getPropertyPriority(name) ? ' !' + el.style.getPropertyPriority(name) : ''));
  const first = Plossy.first(el);
  const second = Plossy.second(el);
`;

for (const order of ['first, second', 'second, first']) {
  test(`style(): a shorthand and its longhand from two components restore in any order — destroy ${order}`, async ({ page }) => {
    const errors = await bare(page, '<div id="box" style="overflow: auto;"></div>');
    const steps = await page.evaluate(`(() => {
      ${PAIR(['overflow-y', 'hidden'], ['overflow', 'scroll'])}
      const steps = [read('overflow-x', 'overflow-y')];
      for (const instance of [${order}]) {
        instance.destroy();
        steps.push(read('overflow-x', 'overflow-y'));
      }
      steps.push(el.getAttribute('style').replace(/\\s|;/g, ''));
      return steps;
    })()`);
    // The later write (the shorthand) wins while both live; the survivor's value stays after the other goes.
    const afterFirst = order === 'first, second' ? ['scroll', 'scroll'] : ['auto', 'hidden'];
    expect(steps).toEqual([['scroll', 'scroll'], afterFirst, ['auto', 'auto'], 'overflow:auto']);
    expect(errors).toEqual([]);
  });
}

test('style(): !important, longhands set before a shorthand, and an outside change of one longhand', async ({ page }) => {
  const errors = await bare(
    page,
    '<div id="a" style="height: 10px !important;"></div><div id="b" style="margin-top: 5px !important; margin-left: 2px;"></div><div id="c"></div><div id="d" style="margin: var(--gap);"></div>',
  );
  const result = await page.evaluate(() => {
    const read = (el, ...names) => names.map((name) => el.style.getPropertyValue(name) + (el.style.getPropertyPriority(name) ? ' !important' : ''));
    class Sizer extends Plossy.Component {
      static defaults = { property: 'height', value: '5px' };
      init() {
        this.style(this.el, this.options.property, this.options.value);
      }
    }
    Plossy.register('sizer', Sizer);
    const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((id) => document.getElementById(id));
    const out = {};

    const height = Plossy.sizer(a);
    out.important = [read(a, 'height')];
    height.destroy();
    out.important.push(read(a, 'height'));

    const margin = Plossy.sizer(b, { property: 'margin', value: '0px' });
    out.partial = [read(b, 'margin-top', 'margin-left', 'margin-right')];
    margin.destroy();
    out.partial.push(read(b, 'margin-top', 'margin-left', 'margin-right'));

    // The app changes one side while the component holds the shorthand: the whole declaration is the app's now.
    const outside = Plossy.sizer(c, { property: 'margin', value: '0px' });
    c.style.marginLeft = '7px';
    outside.destroy();
    out.outside = read(c, 'margin-top', 'margin-left');

    const variable = Plossy.sizer(d, { property: 'margin', value: '1px' });
    variable.destroy();
    out.variable = d.style.getPropertyValue('margin');
    return out;
  });
  expect(result.important).toEqual([['5px'], ['10px !important']]);
  expect(result.partial).toEqual([
    ['0px', '0px', '0px'],
    ['5px !important', '2px', ''],
  ]);
  expect(result.outside).toEqual(['0px', '7px']);
  expect(result.variable).toBe('var(--gap)');
  expect(errors).toEqual([]);
});

test('three writers on overlapping styles: destroying the middle one keeps the newest on top', async ({ page }) => {
  const errors = await bare(page, '<div id="box"></div>');
  const steps = await page.evaluate(() => {
    const el = document.querySelector('#box');
    const make = (property, value) =>
      class extends Plossy.Component {
        init() {
          this.style(this.el, property, value);
        }
      };
    Plossy.register('side', make('margin-top', '5px'));
    Plossy.register('all', make('margin', '1px'));
    Plossy.register('again', make('margin-top', '9px'));
    const read = () => ['margin-top', 'margin-left'].map((name) => el.style.getPropertyValue(name));
    const side = Plossy.side(el);
    const all = Plossy.all(el);
    const again = Plossy.again(el);
    const steps = [read()];
    again.destroy();
    steps.push(read());
    all.destroy();
    steps.push(read());
    side.destroy();
    steps.push(read(), el.hasAttribute('style'));
    return steps;
  });
  expect(steps).toEqual([['9px', '1px'], ['1px', '1px'], ['5px', ''], ['', ''], false]);
  expect(errors).toEqual([]);
});

test('helpers called after destroy() change nothing', async ({ page }) => {
  const errors = await bare(page, '<div id="box"></div>');
  const html = await page.evaluate(() => {
    class Late extends Plossy.Component {}
    Plossy.register('late', Late);
    const el = document.querySelector('#box');
    const instance = Plossy.late(el);
    instance.destroy();
    instance.attr(el, 'title', 'x');
    instance.addClass(el, 'x');
    instance.toggleClass(el, 'y', true);
    instance.toggleToken(el, 'aria-describedby', 'x', true);
    instance.style(el, 'color', 'red');
    return el.outerHTML;
  });
  expect(html).toBe('<div id="box"></div>');
  expect(errors).toEqual([]);
});

test('toggleToken(): each component owns only its own value of a shared attribute', async ({ page }) => {
  const errors = await bare(page, '<input id="field" aria-describedby="hint"><input id="plain">');
  const result = await page.evaluate(() => {
    const make = (token) =>
      class extends Plossy.Component {
        init() {
          this.toggleToken(this.el, 'aria-describedby', token, true);
        }
      };
    Plossy.register('one', make('a'));
    Plossy.register('two', make('b'));
    const field = document.querySelector('#field');
    const plain = document.querySelector('#plain');
    const read = (el) => el.getAttribute('aria-describedby');
    const one = Plossy.one(field);
    const two = Plossy.two(field);
    field.setAttribute('aria-describedby', `${read(field)} app`);
    const steps = [read(field)];
    one.destroy();
    steps.push(read(field));
    two.destroy();
    steps.push(read(field));

    const lone = Plossy.one(plain);
    steps.push(read(plain));
    // Switched off again while alive: nothing is left to track or to undo.
    lone.toggleToken(plain, 'aria-describedby', 'a', false);
    steps.push(plain.hasAttribute('aria-describedby'), lone._undo.size);
    lone.destroy();
    return steps;
  });
  expect(result).toEqual(['hint a b app', 'hint b app', 'hint app', 'a', false, 0]);
  expect(errors).toEqual([]);
});

test('tooltip and form validation on one field keep each other\'s aria-describedby', async ({ page }) => {
  const errors = await bare(
    page,
    '<form id="form" data-pl-form-validate="focus: false" novalidate><input id="field" required aria-describedby="hint" data-pl-tooltip="title: Help"><span id="hint">Hint</span><button>Send</button></form>',
  );
  const read = () => page.evaluate(() => document.querySelector('#field').getAttribute('aria-describedby').split(' '));
  await page.evaluate(() => Plossy.tooltip('#field').show());
  expect(await read()).toHaveLength(2);
  await page.evaluate(() => document.querySelector('#form').requestSubmit());
  await expect(page.locator('[data-pl-form-message]')).toBeVisible();
  const error = await page.locator('[data-pl-form-message]').getAttribute('id');
  expect(await read()).toHaveLength(3);
  await page.evaluate(() => Plossy.tooltip('#field').hide(true));
  expect(await read()).toEqual(['hint', error]);

  await page.evaluate(() => Plossy.tooltip('#field').show());
  await page.fill('#field', 'ok');
  await expect(page.locator('[data-pl-form-message]')).toHaveCount(0);
  await page.evaluate(() => Plossy.tooltip('#field').hide(true));
  expect(await read()).toEqual(['hint']);
  await page.evaluate(() => Plossy.destroy(document.body));
  expect(await read()).toEqual(['hint']);
  expect(errors).toEqual([]);
});
