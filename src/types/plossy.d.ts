// Plossy — type declarations for the public API.
// Hand-maintained: update it when a component's options or methods change.

/** Element or CSS selector. */
export type Target = string | Element;

/** Placement of floating elements (drop, tooltip, popover…). */
export type Placement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end';

/** A `pl:*` event. `detail` always contains the component instance that sent it. */
export type PlossyEvent<D = Record<string, any>> = CustomEvent<D & { component: Component<any> }>;

// ── Base component ──────────────────────────────────────────────────────────

export class Component<O = Record<string, any>> {
  /** Default options. */
  static defaults: Record<string, any>;
  /** Option that receives a bare attribute value (e.g. `data-pl-toggle="#target"`). */
  static primary: string | null;
  /** Options accepted only from JavaScript, never from data-pl-* (e.g. `html`). */
  static scriptOnly: string[];
  /** Address options: from `data-pl-*` only same-origin addresses are accepted, any address from JavaScript. */
  static sameOrigin: string[];
  /** Validation rules: invalid values fall back to the default, out-of-range numbers are clamped (with a console warning). */
  static schema: Record<string, OptionRule>;
  /** Name given at registration (`data-pl-{name}`). */
  static componentName: string;

  constructor(el: Element, options?: Partial<O>);

  readonly el: HTMLElement;
  options: O;

  /** Component entry point — override in subclasses. */
  init(): void;
  /** Signal for the current instance lifetime: aborted in `destroy()`, renewed on the next `init()`. */
  readonly signal: AbortSignal;
  /** `addEventListener` removed automatically in `destroy()`. Returns a function that removes it. */
  on(target: EventTarget | null | undefined, type: string, handler: (event: any) => void, options?: boolean | AddEventListenerOptions): () => void;
  /** Registers a cleanup function run in `destroy()` (called immediately if already destroyed). */
  onDestroy(fn: () => void): void;
  /** Sets an attribute (`null` removes it). `destroy()` brings back the value from before the component. */
  attr(el: Element | null | undefined, name: string, value: string | number | boolean | null | undefined): void;
  /** Adds classes. `destroy()` removes the ones that weren't there before. */
  addClass(el: Element | null | undefined, ...names: string[]): void;
  /** Toggles a class. `destroy()` brings back its state from before the component. */
  toggleClass(el: Element | null | undefined, name: string, force?: boolean): boolean;
  /** Adds or removes one value of a space-separated attribute (`aria-describedby`…), leaving the others alone. `destroy()` brings back its state from before the component. */
  toggleToken(el: Element | null | undefined, attribute: string, token: string, force?: boolean): boolean;
  /** Sets an inline style property (`null` removes it). `destroy()` brings back the previous value. */
  style(el: HTMLElement | SVGElement | null | undefined, property: string, value: string | number | null | undefined): void;
  /** Dispatches `pl:{type}` on the element. Returns `false` if cancelled with `preventDefault()`. */
  emit(type: string, detail?: Record<string, any>, cancelable?: boolean): boolean;
  /**
   * Removes listeners and the instance from the element. Further calls do nothing.
   * Called automatically when the element is removed from the document (see `PlossyConfig.autoDestroy`).
   */
  destroy(): void;
  /**
   * Changes options of a running component: merges them with the current ones and restarts the component
   * on the same instance. Useful in React and Vue when props change. Returns the instance.
   */
  configure(options?: Partial<O>): this;
}

/**
 * What a rule's `type` can name. Besides the JavaScript types: `element` (an `Element`), `date` (a `Date`),
 * `selector` (text `querySelector()` accepts), `target` (a selector as components take targets: also
 * `next` / `prev` / `parent`, `> .child`, `!.ancestor`), `placement` (`top`, `bottom-start`…) and
 * `class` (one class name).
 */
export type OptionType = 'number' | 'boolean' | 'string' | 'array' | 'object' | 'function' | 'element' | 'date' | 'selector' | 'target' | 'placement' | 'class';

/** A rule in `static schema`. A value passes when it is one of `values` or matches one of the types. */
export interface OptionRule {
  /** One type or several. With `number`: numeric text counts as a number unless a text type is listed too. */
  type?: OptionType | OptionType[];
  /** Accepted as they are, also next to `type` — e.g. `{ type: 'number', values: ['auto'] }`. */
  values?: Array<string | number | boolean>;
  /** For numbers: out-of-range values are clamped. */
  min?: number;
  max?: number;
  /** For numbers: rounds to an integer. */
  integer?: boolean;
  nullable?: boolean;
  /** Extra check after the type: return `true` (or nothing) to accept, `false` or an error text to fall back to the default. */
  validate?: (value: any, options: Record<string, any>) => boolean | string | void;
}

/** Global settings — `Plossy.config`. */
export interface PlossyConfig {
  /**
   * Destroys instances of elements removed from the document (default `true`). Elements moved
   * within the DOM keep their instances; a re-inserted element gets the same instance back.
   * Elements with `data-pl-persist` (and their descendants) and children taken out of a container
   * with that attribute are kept. `false` — legacy behaviour.
   */
  autoDestroy: boolean;
  /**
   * UI text language (labels, messages), e.g. `'pl'`. `null` (default) — from the `lang` attribute of the
   * closest ancestor or `<html lang>`; English when there is no translation.
   */
  locale: string | null;
  /**
   * Widths behind `@s`, `@m`… in `media` options, e.g. `{ m: 1024 }` (a number is px). Empty by default:
   * the values come from the stylesheet (`--pl-breakpoint-*`, generated from Sass `$breakpoints`).
   */
  breakpoints: Record<string, number | string>;
  /**
   * Reacts to `data-pl-*` attributes on existing elements (default `false`): an added attribute starts
   * the component, a changed one restarts it with the new options, a removed one destroys it.
   */
  observeAttributes: boolean;
}

/** Texts of one language: key → text with `{name}` placeholders, or plural forms (`Intl.PluralRules`). */
export type PlossyMessages = Record<string, string | Partial<Record<Intl.LDMLPluralRule, string>>>;

// ── Component options ───────────────────────────────────────────────────────

export interface ComboboxItem {
  value: string;
  label?: string;
  disabled?: boolean;
  [key: string]: any;
}

export type NotificationStatus = '' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info';
export type NotificationPosition = 'top-right' | 'top-left' | 'top-center' | 'bottom-left' | 'bottom-center' | 'bottom-right';

export interface AccordionOptions {
  /** Allows several items open at once. */
  multiple?: boolean;
  /** Allows closing all items. */
  collapsible?: boolean;
  /** Index of the item open at start. */
  active?: number | null;
  /** Works as an accordion only when this matches (px, '@m' or a media query); otherwise all content is shown. */
  media?: number | string | false;
  duration?: number;
}

export interface AlertOptions {
  /** Close animation duration (ms). */
  duration?: number;
  /** Auto-close after this time (ms); 0 = off. */
  timeout?: number;
  /** Removes the element after closing (false = only `hidden`). */
  remove?: boolean;
  selClose?: string;
}

export interface ComboboxOptions {
  placeholder?: string;
  /** Clear button. */
  clearable?: boolean;
  /** Allows adding a custom item. */
  creatable?: boolean;
  /** Filter by typing. */
  search?: boolean;
  /** Highlights the matched part. */
  highlight?: boolean;
  /** Default: true for single selection. */
  closeOnSelect?: boolean | null;
  /** Items (JS). */
  options?: Array<string | ComboboxItem> | string | null;
  /** Async function (q) => [...] or a URL (?q is appended). */
  source?:
    | string
    | ((query: string, context: { signal: AbortSignal }) => ComboboxItem[] | string[] | Promise<ComboboxItem[] | string[]>)
    | null;
  /** Minimum query length for `source`. */
  minLength?: number;
  /** Debounce for `source` requests (ms). */
  delay?: number;
  placement?: Placement;
  offset?: number;
  emptyText?: string | null;
  loadingText?: string | null;
  createText?: string | null;
}

export interface CountdownOptions {
  /** Target date (ISO 8601 or a timestamp in ms). */
  date?: number | string | Date;
  /** Alternatively: relative countdown in seconds. */
  seconds?: number;
  autostart?: boolean;
  /** Minimum digits per cell. */
  pad?: number;
  /** Relative countdown starts again when finished. */
  reload?: boolean;
}

export interface CounterOptions {
  /** End value; defaults to the number in the element. */
  to?: number | null;
  from?: number;
  duration?: number;
  delay?: number;
  decimals?: number;
  /** Thousands separator; defaults by language (pl: non-breaking space, en: comma). */
  separator?: string | null;
  /** Decimal separator; defaults by language (pl: comma, en: period). */
  decimal?: string | null;
  prefix?: string;
  suffix?: string;
  locale?: string | null;
  /** linear | ease-out | ease-in-out. */
  easing?: 'linear' | 'ease-out' | 'ease-in-out';
  /** Animate only the first time it enters the viewport. */
  once?: boolean;
  /** Start when it enters the viewport. */
  autostart?: boolean;
}

export interface DatepickerOptions {
  inline?: boolean;
  /** Date range selection. */
  range?: boolean;
  /** Initial value (ISO; range: "from/to"). */
  value?: string;
  /** 'YYYY-MM-DD', 'today' or an offset in days: '+7', '-30'. */
  min?: string | number | Date | null;
  max?: string | number | Date | null;
  /** Weekdays: 0 = Sunday … 6 = Saturday, e.g. "0,6". */
  disabledDays?: string | number | Array<number | string>;
  /** Specific ISO dates, comma-separated. */
  disabledDates?: string | string[];
  locale?: string | null;
  format?: string;
  /** Separator between range dates. */
  separator?: string;
  /** 1 = Monday. */
  weekStart?: number;
  /** Name of the hidden input with the ISO value. */
  name?: string;
  /** "Today" and "Clear" buttons. */
  footer?: boolean;
  closeOnSelect?: boolean;
  placement?: Placement;
  offset?: number;
  /** UI text overrides. */
  labels?: Record<string, string> | null;
}

export interface DropOptions {
  /** Toggle selector (default: previous element). */
  toggle?: string | Element | null;
  /** click | hover (default click; hover for submenus). */
  mode?: 'click' | 'hover' | null;
  /** E.g. bottom-start (default; right-start for submenus). */
  pos?: Placement | null;
  /** Distance from the toggle in px (default 8; 4 for submenus). */
  offset?: number | null;
  /** Open delay in hover mode (ms). */
  delayShow?: number;
  /** Close delay in hover mode (ms). */
  delayHide?: number;
  /** auto | true | false. */
  closeOnClick?: 'auto' | boolean;
  /** At least as wide as the toggle. */
  matchWidth?: boolean;
  flip?: boolean;
  shift?: boolean;
}

export interface FilterOptions {
  /** Selector of the items container. */
  target?: string;
  /** Selector of controls active at start. */
  selActive?: string | false;
  /** slide | fade | delayed-fade | false. */
  animation?: 'slide' | 'fade' | 'delayed-fade' | false;
  duration?: number;
}

export interface AutosizeOptions {
  /** Minimum rows (0 = from the rows attribute / CSS). */
  minRows?: number;
  /** Scrolls beyond this (0 = no limit). */
  maxRows?: number;
}

export interface PasswordToggleOptions {
  /** Field selector; default: the password field in the same wrapper. */
  target?: string | Element;
  iconShow?: string;
  iconHide?: string;
  labelShow?: string | null;
  labelHide?: string | null;
}

export interface CharCountOptions {
  /** Limit; defaults to the maxlength attribute (0 = counter only). */
  max?: number;
  /** Counter element selector; default: .pl-form-count in the field or a new element. */
  target?: string | Element;
  /** Fraction of the limit at which the counter warns. */
  warn?: number;
  template?: string;
}

export interface FormClearOptions {
  /** Selector of the field to clear; default: the field in the same wrapper. */
  target?: string | Element;
}

export interface FormValidateOptions {
  /** Validates on blur and re-checks while typing. */
  live?: boolean;
  /** Marks valid fields with .pl-form-success. */
  success?: boolean;
  /** Shakes invalid fields on submit. */
  shake?: boolean;
  /** Moves focus to the first invalid field. */
  focus?: boolean;
}

export interface HeightMatchOptions {
  /** Elements to match. */
  target?: string;
  /** Match each visual row separately. */
  row?: boolean;
}

export interface HeightViewportOptions {
  /** true → subtract the element's offset from the top; number → px. */
  offsetTop?: boolean | number;
  /** true → subtract the next element's height; 1–100 → % of viewport; >100 → px; '80px', '10vh' or a selector. */
  offsetBottom?: boolean | number | string;
  /** Stretch so the page fills the whole viewport. */
  expand?: boolean;
  /** Minimum height in px. */
  min?: number;
}

export interface IconOptions {
  name?: string;
  stroke?: number;
}

export interface LightboxOptions {
  /** slide | fade. */
  animation?: string;
  /** After the last item, go back to the first. */
  loop?: boolean;
  /** Thumbnail strip. */
  thumbs?: boolean;
  /** Item counter, "3 / 8". */
  counter?: boolean;
  /** Iframe sandbox. Default true: a profile for YouTube / Vimeo players, full isolation for any other page. A string is a custom token list; false turns it off. */
  sandbox?: boolean | string;
}

export interface ModalOptions {
  /** Clicking the backdrop closes. */
  backdropClose?: boolean;
  /** Esc closes. */
  escClose?: boolean;
  /** Backdrop click doesn't close — the dialog shakes instead. */
  static?: boolean;
  /** Allows opening on top of another overlay. */
  stack?: boolean;
}

export interface NavbarOptions {
  /** Scroll distance (px) after which the bar gets `cls`. */
  offset?: number;
  cls?: string;
  /** Hide while scrolling down. */
  hide?: boolean;
  /** Scroll distance (px) after which hiding is allowed. */
  hideOffset?: number;
  /** Minimum movement (px) that changes state. */
  tolerance?: number;
  /** Scroll container selector (default: window). */
  container?: string | null;
}

export interface NavOptions {
  /** Allows several submenus open at once. */
  multiple?: boolean;
  /** Allows closing all. */
  collapsible?: boolean;
  duration?: number;
}

export interface NotificationOptions {
  message?: string;
  title?: string;
  status?: NotificationStatus;
  pos?: NotificationPosition;
  timeout?: number;
  icon?: string | boolean | null;
  close?: boolean;
  group?: string;
  cls?: string;
  progress?: boolean;
}

export interface OffcanvasOptions {
  /** Clicking the backdrop closes. */
  backdropClose?: boolean;
  /** Esc closes. */
  escClose?: boolean;
  /** Backdrop click doesn't close — the dialog shakes instead. */
  static?: boolean;
  /** Allows opening on top of another overlay. */
  stack?: boolean;
  /** left | right | top | bottom. */
  side?: 'left' | 'right' | 'top' | 'bottom' | 'start' | 'end';
  /** false = no backdrop dimming. */
  overlay?: boolean;
  /** Close with a swipe (side panels, touch). */
  swipe?: boolean;
  /** Clicking an anchor link (#section) closes the panel. */
  anchorClose?: boolean;
}

export interface OtpOptions {
  length?: number;
  /** numeric | alphanumeric. */
  type?: string;
  letterCase?: 'upper' | 'lower' | 'preserve';
  /** Dash every N characters (0 = none). */
  separator?: number;
  /** Masks characters like a password field. */
  masked?: boolean;
  /** Name of the hidden input created when there is no own <input>. */
  name?: string;
  autofocus?: boolean;
  /** Submits the form when the code is complete. */
  submit?: boolean;
  label?: string | null;
}

export interface ParallaxOptions {
  x?: number | string | null;
  y?: number | string | null;
  scale?: number | string | null;
  rotate?: number | string | null;
  opacity?: number | string | null;
  blur?: number | string | null;
  grayscale?: number | string | null;
  saturate?: number | string | null;
  brightness?: number | string | null;
  hue?: number | string | null;
  bgx?: number | string | null;
  bgy?: number | string | null;
  /** Curve exponent: 1 linear, >1 slow start, <1 fast start. */
  easing?: number;
  /** Start offset (px, vh, % of target height). */
  start?: number | string;
  /** End offset. */
  end?: number | string;
  /** Active from this width. */
  media?: number | string | false;
  /** Element whose pass through the viewport drives progress ('!.x' → closest ancestor). */
  target?: string | false | null;
}

export interface PopoverOptions {
  title?: string;
  content?: string;
  /** Selector of an element that becomes the popover content. */
  target?: string | Element | null;
  pos?: Placement;
  /** click | hover | focus. */
  mode?: string;
  offset?: number;
  /** Close button. */
  close?: boolean;
  /** Close on click outside. */
  dismiss?: boolean;
  /** Insert title / content as HTML. JavaScript only — ignored in data-pl-popover. */
  html?: boolean;
  /** Extra classes, e.g. pl-popover-large. */
  cls?: string;
  delayShow?: number;
  delayHide?: number;
  /** Move focus into the popover if it has interactive elements. */
  focus?: boolean;
}

export interface QuantityOptions {
  min?: number | null;
  max?: number | null;
  step?: number | null;
  /** Holding a button repeats the change. */
  repeat?: boolean;
  minusLabel?: string | null;
  plusLabel?: string | null;
}

export interface RangeOptions {
  /** Two thumbs (the element wraps two inputs). */
  dual?: boolean;
  /** Value bubble: true (on hover / focus) or 'always'. */
  tooltip?: boolean | 'always';
  /** Number of tick marks generated under the slider. */
  ticks?: number;
  /** Minimum gap between thumbs (dual). */
  gap?: number;
  prefix?: string;
  suffix?: string;
  /** Selector of the element that receives the formatted value. */
  output?: string | Element;
}

export interface RatingOptions {
  value?: number;
  max?: number;
  /** Name of the radio inputs (value is submitted with the form). */
  name?: string;
  readonly?: boolean;
  /** Clicking the selected star again clears the rating. */
  clearable?: boolean;
  label?: string | null;
  /** Custom ARIA forms "one|few|many"; default: from the page language. */
  star?: string | null;
}

export interface ScrollOptions {
  /** Offset from the top (e.g. height of a sticky header). */
  offset?: number;
  /** ms or 'auto' (based on distance). */
  duration?: number | 'auto';
  /** linear | ease-in | ease-out | ease-in-out | spring. */
  easing?: string | ((progress: number) => number);
  /** Update the URL. */
  hash?: boolean;
  /** Move focus to the target. */
  focus?: boolean;
}

export interface ScrollspyOptions {
  /** Class(es) added when the element enters the viewport. */
  cls?: string;
  /** Observed elements; default: the element itself. */
  target?: string | null;
  /** Hide (.pl-invisible) until it enters the viewport. */
  hidden?: boolean;
  /** Grows (+) or shrinks (−) the viewport vertically, px. */
  offsetTop?: number;
  /** Same, horizontally. */
  offsetLeft?: number;
  /** Repeat on every entry. */
  repeat?: boolean;
  /** Delay between consecutive elements, ms. */
  delay?: number;
}

export interface ScrollspyNavOptions {
  /** Active item class. */
  cls?: string;
  /** Link ancestor that gets the class (false → the link itself). */
  closest?: string | boolean;
  /** Smooth scrolling on click. */
  scroll?: boolean;
  /** Offset from the top, px. */
  offset?: number;
  /** First item active even before the first section. */
  overflow?: boolean;
  duration?: number | 'auto';
}

export interface SliderOptions {
  /** Centers the active item. */
  center?: boolean;
  /** No looping. */
  finite?: boolean;
  /** Moves by the whole set of visible items. */
  sets?: boolean;
  autoplay?: boolean;
  autoplayInterval?: number;
  pauseOnHover?: boolean;
  draggable?: boolean;
  index?: number;
  /** Animation speed multiplier. */
  velocity?: number;
}

export interface SlideshowOptions {
  /** slide | fade | scale | push | pull | zoom. */
  animation?: string;
  autoplay?: boolean;
  autoplayInterval?: number;
  pauseOnHover?: boolean;
  /** false = height from min-height only. */
  ratio?: string | false;
  minHeight?: string | number;
  maxHeight?: string | number;
  finite?: boolean;
  draggable?: boolean;
  kenburns?: boolean;
  /** Autoplay progress bar. */
  progress?: boolean;
  index?: number;
  velocity?: number;
}

export interface SortableOptions {
  /** Sortables with the same group exchange items. */
  group?: string;
  /** Handle selector; empty = the whole item. */
  handle?: string;
  animation?: number;
  clsDrag?: string;
  clsPlaceholder?: string;
  clsEmpty?: string;
  threshold?: number;
}

export interface SpotlightOptions {
  /** Highlighted elements selector (default: the element itself). */
  target?: string | null;
}

export interface StickyOptions {
  /** Offset from the viewport top when stuck (px, vh). */
  offset?: number | string;
  /** Extra scroll distance before sticking (px, vh, % or selector). */
  top?: number | string;
  /** Alias of `end` (true → parent). */
  bottom?: boolean | string;
  /** Boundary: 'parent' / true, '!.selector' (closest ancestor) or a selector. */
  end?: boolean | string;
  clsActive?: string;
  clsInactive?: string;
  /** Animation class when sticking (reversed when unsticking). */
  animation?: string | false;
  /** Hide while scrolling down, show while scrolling up. */
  showOnUp?: boolean;
  /** Active from this width (px, '@m', media query). */
  media?: number | string | false;
  zIndex?: number | null;
}

export interface StrengthOptions {
  minLength?: number;
  /** Requirement list checked off live. */
  rules?: boolean;
  /** Text label. */
  label?: boolean;
  labels?: string | string[] | null;
  /** Field selector when it lies outside the component. */
  input?: string | Element;
  emptyLabel?: string;
}

export interface SwitcherOptions {
  /** Panels container selector; default: next sibling .pl-switcher. */
  connect?: string | Element | null;
  /** Items selector, e.g. '> *'; default '> li' or direct children. */
  toggle?: string | Element | null;
  /** Index of the item active at start. */
  active?: number | null;
  /** true → subtle entrance; false → none; a class or "forward-class, back-class". */
  animation?: boolean | string;
  /** Swiping changes the panel. */
  swiping?: boolean;
  /** Sync with the URL (panel #id or item href). */
  followHash?: boolean;
}

export interface ToggleOptions {
  /** Selector, 'next', 'prev', 'parent', '> .x'; default: href or the next element. */
  target?: string | Element | null;
  /** Class toggled on the target; without it the hidden attribute is toggled. */
  cls?: string;
  /** true → smooth height; an animation class (optionally "enter, leave"). */
  animation?: boolean | string;
  /** click | hover (can be combined: "click, hover"). */
  mode?: string;
  /** Several targets shown in turn. */
  queued?: boolean;
  /** Active only from this width (px, '@m' or a media query). */
  media?: number | string | false;
  duration?: number;
}

export interface TooltipOptions {
  title?: string;
  pos?: Placement;
  offset?: number;
  /** Show delay (ms). */
  delay?: number;
  /** Extra bubble classes, e.g. pl-tooltip-light. */
  cls?: string;
  /** Insert the title as HTML. JavaScript only — ignored in data-pl-tooltip. */
  html?: boolean;
}

export interface TotopOptions {
  /** Scroll distance (px) after which the button becomes active. */
  offset?: number;
  /** Selector of the element to return to (default: top of the page / target from href). */
  target?: string;
  /** Move focus to the target after scrolling (accessibility). */
  focus?: boolean;
  cls?: string;
}

export interface UploadOptions {
  /** Default: from the input's `multiple` attribute. */
  multiple?: boolean | null;
  /** E.g. "image/*, .pdf" (default: from the input's `accept` attribute). */
  accept?: string;
  /** MB, 0 = no limit. */
  maxSize?: number;
  /** 0 = no limit. */
  maxFiles?: number;
  /** Upload URL (XHR). */
  url?: string;
  /** FormData field name. */
  name?: string;
  method?: string;
  /** Upload right after selecting. */
  auto?: boolean;
  /** Image thumbnails. */
  thumbnails?: boolean;
  /** Seconds without progress or a response before the upload fails, 0 = no limit. */
  timeout?: number;
  /** Selector of a custom file list. */
  list?: string | Element;
  /** Show error messages under the drop zone. */
  messages?: boolean;
}

export interface VideoOptions {
  /** true | false | inview | hover. */
  autoplay?: boolean | string;
  /** Mute before autoplay (required by browsers). */
  automute?: boolean;
  /** Element reacting to the pointer ('!.x' → closest ancestor); default: the video. */
  hoverTarget?: string | false;
  /** Rewind after pausing. */
  rewind?: boolean;
  /** Visible fraction required (inview mode). */
  threshold?: number;
}

// ── Components ──────────────────────────────────────────────────────────────

/** Accordion or nav item: index or element. */
export type ItemRef = number | Element;

export class Accordion extends Component<AccordionOptions> {
  readonly items: HTMLElement[];
  /** False while the `media` option does not match. */
  readonly enabled: boolean;
  toggle(item: ItemRef): void;
  show(item: ItemRef): Promise<void>;
  hide(item: ItemRef): Promise<void>;
}

export class Alert extends Component<AlertOptions> {
  /** Closes the alert with an animation. */
  close(): Promise<void>;
  hide(): void;
}

export class Combobox extends Component<ComboboxOptions> {
  /** Selected value; an array for multiple selection. */
  readonly value: string | string[];
  open(): void;
  close(): Promise<void>;
  toggle(): void;
  setValue(value: string | string[] | null, silent?: boolean): void;
  clear(): void;
  setOptions(list: Array<string | ComboboxItem>, silent?: boolean): void;
  refresh(): void;
}

export class Countdown extends Component<CountdownOptions> {
  readonly running: boolean;
  start(): void;
  stop(): void;
  reset(options?: Partial<CountdownOptions>): void;
}

export class Counter extends Component<CounterOptions> {
  start(to?: number): void;
  stop(): void;
  reset(): void;
}

export class Datepicker extends Component<DatepickerOptions> {
  /** Value in ISO format (`YYYY-MM-DD`); `from/to` for a range. */
  readonly value: string;
  open(): void;
  close(): Promise<void>;
  toggle(): void;
  setDate(value: string | Date | Array<string | Date> | null, silent?: boolean): void;
  getDate(): Date | [Date | null, Date | null] | null;
  clear(): void;
  update(options?: Partial<DatepickerOptions>): void;
}

export class Drop extends Component<DropOptions> {
  show(): void;
  hide(): Promise<void>;
  toggle(): void;
}

export interface FilterState {
  filter?: Record<string, string>;
  sort?: [attribute: string, order: 'asc' | 'desc'] | [];
}

export class Filter extends Component<FilterOptions> {
  apply(control: Element): void;
  setState(state: FilterState, animate?: boolean): void;
  getState(): FilterState;
  reset(): void;
}

export class Autosize extends Component<AutosizeOptions> {
  update(): void;
}

export class PasswordToggle extends Component<PasswordToggleOptions> {
  show(): void;
  hide(): void;
  toggle(): void;
}

export class CharCount extends Component<CharCountOptions> {
  update(): void;
}

export class FormClear extends Component<FormClearOptions> {
  clear(): void;
}

export class FormValidate extends Component<FormValidateOptions> {
  /** Validates the whole form; `true` when every field is valid. */
  validate(): boolean;
  validateField(field: Target): boolean;
  reset(): void;
}

export class HeightMatch extends Component<HeightMatchOptions> {}
export class HeightViewport extends Component<HeightViewportOptions> {}

export class Icon extends Component<IconOptions> {
  render(name?: string): void;
}

export interface LightboxItem {
  source: string;
  type?: string;
  caption?: string;
  thumb?: string;
  alt?: string;
  poster?: string;
}

export interface LightboxPanelOptions extends LightboxOptions {
  items: LightboxItem[];
  index?: number;
}

export interface LightboxPanel {
  show(index?: number): Promise<void>;
  hide(): void;
  next(): void;
  prev(): void;
  destroy(): void;
}

export class Lightbox extends Component<LightboxOptions> {
  show(index?: number): void;
  hide(): void;
  next(): void;
  prev(): void;
}

export class Modal extends Component<ModalOptions> {
  show(opener?: Element): Promise<void>;
  hide(): Promise<void>;
  toggle(opener?: Element): Promise<void>;
}

export class Offcanvas extends Component<OffcanvasOptions> {
  show(opener?: Element): Promise<void>;
  hide(): Promise<void>;
  toggle(opener?: Element): Promise<void>;
}

export class Navbar extends Component<NavbarOptions> {
  show(): void;
  hide(): void;
  update(): void;
}

export class Nav extends Component<NavOptions> {
  toggle(item: ItemRef): void;
  show(item: ItemRef): Promise<void>;
  hide(item: ItemRef): Promise<void>;
}

/** Options of `Plossy.notification({...})` — more than the `data-pl-notification` attribute accepts. */
export interface NotificationConfig extends NotificationOptions {
  /** Action button in the notification. */
  action?: { label: string; onClick?: (notification: NotificationHandle) => void } | null;
  /** Insert `message` as HTML (JavaScript only). */
  html?: boolean;
  onClose?: ((notification: NotificationHandle) => void) | null;
}

export interface NotificationHandle {
  readonly el: HTMLElement;
  readonly options: NotificationConfig;
  close(): void;
  update(message: string): void;
}

export class Notification extends Component<NotificationOptions> {
  /** Shows the notification; `null` when `pl:beforeshow` was cancelled. */
  show(): NotificationHandle | null;
}

export class Otp extends Component<OtpOptions> {
  value: string;
  readonly complete: boolean;
  setValue(code: string): void;
  clear(focus?: boolean): void;
  focus(): void;
  error(options?: { clear?: boolean }): void;
  success(): void;
  reset(): void;
  disable(state?: boolean): void;
}

export class Parallax extends Component<ParallaxOptions> {}

export class Popover extends Component<PopoverOptions> {
  show(): void;
  hide(): Promise<void>;
  toggle(): void;
  update(options?: Partial<PopoverOptions>): void;
}

export class Quantity extends Component<QuantityOptions> {
  value: number;
  set(value: number | string): void;
  /** Changes the value by one step: `1` up, `-1` down. */
  step(direction?: number): void;
  /** Re-reads the field after another script changed it without an event (e.g. jQuery `.val()`). */
  refresh(): void;
  disable(state?: boolean): void;
}

export class Range extends Component<RangeOptions> {
  /** Value; a `[from, to]` pair for two thumbs. */
  readonly value: number | [number, number];
  set(value: number | [number, number]): void;
  update(): void;
}

export class Rating extends Component<RatingOptions> {
  value: number;
  set(value: number): void;
  clear(): void;
  disable(state?: boolean): void;
}

export class Scroll extends Component<ScrollOptions> {
  /** Smoothly scrolls to the given target or the one declared on the trigger. */
  scrollTo(target?: Target): Promise<boolean>;
}
export class Scrollspy extends Component<ScrollspyOptions> {}
export class ScrollspyNav extends Component<ScrollspyNavOptions> {}

/** Slide target: index or direction. */
export type SlideTarget = number | 'next' | 'previous';

export class Slider extends Component<SliderOptions> {
  show(target: SlideTarget): void;
  startAutoplay(): void;
  stopAutoplay(): void;
  update(): void;
}

export class Slideshow extends Component<SlideshowOptions> {
  show(target: SlideTarget): void;
  startAutoplay(): void;
  stopAutoplay(): void;
  update(): void;
}

export class Sortable extends Component<SortableOptions> {
  /** Item order as a list of attribute values (default `id`). */
  toArray(attribute?: string): string[];
  refresh(): void;
}

export class Spotlight extends Component<SpotlightOptions> {}
export class Sticky extends Component<StickyOptions> {}

export interface StrengthResult {
  score: number;
  label: string;
  rules: Record<string, boolean>;
}

export class Strength extends Component<StrengthOptions> {
  readonly score: number;
  readonly rules: Record<string, boolean>;
  check(value?: string): StrengthResult;
  update(): void;
}

export class Switcher extends Component<SwitcherOptions> {
  readonly index: number;
  show(index: number): void;
}

export class Toggle extends Component<ToggleOptions> {
  toggle(): Promise<void>;
  isToggled(): boolean;
}

export class Tooltip extends Component<TooltipOptions> {
  show(): void;
  hide(): Promise<void>;
  setTitle(title: string): void;
}

export class Totop extends Component<TotopOptions> {
  scroll(): void;
  refresh(): void;
}

export class Upload extends Component<UploadOptions> {
  readonly files: File[];
  add(files: FileList | File[]): void;
  remove(file: File): void;
  clear(): void;
  /** Opens the system file picker. */
  browse(): void;
  upload(): void;
  setProgress(file: File, percent: number): void;
  complete(file: File, response?: any): void;
  fail(file: File, message?: string): void;
}

export class Video extends Component<VideoOptions> {
  play(): void;
  pause(): void;
}

// ── Plossy object ───────────────────────────────────────────────────────────

/** `Plossy.name(element, options)` — creates the component or returns the running instance; `null` when there is no element. */
export type Factory<C, O> = (target: Target, options?: Partial<O>) => C | null;

export interface DialogOptions extends ModalOptions {
  /** Extra classes of the `<dialog>` element. */
  cls?: string;
  [key: string]: any;
}

export interface ModalFactory extends Factory<Modal, ModalOptions> {
  /** Opens a modal with the given content (HTML or a node) and removes it after closing. */
  dialog(content: string | Node, options?: DialogOptions): Modal;
  alert(message: string, options?: DialogOptions): Promise<void>;
  confirm(message: string, options?: DialogOptions): Promise<boolean>;
  prompt(message: string, value?: string, options?: DialogOptions): Promise<string | null>;
  /** Default button labels — can be overridden globally. */
  labels: Record<string, string>;
}

export interface ScrollToOptions {
  offset?: number;
  duration?: number | 'auto';
  easing?: ScrollOptions['easing'];
  container?: Target;
  signal?: AbortSignal;
  [key: string]: any;
}

export interface ScrollFactory extends Factory<Scroll, ScrollOptions> {
  /** Smoothly scrolls to an element or position. `true` when reached, `false` when interrupted. */
  to(target: Target | number, options?: ScrollToOptions): Promise<boolean>;
}

export interface NotificationFunction {
  (message: string, options?: NotificationConfig): NotificationHandle;
  (options: NotificationConfig): NotificationHandle;
  /** Closes all notifications (or only those in a group). */
  closeAll(group?: string): void;
  defaults: NotificationConfig;
}

export interface PlaceOptions {
  placement?: Placement;
  offset?: number;
  flip?: boolean;
  shift?: boolean;
  padding?: number;
  matchWidth?: boolean;
}

/**
 * Helpers used by the components. The documented ones (toggleHeight, place, autoPlace, showLayer, hideLayer,
 * lockScroll, unlockScroll, animateClass, animationsDone, focusables, tabbables, debounce, rafThrottle, t, langOf,
 * prefersReducedMotion, isRtl) are public and stable; those marked @internal may change in any release.
 */
export interface PlossyUtil {
  /** @internal Used by Plossy components; may change in any release. */
  $(selector: Target | null | undefined, context?: ParentNode): HTMLElement | null;
  /** @internal Used by Plossy components; may change in any release. */
  $$(selector: string | Element | Iterable<Element> | null | undefined, context?: ParentNode): HTMLElement[];
  /** @internal Used by Plossy components; may change in any release. */
  uid(prefix?: string): string;
  /** @internal Used by Plossy components; may change in any release. */
  clamp(value: number, min: number, max: number): number;
  /** @internal Used by Plossy components; may change in any release. */
  parseOptions(value: string | null, defaults?: Record<string, any>, primary?: string | null, schema?: Record<string, OptionRule>): Record<string, any>;
  /** UI text in the element's language: `t('combobox.empty', {}, el)`; `{n}` also picks the plural form. */
  t(key: string, vars?: Record<string, string | number>, el?: Element | null): string;
  /** Element language tag: `Plossy.config.locale`, closest `[lang]`, `<html lang>` or `'en'`. */
  langOf(el?: Element | null): string;
  /** @internal Used by Plossy components; may change in any release. */
  queryTargets(el: Element, target: Target | null | undefined): Element[];
  /** Elements inside `el` that can take focus, from the keyboard or from code (also `tabindex="-1"`); without disabled, inert, hidden and invisible ones. */
  focusables(el: Element): HTMLElement[];
  /** The focusable elements the Tab key stops at, in Tab order: positive `tabindex` first, a radio group as one stop, without `tabindex="-1"`. */
  tabbables(el: Element): HTMLElement[];
  animationsDone(el: Element): Promise<unknown>;
  animateClass(el: Element, className: string): Promise<void>;
  toggleHeight(el: HTMLElement, show: boolean, options?: { duration?: number; easing?: string }): Promise<unknown>;
  showLayer(el: HTMLElement): void;
  hideLayer(el: HTMLElement): void;
  place(floating: HTMLElement, reference: Element | DOMRect, options?: PlaceOptions): unknown;
  /** Keeps the position on scroll and resize. Returns a function that stops it. */
  autoPlace(floating: HTMLElement, reference: Element, options?: PlaceOptions): () => void;
  lockScroll(): void;
  unlockScroll(): void;
  rafThrottle<F extends (...args: any[]) => void>(fn: F, signal?: AbortSignal): F & { cancel(): void };
  debounce<F extends (...args: any[]) => void>(fn: F, wait?: number): F & { /** Drops a call that is still waiting. */ cancel(): void };
  prefersReducedMotion(): boolean;
  /** Whether the element is in right-to-left text (`dir="rtl"`). */
  isRtl(el: Element): boolean;
}

/**
 * Your own components registered with `Plossy.register()` — declare them so TypeScript knows them:
 *
 * ```ts
 * declare module 'plossy' {
 *   interface PlossyCustomComponents {
 *     myWidget: Factory<MyWidget, MyWidgetOptions>;
 *   }
 * }
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface PlossyCustomComponents {}

/** Registered name (`data-pl-{name}`) → class, used by `getInstance()` to infer the type. */
export interface PlossyComponents {
  accordion: Accordion;
  alert: Alert;
  autosize: Autosize;
  'char-count': CharCount;
  combobox: Combobox;
  countdown: Countdown;
  counter: Counter;
  datepicker: Datepicker;
  drop: Drop;
  filter: Filter;
  'form-clear': FormClear;
  'form-validate': FormValidate;
  'height-match': HeightMatch;
  'height-viewport': HeightViewport;
  icon: Icon;
  lightbox: Lightbox;
  modal: Modal;
  nav: Nav;
  navbar: Navbar;
  notification: Notification;
  offcanvas: Offcanvas;
  otp: Otp;
  parallax: Parallax;
  'password-toggle': PasswordToggle;
  popover: Popover;
  quantity: Quantity;
  range: Range;
  rating: Rating;
  scroll: Scroll;
  scrollspy: Scrollspy;
  'scrollspy-nav': ScrollspyNav;
  slider: Slider;
  slideshow: Slideshow;
  sortable: Sortable;
  spotlight: Spotlight;
  sticky: Sticky;
  strength: Strength;
  switcher: Switcher;
  toggle: Toggle;
  tooltip: Tooltip;
  totop: Totop;
  upload: Upload;
  video: Video;
}

/** What `plossy/core` provides on its own; component functions appear as their modules are imported. */
export interface PlossyCoreApi extends PlossyCustomComponents {
  /** Library version, e.g. `'0.8.7'` — useful in bug reports. */
  readonly version: string;
  /** Registers a custom component as `data-pl-{name}` and `Plossy.{name}()`. */
  register<T extends typeof Component<any>>(name: string, Class: T): T;
  /** Starts auto-initialization: scans the document and watches it for changes (automatic on import in the browser). */
  start(): void;
  /** Stops watching the document. Running instances are kept; `start()` scans and watches again. */
  stop(): void;
  /** Initializes components inside a fragment (usually happens automatically). */
  scan(root?: ParentNode): void;
  /** Announces plain text in a persistent status region without moving focus. */
  announce(message: string): void;
  /** Captures focus before a fragment is replaced. The returned function restores it when safe. */
  captureFocus(container: Element): (replacement?: Element) => boolean;
  /** Destroys every instance inside `root` (default: the whole document), the root element included. */
  destroy(root?: ParentNode): void;
  getInstance<K extends keyof PlossyComponents>(el: Element, name: K): PlossyComponents[K] | null;
  getInstance<C = Component<any>>(el: Element, name: string): C | null;
  /** Global settings. */
  config: PlossyConfig;
  /** Adds a language or overrides selected texts: `Plossy.addLocale('de', { 'combobox.empty': 'Keine Ergebnisse' })`. */
  addLocale(code: string, messages: PlossyMessages): void;
  /** Built-in and added languages: `{ en: {…}, pl: {…} }`. */
  locales: Record<string, PlossyMessages>;
  Component: typeof Component;
  util: PlossyUtil;
}

export interface PlossyApi extends PlossyCoreApi {
  accordion: Factory<Accordion, AccordionOptions>;
  alert: Factory<Alert, AlertOptions>;
  autosize: Factory<Autosize, AutosizeOptions>;
  charCount: Factory<CharCount, CharCountOptions>;
  combobox: Factory<Combobox, ComboboxOptions>;
  countdown: Factory<Countdown, CountdownOptions>;
  counter: Factory<Counter, CounterOptions>;
  datepicker: Factory<Datepicker, DatepickerOptions>;
  drop: Factory<Drop, DropOptions>;
  filter: Factory<Filter, FilterOptions>;
  formClear: Factory<FormClear, FormClearOptions>;
  formValidate: Factory<FormValidate, FormValidateOptions>;
  heightMatch: Factory<HeightMatch, HeightMatchOptions>;
  heightViewport: Factory<HeightViewport, HeightViewportOptions>;
  icon: Factory<Icon, IconOptions>;
  lightbox: Factory<Lightbox, LightboxOptions>;
  modal: ModalFactory;
  nav: Factory<Nav, NavOptions>;
  navbar: Factory<Navbar, NavbarOptions>;
  offcanvas: Factory<Offcanvas, OffcanvasOptions>;
  otp: Factory<Otp, OtpOptions>;
  parallax: Factory<Parallax, ParallaxOptions>;
  passwordToggle: Factory<PasswordToggle, PasswordToggleOptions>;
  popover: Factory<Popover, PopoverOptions>;
  quantity: Factory<Quantity, QuantityOptions>;
  range: Factory<Range, RangeOptions>;
  rating: Factory<Rating, RatingOptions>;
  scroll: ScrollFactory;
  scrollspy: Factory<Scrollspy, ScrollspyOptions>;
  scrollspyNav: Factory<ScrollspyNav, ScrollspyNavOptions>;
  slider: Factory<Slider, SliderOptions>;
  slideshow: Factory<Slideshow, SlideshowOptions>;
  sortable: Factory<Sortable, SortableOptions>;
  spotlight: Factory<Spotlight, SpotlightOptions>;
  sticky: Factory<Sticky, StickyOptions>;
  strength: Factory<Strength, StrengthOptions>;
  switcher: Factory<Switcher, SwitcherOptions>;
  toggle: Factory<Toggle, ToggleOptions>;
  tooltip: Factory<Tooltip, TooltipOptions>;
  totop: Factory<Totop, TotopOptions>;
  upload: Factory<Upload, UploadOptions>;
  video: Factory<Video, VideoOptions>;

  /** Notification from code: `Plossy.notification('Saved')`. */
  notification: NotificationFunction;
  /** Gallery without markup. */
  lightboxPanel(options: LightboxPanelOptions): LightboxPanel;
  /** Icon registry for `data-pl-icon`. */
  icons: {
    add(icons: Record<string, string>): void;
    names(): string[];
    get(name: string): string | null;
  };
}

declare const Plossy: PlossyApi;
export default Plossy;

/** Same object as the default export. */
export const api: PlossyApi;

export const register: PlossyApi['register'];
export const scan: PlossyApi['scan'];
export const getInstance: PlossyApi['getInstance'];
export const config: PlossyConfig;
export const addLocale: PlossyApi['addLocale'];
export const locales: PlossyApi['locales'];
export const t: PlossyUtil['t'];
export const langOf: PlossyUtil['langOf'];
/** Locale code used for an element's UI texts: exact ('pt-br'), then base ('pt'), then 'en'. */
export function localeOf(el?: Element | null): string;
/** Library version, e.g. '0.8.7'. */
export const version: string;
/** Starts auto-initialization (happens automatically on import in the browser). */
export function start(): void;
export const stop: PlossyApi['stop'];
export const destroy: PlossyApi['destroy'];
export const announce: PlossyCoreApi['announce'];
export const captureFocus: PlossyCoreApi['captureFocus'];

export const $: PlossyUtil['$'];
export const $$: PlossyUtil['$$'];
export const uid: PlossyUtil['uid'];
export const clamp: PlossyUtil['clamp'];
export function camel(value: string): string;
export const parseOptions: PlossyUtil['parseOptions'];
export const queryTargets: PlossyUtil['queryTargets'];
export const focusables: PlossyUtil['focusables'];
export const tabbables: PlossyUtil['tabbables'];
export const animationsDone: PlossyUtil['animationsDone'];
export const animateClass: PlossyUtil['animateClass'];
export const toggleHeight: PlossyUtil['toggleHeight'];
export const showLayer: PlossyUtil['showLayer'];
export const hideLayer: PlossyUtil['hideLayer'];
export const place: PlossyUtil['place'];
export const autoPlace: PlossyUtil['autoPlace'];
export const lockScroll: PlossyUtil['lockScroll'];
export const unlockScroll: PlossyUtil['unlockScroll'];
export const rafThrottle: PlossyUtil['rafThrottle'];
export const debounce: PlossyUtil['debounce'];
export const prefersReducedMotion: PlossyUtil['prefersReducedMotion'];
/** @internal Used by Plossy components; may change in any release. */
export function mediaQuery(value: number | string | false | null | undefined): MediaQueryList | null;
export const isRtl: PlossyUtil['isRtl'];

// ── Events and global object ────────────────────────────────────────────────

/** Event names sent by components. `detail` contents are described in the "Events" tables in the docs. */
export type PlossyEventName =
  | 'active'
  | 'added'
  | 'afterfilter'
  | 'beforefilter'
  | 'beforehide'
  | 'beforeitemshow'
  | 'beforeopen'
  | 'beforescroll'
  | 'beforesend'
  | 'beforeshow'
  | 'change'
  | 'clear'
  | 'close'
  | 'complete'
  | 'completeall'
  | 'create'
  | 'end'
  | 'error'
  | 'exceed'
  | 'hidden'
  | 'hide'
  | 'inactive'
  | 'input'
  | 'invalid'
  | 'inview'
  | 'itemhide'
  | 'itemshow'
  | 'itemshown'
  | 'match'
  | 'moved'
  | 'notificationclose'
  | 'open'
  | 'outview'
  | 'pause'
  | 'play'
  | 'progress'
  | 'remove'
  | 'removed'
  | 'resize'
  | 'scroll'
  | 'scrolled'
  | 'select'
  | 'show'
  | 'shown'
  | 'start'
  | 'stop'
  | 'tick'
  | 'valid'
  | 'within';

type PlossyEventMap = { [K in PlossyEventName as `pl:${K}`]: PlossyEvent };

declare global {
  interface GlobalEventHandlersEventMap extends PlossyEventMap {}

  interface Window {
    Plossy: PlossyApi;
  }

  /** Global object available after loading `plossy.min.js` with a `<script>` tag. */
  // eslint-disable-next-line no-var
  var Plossy: PlossyApi;
}
