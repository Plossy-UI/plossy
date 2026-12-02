// Plossy — built-in UI texts: English (the default language).
// {name} is a placeholder; objects hold plural forms chosen with Intl.PluralRules (one, few, many, other).
// Every key here must also exist in pl.js (and in any other language added with Plossy.addLocale).
export default {
  // Shared
  close: 'Close',
  clear: 'Clear',
  previous: 'Previous',
  next: 'Next',
  loading: 'Loading',
  quote: '“{text}”',

  // Combobox
  'combobox.empty': 'No results',
  'combobox.loading': 'Searching…',
  'combobox.create': 'Add',
  'combobox.options': 'Options',
  'combobox.remove': 'Remove: {label}',
  'combobox.minLength': { one: 'Type at least {n} character to search', other: 'Type at least {n} characters to search' },
  'combobox.error': 'Couldn’t load results',

  // Datepicker
  'datepicker.dialog': 'Choose a date',
  'datepicker.prevMonth': 'Previous month',
  'datepicker.nextMonth': 'Next month',
  'datepicker.prevYear': 'Previous year',
  'datepicker.nextYear': 'Next year',
  'datepicker.prevYears': 'Previous years',
  'datepicker.nextYears': 'Next years',
  'datepicker.pickMonth': 'Choose a month',
  'datepicker.pickYear': 'Choose a year',
  'datepicker.today': 'Today',
  'datepicker.clear': 'Clear',

  // Countdown (screen reader text)
  'countdown.days': 'days',
  'countdown.hours': 'hr',
  'countdown.minutes': 'min',
  'countdown.seconds': 's',

  // Slider, Slideshow
  'popover.label': 'Popover',
  'slider.carousel': 'carousel',
  'slider.slide': 'slide',
  'slider.position': '{n} of {count}',
  'slider.previous': 'Previous slide',
  'slider.next': 'Next slide',
  'slider.goto': 'Slide {n}',

  // Lightbox
  'lightbox.label': 'Gallery',
  'lightbox.role': 'gallery',
  'lightbox.thumbs': 'Thumbnails',
  'lightbox.item': 'Item {n}',
  'lightbox.error': 'Couldn’t load the content.',
  'lightbox.embed': 'Embedded content',

  // Modal (Plossy.modal.alert / confirm / prompt)
  'modal.ok': 'OK',
  'modal.cancel': 'Cancel',
  'modal.close': 'Close',
  'modal.alert': 'Message',
  'modal.confirm': 'Confirmation',
  'modal.prompt': 'Question',

  // Notification, Offcanvas, To top
  'notification.close': 'Close notification',
  'offcanvas.label': 'Side panel',
  'totop.label': 'Back to top',

  // Quantity, Rating, OTP
  'quantity.label': 'Quantity',
  'quantity.minus': 'Decrease',
  'quantity.plus': 'Increase',
  'rating.label': 'Rating',
  'rating.star': { one: '{n} star', other: '{n} stars' },
  'rating.none': 'No rating',
  'otp.label': 'One-time code',
  'otp.char': 'Character {n} of {count}',

  // Password toggle, password strength
  'password.show': 'Show password',
  'password.hide': 'Hide password',
  'strength.levels': 'Weak, Fair, Good, Strong',
  'strength.meter': 'Password strength',
  'strength.empty': 'No password',
  'strength.met': 'met',
  'strength.unmet': 'not met',
  'strength.rule.length': { one: 'At least {n} character', other: 'At least {n} characters' },
  'strength.rule.case': 'Lowercase and uppercase letter',
  'strength.rule.digit': 'At least one digit',
  'strength.rule.symbol': 'A special character (e.g. ! @ # ?)',

  // Form validation
  'validation.required': 'This field is required.',
  'validation.checkbox': 'Check this box to continue.',
  'validation.radio': 'Choose one of the options.',
  'validation.file': 'Choose a file.',
  'validation.select': 'Choose an item from the list.',
  'validation.email': 'Enter a valid email address, e.g. jane@example.com.',
  'validation.url': 'Enter a valid URL, e.g. https://example.com.',
  'validation.type': 'Enter a value in the correct format.',
  'validation.pattern': 'Enter a value in the required format.',
  'validation.minlength': { one: 'Enter at least {n} character (currently {length}).', other: 'Enter at least {n} characters (currently {length}).' },
  'validation.maxlength': { one: 'Enter at most {n} character (currently {length}).', other: 'Enter at most {n} characters (currently {length}).' },
  'validation.min': 'The value can’t be less than {min}.',
  'validation.max': 'The value can’t be greater than {max}.',
  'validation.step': 'Enter a value that matches the allowed step.',
  'validation.bad': 'Enter a valid value.',

  // Upload
  'upload.choose': 'Choose files',
  'upload.type': 'The file “{name}” has a format that isn’t allowed.',
  'upload.size': 'The file “{name}” is too large ({size}). The maximum size is {max} MB.',
  'upload.count': { one: 'You can add at most {n} file.', other: 'You can add at most {n} files.' },
  'upload.remove': 'Remove file {name}',
  'upload.progress': 'Upload progress: {name}',
  'upload.uploading': 'Uploading… {percent}%',
  'upload.done': 'Uploaded',
  'upload.failed': 'Couldn’t upload the file.',
  'upload.failedStatus': 'Couldn’t upload the file (error {status}).',
  'upload.failedNetwork': 'Couldn’t upload the file — check your connection.',
  'upload.failedTimeout': 'Couldn’t upload the file — the server stopped responding.',

  // Sortable (screen reader announcements)
  'sortable.help': 'Press space to pick up an item. Use the arrow keys to move it, space or Enter to drop it, and Escape to cancel.',
  'sortable.role': 'sortable item',
  'sortable.lifted': 'Picked up: {label}. Position {n} of {count}. Use the arrow keys to move, space to drop, Escape to cancel.',
  'sortable.moved': 'Position {n} of {count}.',
  'sortable.cancelled': 'Cancelled. {label} returns to position {n} of {count}.',
  'sortable.dropped': 'Dropped: {label}. Position {n} of {count}.',
};
