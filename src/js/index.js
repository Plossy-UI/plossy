// Plossy JS entry point: imports all components and starts auto-initialization.
import { addLocale, api, start } from './core.js';
import pl from './locale/pl.js';

// The full bundle ships Polish; module imports add it with `import 'plossy/locale/pl'`.
addLocale('pl', pl);

import './components/accordion.js';
import './components/alert.js';
import './components/countdown.js';
import './components/icon.js';
import './components/navbar.js';
import './components/totop.js';
import './components/upload.js';
import './components/otp.js';
import './components/strength.js';
import './components/rating.js';
import './components/quantity.js';
import './components/combobox.js';
import './components/datepicker.js';
import './components/range.js';
import './components/form.js';
import './components/drop.js';
import './components/tooltip.js';
import './components/popover.js';
import './components/modal.js';
import './components/offcanvas.js';
import './components/notification.js';
import './components/lightbox.js';
import './components/toggle.js';
import './components/switcher.js';
import './components/scrollspy.js';
import './components/scroll.js';
import './components/sticky.js';
import './components/parallax.js';
import './components/slider.js';
import './components/slideshow.js';
import './components/sortable.js';
import './components/filter.js';
import './components/video.js';
import './components/counter.js';
import './components/height-match.js';
import './components/spotlight.js';

if (typeof window !== 'undefined') {
  window.Plossy = api;
  start();
}

export default api;
export * from './core.js';

// Component classes, e.g. `import { Modal } from 'plossy'` (for extending or instanceof checks).
export { default as Accordion } from './components/accordion.js';
export { default as Alert } from './components/alert.js';
export { default as Combobox } from './components/combobox.js';
export { default as Countdown } from './components/countdown.js';
export { default as Counter } from './components/counter.js';
export { default as Datepicker } from './components/datepicker.js';
export { default as Drop } from './components/drop.js';
export { default as Filter } from './components/filter.js';
export { Autosize, CharCount, FormClear, FormValidate, PasswordToggle } from './components/form.js';
export { HeightMatch, HeightViewport } from './components/height-match.js';
export { default as Icon } from './components/icon.js';
export { default as Lightbox } from './components/lightbox.js';
export { default as Modal } from './components/modal.js';
export { Nav, Navbar } from './components/navbar.js';
export { default as Notification } from './components/notification.js';
export { default as Offcanvas } from './components/offcanvas.js';
export { default as Otp } from './components/otp.js';
export { default as Parallax } from './components/parallax.js';
export { default as Popover } from './components/popover.js';
export { default as Quantity } from './components/quantity.js';
export { default as Range } from './components/range.js';
export { default as Rating } from './components/rating.js';
export { default as Scroll } from './components/scroll.js';
export { Scrollspy, ScrollspyNav } from './components/scrollspy.js';
export { default as Slider } from './components/slider.js';
export { default as Slideshow } from './components/slideshow.js';
export { default as Sortable } from './components/sortable.js';
export { default as Spotlight } from './components/spotlight.js';
export { default as Sticky } from './components/sticky.js';
export { default as Strength } from './components/strength.js';
export { default as Switcher } from './components/switcher.js';
export { default as Toggle } from './components/toggle.js';
export { default as Tooltip } from './components/tooltip.js';
export { default as Totop } from './components/totop.js';
export { default as Upload } from './components/upload.js';
export { default as Video } from './components/video.js';
