// Type check as a user's project sees it (skipLibCheck: false):
// the import alone must pass — catches class hierarchy inconsistencies (e.g. method name clashes).
import Plossy, { Component, Modal, type Factory } from 'plossy';
import { modal } from 'plossy/modal';
import { otp } from 'plossy/otp';
import { resolveCss, type CssAsset } from 'plossy/css/resolve';
import { register, type ModalOptions } from 'plossy/core';
import * as core from 'plossy/core';
import { getInstance } from 'plossy';

const slider = Plossy.slider('#hero');
slider?.configure({ autoplay: false }).update();
modal('#m')?.show();
otp('#code', { type: 'alphanumeric', letterCase: 'lower' })?.configure({ letterCase: 'preserve' });
// @ts-expect-error — only upper, lower and preserve are supported
Plossy.otp('#code', { letterCase: 'capitalize' });
Plossy.scroll('#jump')?.scrollTo('.destination');
Plossy.scroll.to('#endpoint', { easing: (progress) => progress * progress });
const version: string = Plossy.version;
const stylesheets: CssAsset[] = resolveCss({ components: ['modal'] as const, presets: ['glass'], utilities: ['margin'] });
const stylesheet: string = stylesheets[0].specifier;
// @ts-expect-error — utilities accepts a profile or an array of names
resolveCss({ utilities: 'everything' });

class MyWidget extends Component<{ size: number }> {}
declare module 'plossy' {
  interface PlossyCustomComponents {
    myWidget: Factory<MyWidget, { size: number }>;
  }
}
Plossy.myWidget('#w', { size: 2 })?.configure({ size: 3 });

// @ts-expect-error — a typo in a component name must be an error
Plossy.modall('#x');

// The Bootstrap adapter: the script defines the global, the types describe what it implements.
import 'plossy/dist/plossy.bootstrap.js';
const cart = bootstrap.Modal.getOrCreateInstance('#cart', { backdrop: 'static' });
cart.show();
const same: InstanceType<typeof bootstrap.Modal> | null = bootstrap.Modal.getInstance('#cart');
new bootstrap.Dropdown('#menu', { autoClose: 'outside' }).update();
new bootstrap.Popover('#help', { html: true, content: '<b>…</b>' }).setContent({ '.popover-body': 'x' });
new bootstrap.Tooltip('#hint', { delay: { show: 120, hide: 80 } }).show();
new bootstrap.Popover('#help', { delay: 150, trigger: 'manual' }).hide();
// @ts-expect-error — delay entries are milliseconds
new bootstrap.Tooltip('#hint', { delay: { show: '120ms' } });
const shown: boolean = new bootstrap.Toast('#saved', { delay: 2000 }).isShown();
document.addEventListener('slid.bs.carousel', (event) => event.from + event.to);
document.addEventListener('show.bs.modal', (event) => event.relatedTarget?.id);
import { Modal as AdapterModal, type ModalOptions as AdapterModalOptions } from 'plossy/dist/plossy.bootstrap.js';
const typed: AdapterModal = cart;
const adapterOptions: AdapterModalOptions = { keyboard: false };
// @ts-expect-error — the script exports nothing at runtime: the class is a type only, the value is bootstrap.Modal
new AdapterModal('#cart');
// @ts-expect-error — not implemented by the adapter
bootstrap.Button;
// @ts-expect-error — Popper options aren't supported
new bootstrap.Tooltip('#tip', { popperConfig: {} });
// @ts-expect-error — no such method
cart.getOrCreateInstance();

// Component classes come from 'plossy' (or 'plossy/modal'); 'plossy/core' has their types only.
const isModal = (value: unknown): value is Modal => value instanceof Modal;
const options: ModalOptions = { stack: true };
register('my-widget', MyWidget);
// @ts-expect-error — plossy/core doesn't export component classes at runtime
core.Modal;
// @ts-expect-error — the core api has no component functions
core.api.modal('#m');
core.api.stop();
core.api.destroy(document.body);
core.api.start();

const restoreFocus = Plossy.captureFocus(document.body);
const restored: boolean = restoreFocus(document.createElement('section'));
Plossy.announce(restored ? 'Filters updated' : 'Results updated');
const restoreCoreFocus = core.captureFocus(document.body);
restoreCoreFocus();
core.announce('One result');
// @ts-expect-error — announcements are plain text
core.announce({ count: 1 });
// @ts-expect-error — focus is captured from an element
Plossy.captureFocus('#results');

getInstance(document.body, 'modal')?.show();
getInstance(document.body, 'scrollspy-nav')?.destroy();
getInstance<MyWidget>(document.body, 'my-widget')?.configure({ size: 1 });

export { version, isModal, options };
