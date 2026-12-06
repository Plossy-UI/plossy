import { navigate } from 'astro:transitions/client';

// Skrypty samej dokumentacji (nie są częścią biblioteki).
const root = document.documentElement;
const store = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  },
};

// Dokumentacja używa płynnych przejść (ClientRouter): treść strony jest podmieniana bez
// pełnego przeładowania, więc całość uruchamia się na nowo po każdym przejściu.
// Nasłuchy na document / window dostają sygnał i są zdejmowane przed następną stroną.
let controller = null;
let sidebarScroll = null;

document.addEventListener('astro:before-swap', () => {
  sidebarScroll = document.querySelector('[data-docs-sidebar]')?.scrollTop ?? null;
});

document.addEventListener('astro:page-load', () => {
  controller?.abort();
  controller = new AbortController();
  init(controller.signal);
});

function normalHex(value) {
  const hex = value.trim().replace(/^#/, '');
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return null;
  return `#${hex.length === 3 ? hex.replace(/./g, '$&$&') : hex}`.toLowerCase();
}

function hexToOklch(value) {
  const hex = normalHex(value);
  if (!hex) return null;
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const b2 = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = Math.hypot(a, b2);
  const hue = chroma < 0.0005 ? 0 : (Math.atan2(b2, a) * 180) / Math.PI;
  return [+lightness.toFixed(3), +chroma.toFixed(3), +((hue + 360) % 360).toFixed(1)];
}

function init(signal) {
  // Napisy w języku strony (słownik z i18n/, wstawiany przez Base.astro przy każdej stronie).
  const L = JSON.parse(document.querySelector('[data-docs-i18n]')?.textContent || '{}');

  // Przyciski kopiowania w przykładach powstają przy budowaniu (bez znajomości języka strony).
  document.querySelectorAll('[data-docs-copy]').forEach((button) => {
    button.setAttribute('aria-label', L.copyCode);
    const label = button.querySelector('span');
    if (label) label.textContent = L.copy;
  });

  document.querySelectorAll('[data-docs-codepen]').forEach((button) => button.setAttribute('aria-label', L.codepen));

  document.querySelectorAll('[data-docs-hex]').forEach((box) => {
    const text = box.querySelector('[data-docs-hex-text]');
    const picker = box.querySelector('[data-docs-hex-picker]');
    const out = box.querySelector('[data-docs-hex-out]');
    const swatch = box.querySelector('[data-docs-hex-swatch]');
    const names = ['--pl-accent-l', '--pl-accent-c', '--pl-accent-h'];
    let values = null;

    const update = (source) => {
      values = hexToOklch(source.value);
      text.setAttribute('aria-invalid', String(!values));
      if (!values) return;
      const hex = normalHex(source.value);
      if (source !== text) text.value = hex;
      if (source !== picker) picker.value = hex;
      out.textContent = `:root {\n${names.map((name, i) => `  ${name}: ${values[i]};`).join('\n')}\n}`;
      swatch.style.background = hex;
    };
    text.addEventListener('input', () => update(text));
    picker.addEventListener('input', () => update(picker));
    box.querySelector('[data-docs-hex-apply]').addEventListener('click', () => {
      if (values) names.forEach((name, i) => root.style.setProperty(name, values[i]));
    });
    box.querySelector('[data-docs-hex-reset]').addEventListener('click', () => {
      names.forEach((name) => root.style.removeProperty(name));
    });
    update(text);
  });

  // ── Skrypty przykładów (bloki „js example-js") ──────────────────────────
  // Uruchamiane po zainicjowaniu komponentów; błąd w jednym nie zatrzymuje pozostałych.
  // Podglądy, które się przewijają, muszą być osiągalne z klawiatury.
  requestAnimationFrame(() => {
    document.querySelectorAll('.docs-preview, .docs-table, .docs-content :is(p, li, dd, blockquote) code').forEach((box) => {
      if (box.hasAttribute('tabindex')) return;
      if (box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1) {
        box.tabIndex = 0;
        box.setAttribute('role', 'region');
        box.setAttribute('aria-label', box.matches('code') ? L.scrollCode : box.classList.contains('docs-table') ? L.scrollTable : L.scrollPreview);
      }
    });
  });

  queueMicrotask(() => {
    document.querySelectorAll('script[data-docs-example-js]').forEach((holder) => {
      try {
        new Function(holder.textContent)();
      } catch (error) {
        console.error('[docs] przykład:', error);
      }
    });
  });

  // ── Motyw i akcent ──────────────────────────────────────────────────────
  const themeButton = document.querySelector('[data-docs-theme]');
  const markTheme = () => themeButton?.setAttribute('aria-pressed', String(root.dataset.plTheme === 'dark'));
  themeButton?.addEventListener('click', () => {
    const next = root.dataset.plTheme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      root.dataset.plTheme = next;
      store.set('plossy-theme', next);
    };
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
  });

  const accentInputs = [...document.querySelectorAll('[data-docs-accent]')];
  const markAccent = () => {
    const current = root.dataset.plAccent || 'iris';
    accentInputs.forEach((input) => { input.checked = input.dataset.docsAccent === current; });
  };
  accentInputs.forEach((input) =>
    input.addEventListener('change', () => {
      root.dataset.plAccent = input.dataset.docsAccent;
      store.set('plossy-accent', input.dataset.docsAccent);
      markAccent();
    }),
  );
  markTheme();
  markAccent();
  const themeObserver = new MutationObserver(() => {
    markTheme();
    markAccent();
  });
  themeObserver.observe(root, { attributes: true, attributeFilter: ['data-pl-theme', 'data-pl-accent'] });
  signal.addEventListener('abort', () => themeObserver.disconnect(), { once: true });

  // ── Styl (preset) ───────────────────────────────────────────────────────
  const styleLinks = [...document.querySelectorAll('[data-docs-style]')];
  const styleLabel = document.querySelector('[data-docs-style-label]');
  const markStyle = () => {
    const current = root.dataset.plStyle || 'soft';
    styleLinks.forEach((link) => {
      const active = link.dataset.docsStyle === current;
      link.parentElement.classList.toggle('pl-active', active);
      if (active && styleLabel) styleLabel.textContent = link.firstElementChild.firstChild.textContent.trim();
    });
  };
  styleLinks.forEach((link) =>
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const next = link.dataset.docsStyle;
      const apply = () => {
        if (next === 'soft') delete root.dataset.plStyle;
        else root.dataset.plStyle = next;
        store.set('plossy-style', next);
        markStyle();
      };
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(apply);
      else apply();
    }),
  );
  markStyle();

  // ── Menu mobilne ────────────────────────────────────────────────────────
  document.querySelectorAll('[data-docs-menu]').forEach((el) =>
    el.addEventListener('click', () => {
      const open = document.body.classList.toggle('docs-menu-open');
      // Na telefonie panel zaczyna od góry — tam są główne działy, styl i akcent.
      if (open && matchMedia('(max-width: 959.98px)').matches) {
        document.querySelectorAll('.docs-sidebar').forEach((panel) => (panel.scrollTop = 0));
      }
    }),
  );

  // Aktywny link w sidebarze — przewiń do widoku.
  // Po przejściu między stronami pasek boczny zostaje tam, gdzie był (bez skoku).
  const activeLink = document.querySelector('.docs-nav-link.is-active');
  const sidebar = document.querySelector('[data-docs-sidebar]');
  if (sidebar) {
    if (sidebarScroll !== null) {
      sidebar.scrollTop = sidebarScroll;
      activeLink?.scrollIntoView({ block: 'nearest' });
    } else if (activeLink) {
      const top = activeLink.offsetTop - sidebar.clientHeight / 2;
      if (top > 0) sidebar.scrollTop = top;
    }
  }
  document.body.classList.remove('docs-menu-open');

  // ── Kod: zakładki, kopiowanie, zwijanie ─────────────────────────────────
  async function copy(text, button) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.append(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    const label = button.querySelector('span');
    button.classList.add('is-copied');
    if (label) label.textContent = L.copied;
    setTimeout(() => {
      button.classList.remove('is-copied');
      if (label) label.textContent = L.copy;
    }, 1600);
  }

  // CodePen: przykład z Plossy z CDN, w języku, stylu i motywie bieżącej strony.
  function openPen({ html = '', css = '', js = '' }, cdn) {
    const absolute = (text) => text.replace(/((?:src|href|poster)="|url\()\/(?!\/)/g, '$1https://plossyui.com/');
    const attrs = { lang: root.lang, 'data-pl-theme': root.dataset.plTheme, 'data-pl-style': root.dataset.plStyle };
    const setup = Object.entries(attrs)
      .filter(([, value]) => value)
      .map(([name, value]) => `document.documentElement.setAttribute(${JSON.stringify(name)}, ${JSON.stringify(value)});`)
      .join(' ');
    const data = {
      title: document.title,
      description: location.href,
      tags: ['plossy'],
      html: absolute(html),
      css: `body { padding: 2rem; }\n${absolute(css)}`.trim(),
      js,
      head: `<script>${setup}</script>`,
      css_external: `https://cdn.jsdelivr.net/npm/${cdn}/dist/plossy.min.css`,
      js_external: `https://cdn.jsdelivr.net/npm/${cdn}/dist/plossy.min.js`,
      editors: js ? '101' : css ? '110' : '100',
    };
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = 'https://codepen.io/pen/define';
    form.target = '_blank';
    form.hidden = true;
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = 'data';
    input.value = JSON.stringify(data);
    form.append(input);
    document.body.append(form);
    form.submit();
    form.remove();
  }

  document.querySelectorAll('.docs-code').forEach((code) => {
    const tabs = [...code.querySelectorAll('[data-docs-tab]')];
    const panes = [...code.querySelectorAll('.docs-code-pane')];
    tabs.forEach((tab, index) =>
      tab.addEventListener('click', () => {
        tabs.forEach((t, i) => t.classList.toggle('is-active', i === index));
        panes.forEach((p, i) => p.classList.toggle('is-active', i === index));
      }),
    );
    code.querySelector('[data-docs-copy]')?.addEventListener('click', (event) => {
      const pane = code.querySelector('.docs-code-pane.is-active pre');
      if (pane) copy(pane.innerText.replace(/\n$/, ''), event.currentTarget);
    });

    code.querySelector('[data-docs-codepen]')?.addEventListener('click', (event) => {
      const source = {};
      tabs.forEach((tab, index) => {
        const lang = { HTML: 'html', JavaScript: 'js', CSS: 'css' }[tab.textContent];
        if (lang) source[lang] = panes[index]?.querySelector('pre')?.textContent.replace(/\n$/, '') ?? '';
      });
      openPen(source, event.currentTarget.dataset.docsCodepen);
    });

    // Długi kod — zwinięty z przyciskiem „Pokaż cały kod".
    panes.forEach((pane) => {
      const pre = pane.querySelector('pre');
      if (!pre || pre.scrollHeight < 420) return;
      pane.classList.add('is-collapsed');
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'docs-code-more';
      more.textContent = L.showCode;
      more.addEventListener('click', () => {
        const collapsed = pane.classList.toggle('is-collapsed');
        more.textContent = collapsed ? L.showCode : L.hideCode;
      });
      pane.append(more);
    });
  });

  // Samodzielne bloki kodu (poza przykładami) — przycisk kopiowania.
  document.querySelectorAll('.docs-content > pre').forEach((pre) => {
    const wrap = document.createElement('div');
    wrap.className = 'docs-pre';
    pre.replaceWith(wrap);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'docs-copy';
    button.setAttribute('aria-label', L.copyCode);
    button.innerHTML = `<span>${L.copy}</span>`;
    button.addEventListener('click', () => copy(pre.innerText.replace(/\n$/, ''), button));
    wrap.append(pre, button);
  });

  // Tabele — przewijanie w poziomie na wąskich ekranach.
  document.querySelectorAll('.docs-content > table').forEach((table) => {
    const wrap = document.createElement('div');
    wrap.className = 'docs-table';
    table.replaceWith(wrap);
    wrap.append(table);
  });

  // Linki „#" w podglądach nie przewijają strony.
  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('.docs-preview a[href="#"]');
    if (link) event.preventDefault();
  }, { signal });

  // Formularze w podglądach nie przeładowują strony.
  document.addEventListener('submit', (event) => {
    if (event.target.closest?.('.docs-preview')) event.preventDefault();
  }, { signal });

  // ── Spis treści: podświetlanie bieżącej sekcji ──────────────────────────
  const tocLinks = [...document.querySelectorAll('[data-docs-toc] a')];
  if (tocLinks.length) {
    const map = new Map(tocLinks.map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
    const headings = [...map.keys()].map((id) => document.getElementById(id)).filter(Boolean);
    const update = () => {
      let current = headings[0];
      for (const h of headings) {
        if (h.getBoundingClientRect().top < 120) current = h;
      }
      tocLinks.forEach((a) => a.classList.toggle('is-active', a === map.get(current?.id)));
    };
    let frame = 0;
    addEventListener('scroll', () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }, { passive: true, signal });
    update();
  }

  // ── Wyszukiwarka (Ctrl+K) ───────────────────────────────────────────────
  const dialog = document.querySelector('[data-docs-search]');
  if (dialog) {
    const input = dialog.querySelector('[data-docs-search-input]');
    const list = dialog.querySelector('[data-docs-search-results]');
    const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l');
    const data = JSON.parse(dialog.querySelector('[data-docs-search-data]').textContent || '[]').map((item) => ({
      ...item,
      title: norm(item.t),
      searchable: norm([item.t, item.g, item.s].join(' ')),
    }));
    let active = 0;
    let results = [];

    const render = () => {
      const q = norm(input.value.trim());
      const words = q.split(/\s+/);
      results = (q
        ? data.filter((item) => words.every((word) => item.searchable.includes(word)))
          .sort((a, b) => Number(b.title.includes(q)) - Number(a.title.includes(q)))
        : data).slice(0, 60);
      active = Math.min(active, Math.max(0, results.length - 1));
      list.innerHTML = results.length
        ? results
            .map(
              (d, i) =>
                `<li><a href="${d.h}" class="${i === active ? 'is-active' : ''}"><span>${d.t}</span><small>${d.g}</small></a></li>`,
            )
            .join('')
        : `<li class="docs-search-empty">${L.noResults}</li>`;
      list.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
    };

    const open = () => {
      if (dialog.open) return;
      input.value = '';
      active = 0;
      render();
      dialog.showModal();
      input.focus();
    };

    document.querySelectorAll('[data-docs-search-open]').forEach((b) => b.addEventListener('click', open));
    // Kliknięcie wyniku zamyka okno (strona nie przeładowuje się w całości).
    list.addEventListener('click', (event) => {
      if (event.target.closest('a')) dialog.close();
    });
    addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        open();
      }
    }, { signal });
    input.addEventListener('input', () => {
      active = 0;
      render();
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        active = (active + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % Math.max(1, results.length);
        render();
      } else if (event.key === 'Enter' && results[active]) {
        dialog.close();
        navigate(results[active].h);
      }
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  }
}
