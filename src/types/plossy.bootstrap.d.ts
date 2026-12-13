/**
 * Plossy Bootstrap adapter (`plossy.bootstrap.js`): what the adapter implements — not Bootstrap's full API.
 * The script defines `window.bootstrap`; these types describe that object.
 *
 *   import 'plossy/dist/plossy.bootstrap.js';
 *   bootstrap.Modal.getOrCreateInstance('#cart').show();
 *
 * The file is a plain script, not a module: there is nothing to import by name at runtime.
 * For a type, use `import type { Modal } from 'plossy/dist/plossy.bootstrap.js'`.
 */

type Target = string | Element;

declare abstract class Base<Options = {}> {
  /** The Bootstrap API version the adapter follows (modules check it) — not full compatibility with it. */
  static readonly VERSION: string;
  static getInstance<T extends Base<any>>(this: new (element: Target, config?: any) => T, element: Target): T | null;
  /** An invalid selector or a missing element returns an inert instance. Selecting again can find a later element. */
  static getOrCreateInstance<T extends Base<any>>(this: new (element: Target, config?: any) => T, element: Target, config?: T extends Base<infer O> ? O : never): T;
  /** On an element that already has an instance, returns that instance. */
  constructor(element: Target, config?: Options);
  /** Closes the widget at once, without events, and removes its listeners. Later calls of any method do nothing. */
  dispose(): void;
}

export interface CollapseOptions {
  /** `false`: don't toggle on creation. */
  toggle?: boolean;
  /** Other open `.collapse` elements inside it close when this one opens. */
  parent?: Target;
}
declare class Collapse extends Base<CollapseOptions> {
  show(): void;
  hide(): void;
  toggle(): void;
}

export interface DropdownOptions {
  autoClose?: boolean | 'inside' | 'outside';
}
declare class Dropdown extends Base<DropdownOptions> {
  show(): void;
  hide(): void;
  toggle(): void;
  /** Fits an open menu into the viewport again. */
  update(): void;
}

declare class Tab extends Base {
  show(): void;
}

export interface ModalOptions {
  backdrop?: boolean | 'static';
  keyboard?: boolean;
}
declare class Modal extends Base<ModalOptions> {
  show(relatedTarget?: Element): void;
  hide(): void;
  toggle(relatedTarget?: Element): void;
  /** Present for compatibility; does nothing. */
  handleUpdate(): void;
}

export interface OffcanvasOptions {
  backdrop?: boolean | 'static';
  keyboard?: boolean;
  /** `true`: the page behind stays scrollable and focus isn't kept in the panel. */
  scroll?: boolean;
}
declare class Offcanvas extends Base<OffcanvasOptions> {
  show(relatedTarget?: Element): void;
  hide(): void;
  toggle(relatedTarget?: Element): void;
}

declare class Alert extends Base {
  /** Closes the alert and removes it from the page. */
  close(): void;
}

type TipContent = string | Element | ((this: Element, element: Element) => string | Element);

export interface TooltipOptions {
  title?: TipContent;
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'start' | 'end' | ((this: Element, element: Element) => string);
  /** Space-separated `hover`, `focus`, `click`, or `manual` on its own. */
  trigger?: string;
  /** Trigger delay in milliseconds. Explicit show(), hide(), and toggle() are immediate. */
  delay?: number | { show?: number; hide?: number };
  /** Inserts text content as HTML. Works only from JavaScript; content still read from an attribute is sanitized. */
  html?: boolean;
  /** Where the tip is appended. Without a container, uses the containing native modal or the document body. */
  container?: Target;
}
declare class Tooltip<Options extends TooltipOptions = TooltipOptions> extends Base<Options> {
  show(): void;
  hide(): void;
  toggle(): void;
  enable(): void;
  disable(): void;
  toggleEnabled(): void;
  /** Repositions a shown tip. */
  update(): void;
  /** Keys: `.tooltip-inner`, `.popover-header`, `.popover-body`. */
  setContent(content: Record<string, string | Element | null>): void;
}

export interface PopoverOptions extends TooltipOptions {
  content?: TipContent;
}
declare class Popover extends Tooltip<PopoverOptions> {}

export interface ToastOptions {
  autohide?: boolean;
  /** Milliseconds before it hides on its own. */
  delay?: number;
}
declare class Toast extends Base<ToastOptions> {
  show(): void;
  hide(): void;
  isShown(): boolean;
}

export interface CarouselOptions {
  /** Milliseconds between slides; `false` turns autoplay off. */
  interval?: number | false;
  keyboard?: boolean;
  pause?: 'hover' | false;
  ride?: 'carousel' | boolean;
  touch?: boolean;
  wrap?: boolean;
}
declare class Carousel extends Base<CarouselOptions> {
  next(): void;
  prev(): void;
  nextWhenVisible(): void;
  pause(): void;
  cycle(): void;
  to(index: number): void;
}

export interface ScrollSpyOptions {
  /** The navigation whose links are marked. */
  target?: Target;
  offset?: number;
}
declare class ScrollSpy extends Base<ScrollSpyOptions> {
  refresh(): void;
}

/** A `*.bs.*` event: a bubbling `CustomEvent` with the listed fields set on the event itself. */
type AdapterEvent<Fields = {}> = CustomEvent<null> & Fields;
type Related = { relatedTarget?: Element | null };
type Slide = { relatedTarget: Element; direction: 'left' | 'right'; from: number; to: number };

/** Events the adapter dispatches. `show`, `hide`, `close` and `slide` can be cancelled with `preventDefault()`. */
export interface AdapterEventMap {
  'show.bs.collapse': AdapterEvent;
  'shown.bs.collapse': AdapterEvent;
  'hide.bs.collapse': AdapterEvent;
  'hidden.bs.collapse': AdapterEvent;
  'show.bs.dropdown': AdapterEvent<Related>;
  'shown.bs.dropdown': AdapterEvent<Related>;
  'hide.bs.dropdown': AdapterEvent<Related>;
  'hidden.bs.dropdown': AdapterEvent<Related>;
  'show.bs.tab': AdapterEvent<Related>;
  'shown.bs.tab': AdapterEvent<Related>;
  'hide.bs.tab': AdapterEvent<Related>;
  'hidden.bs.tab': AdapterEvent<Related>;
  'show.bs.modal': AdapterEvent<Related>;
  'shown.bs.modal': AdapterEvent<Related>;
  'hide.bs.modal': AdapterEvent;
  'hidden.bs.modal': AdapterEvent;
  'hidePrevented.bs.modal': AdapterEvent;
  'show.bs.offcanvas': AdapterEvent<Related>;
  'shown.bs.offcanvas': AdapterEvent<Related>;
  'hide.bs.offcanvas': AdapterEvent;
  'hidden.bs.offcanvas': AdapterEvent;
  'hidePrevented.bs.offcanvas': AdapterEvent;
  'close.bs.alert': AdapterEvent;
  'closed.bs.alert': AdapterEvent;
  'show.bs.tooltip': AdapterEvent;
  'inserted.bs.tooltip': AdapterEvent;
  'shown.bs.tooltip': AdapterEvent;
  'hide.bs.tooltip': AdapterEvent;
  'hidden.bs.tooltip': AdapterEvent;
  'show.bs.popover': AdapterEvent;
  'inserted.bs.popover': AdapterEvent;
  'shown.bs.popover': AdapterEvent;
  'hide.bs.popover': AdapterEvent;
  'hidden.bs.popover': AdapterEvent;
  'show.bs.toast': AdapterEvent;
  'shown.bs.toast': AdapterEvent;
  'hide.bs.toast': AdapterEvent;
  'hidden.bs.toast': AdapterEvent;
  'slide.bs.carousel': AdapterEvent<Slide>;
  'slid.bs.carousel': AdapterEvent<Slide>;
  'activate.bs.scrollspy': AdapterEvent<Related>;
}

/** The object the script puts in `window.bootstrap`. */
export interface Adapter {
  Alert: typeof Alert;
  Carousel: typeof Carousel;
  Collapse: typeof Collapse;
  Dropdown: typeof Dropdown;
  Modal: typeof Modal;
  Offcanvas: typeof Offcanvas;
  Popover: typeof Popover;
  ScrollSpy: typeof ScrollSpy;
  Tab: typeof Tab;
  Toast: typeof Toast;
  Tooltip: typeof Tooltip;
  /** Tells the adapter apart from Bootstrap. */
  plossy: true;
}

// The script exports nothing — it defines the global. The classes are available as types only.
export type { Collapse, Dropdown, Tab, Modal, Offcanvas, Alert, Tooltip, Popover, Toast, Carousel, ScrollSpy };

declare global {
  // eslint-disable-next-line no-var
  var bootstrap: Adapter;
  interface GlobalEventHandlersEventMap extends AdapterEventMap {}
}
