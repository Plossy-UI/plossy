---
title: Upload
description: A "drag and drop" zone with a file list, image thumbnails, size and type validation, and a progress bar for every file.
---

## Basic usage

Add `data-pl-upload` to a `.pl-upload` element. Inside, put a `.pl-upload-icon` icon, a `.pl-upload-text` text and a `.pl-upload-link` label wrapping an `<input type="file">`; the input is visually hidden but stays reachable from the keyboard. The list of selected files appears right below the zone.

```html example
<div class="pl-upload" data-pl-upload>
  <span class="pl-upload-icon" data-pl-icon="cloud-upload"></span>
  <p class="pl-upload-text">Drag a file here or <label class="pl-upload-link">choose a file<input type="file" name="zalacznik"></label></p>
  <p class="pl-upload-hint">Any format</p>
</div>
```

Without the `url` option the component doesn't send anything. It keeps the selection in the form field (even after you remove items from the list), so a regular `<form>` submits exactly what you see.

## Multiple files and limits

`multiple: true` lets you keep adding files. `max-size` (in MB) and `max-files` limit the selection; rejected files fire a `pl:error` event, and a message shows up under the zone.

```html example
<div class="pl-upload" data-pl-upload="multiple: true; max-size: 2; max-files: 3">
  <span class="pl-upload-icon" data-pl-icon="files"></span>
  <p class="pl-upload-text">Drop your documents or <label class="pl-upload-link">browse your files<input type="file" name="dokumenty[]" multiple></label></p>
  <p class="pl-upload-hint">Max. 3 files · up to 2 MB each</p>
</div>
```

## File types and thumbnails

The `accept` option (or the input's `accept` attribute) also applies to files dropped on the zone. Images get a thumbnail; the `.pl-upload-list-grid` class on your own list turns it into a tile gallery.

```html example
<div class="pl-upload" data-pl-upload="multiple: true; accept: image/*; list: #demo-upload-gallery">
  <span class="pl-upload-icon" data-pl-icon="images"></span>
  <p class="pl-upload-text">Add product photos: drag them in or <label class="pl-upload-link">choose from your files<input type="file" multiple></label></p>
  <p class="pl-upload-hint">PNG · JPG · WebP · SVG</p>
</div>
<ul class="pl-upload-list pl-upload-list-grid" id="demo-upload-gallery"></ul>
```

## Upload progress

When you set `url`, each file is sent in its own `POST` request (XHR), and the bar shows the real progress. The docs have no backend, so below the progress is simulated with the `setProgress()` and `complete()` methods; you'd use the same ones with your own upload mechanism (e.g. `fetch` to cloud storage).

```html example
<div class="pl-upload" id="demo-upload-progress" data-pl-upload="multiple: true; max-size: 10">
  <span class="pl-upload-icon" data-pl-icon="cloud-upload"></span>
  <p class="pl-upload-text">Drag files here to upload them, or <label class="pl-upload-link">choose files<input type="file" multiple></label></p>
  <p class="pl-upload-hint">Up to 10 MB · every fifth file "won't make it"</p>
</div>
```

```js example-js
const zone = document.querySelector('#demo-upload-progress');
let counter = 0;

zone.addEventListener('pl:select', (event) => {
  const upload = event.detail.component;

  event.detail.files.forEach((file) => {
    const willFail = ++counter % 5 === 0;
    let percent = 0;

    const timer = setInterval(() => {
      if (!upload.files.includes(file)) return clearInterval(timer); // removed mid-upload
      percent += 4 + Math.random() * 14;

      if (willFail && percent > 60) {
        clearInterval(timer);
        upload.fail(file, 'The server rejected the file. Please try again.');
      } else if (percent >= 100) {
        clearInterval(timer);
        upload.complete(file, { ok: true });
      } else {
        upload.setProgress(file, percent);
      }
    }, 180);
  });
});
```

A real upload only needs an address:

```html
<div class="pl-upload" data-pl-upload="url: /api/upload; name: plik; multiple: true">…</div>
```

## Compact variant

`.pl-upload-small` lays the zone out in a single row, which is good for forms and modals. `.pl-upload-muted` gives it a filled background with no border.

```html example column
<div>
  <div class="pl-upload pl-upload-small" data-pl-upload="accept: .pdf,.doc,.docx; max-size: 5">
    <span class="pl-upload-icon" data-pl-icon="paperclip"></span>
    <p class="pl-upload-text">Drop your resume or <label class="pl-upload-link">choose a file<input type="file" name="cv"></label></p>
    <p class="pl-upload-hint">PDF, DOC · 5 MB</p>
  </div>
</div>
<div>
  <div class="pl-upload pl-upload-small pl-upload-muted" data-pl-upload="accept: image/*">
    <span class="pl-upload-icon" data-pl-icon="camera"></span>
    <p class="pl-upload-text">Profile photo: <label class="pl-upload-link">change<input type="file" name="avatar"></label></p>
    <p class="pl-upload-hint">Square, min. 400 px</p>
  </div>
</div>
```

## The whole zone as a button

If you leave out the `<input>`, the component creates it for you, and the whole zone becomes clickable and keyboard-accessible (Enter / Space).

```html example
<div class="pl-upload pl-upload-muted" data-pl-upload="multiple: true; name: skany[]">
  <span class="pl-upload-icon" data-pl-icon="upload"></span>
  <p class="pl-upload-text">Click or drop scanned invoices</p>
  <p class="pl-upload-hint">We'll recognize them automatically</p>
</div>
```

## Disabled state

The `.pl-disabled` class (or the input's `disabled` attribute) locks the zone.

```html example
<div class="pl-upload pl-upload-small pl-disabled" data-pl-upload>
  <span class="pl-upload-icon" data-pl-icon="lock"></span>
  <p class="pl-upload-text">Uploads are available once your account is verified</p>
</div>
```

## Events and methods

All events bubble; `event.detail` holds the file (`file`) or files (`files`) and the instance (`component`).

```html example
<div class="pl-upload pl-upload-small" id="demo-upload-events" data-pl-upload="multiple: true; max-size: 1">
  <span class="pl-upload-icon" data-pl-icon="file-text"></span>
  <p class="pl-upload-text">Add files (up to 1 MB): <label class="pl-upload-link">choose<input type="file" multiple></label></p>
</div>
<p class="pl-margin-small-top">
  <button class="pl-button pl-button-small" type="button" id="demo-upload-clear">Clear list</button>
  <span class="pl-text-muted pl-margin-small-left" id="demo-upload-log">No files.</span>
</p>
```

```js example-js
const zone = document.querySelector('#demo-upload-events');
const log = document.querySelector('#demo-upload-log');
const upload = Plossy.upload(zone);

const summary = () => {
  const total = upload.files.reduce((sum, file) => sum + file.size, 0);
  log.textContent = upload.files.length
    ? `Files: ${upload.files.length}, ${(total / 1024).toFixed(0)} KB in total.`
    : 'No files.';
};

zone.addEventListener('pl:select', summary);
zone.addEventListener('pl:remove', summary);
zone.addEventListener('pl:error', (event) => {
  log.textContent = `Rejected: ${event.detail.message}`;
});
document.querySelector('#demo-upload-clear').addEventListener('click', () => upload.clear());
```

## API

### Options

Pass options in the attribute: `data-pl-upload="multiple: true; max-size: 5"`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `multiple` | boolean | from input | Allows picking multiple files. Defaults to the input's `multiple` attribute. |
| `accept` | string | from input | Allowed types: `image/*`, `application/pdf`, `.docx`, comma-separated. |
| `max-size` | number | `0` | Maximum size of a single file in MB (`0` = no limit). |
| `max-files` | number | `0` | Maximum number of files (`0` = no limit). |
| `url` | string | `''` | Upload address. When set, files are sent via XHR. The attribute accepts same-origin HTTP(S) addresses only. Use JavaScript to set a different address. |
| `name` | string | `'file'` | Field name in `FormData` (and of the created input when there's no `<input>`). |
| `method` | string | `'POST'` | HTML accepts `POST`, `PUT` and `PATCH`. An unsupported declaration disables requests and reports a warning. Set another method explicitly from JavaScript. |
| `auto` | boolean | `true` | Uploads files right after they're picked. With `false`, call `upload()`. |
| `thumbnails` | boolean | `true` | Thumbnails for images. |
| `list` | string | `''` | Selector of your own file list (by default one is created after the zone). |
| `messages` | boolean | `true` | Shows error messages under the zone. |
| `timeout` | number | `120` | Seconds without progress or a response before the upload fails (`0` = no limit). |

The maximum wait is 2,147,483.647 seconds, matching the browser’s single-timer limit.

### Methods

```js
const upload = Plossy.upload('#strefa');
upload.files;      // array of File objects
upload.clear();
```

| Method | Description |
| --- | --- |
| `files` | Getter: the currently selected files (`File[]`). |
| `add(files)` | Adds files programmatically (with validation). |
| `remove(file)` | Removes a file (a `File` object or an index); aborts an upload in progress. |
| `clear()` | Removes all files. |
| `browse()` | Opens the system file picker. |
| `upload()` | Sends pending files to `url`. |
| `setProgress(file, percent)` | Sets a file's progress (0–100). |
| `complete(file, response)` | Marks a file as uploaded. |
| `fail(file, message)` | Marks a file as failed. |

### Events

| Event | Description |
| --- | --- |
| `pl:select` | Files were added. `detail.files` holds the accepted files. |
| `pl:error` | A file was rejected or the upload failed. `detail.type`: `size`, `type`, `count`, `upload`; `detail.message` is the message (in the page language). |
| `pl:beforesend` | Before the request is sent; `detail.xhr`, `detail.data` (`FormData`). You can cancel it or add headers. |
| `pl:progress` | Upload progress. `detail.percent`, `detail.file`. |
| `pl:complete` | File uploaded. `detail.response` is the server response (parsed as JSON when possible). |
| `pl:completeall` | Every file in the list has been uploaded. |
| `pl:remove` | A file was removed from the list. |

### Classes

| Class | Description |
| --- | --- |
| `.pl-upload` | Drop zone. |
| `.pl-upload-icon` | Icon in the zone. |
| `.pl-upload-text` | Main text. |
| `.pl-upload-hint` | Small hint (formats, limits). |
| `.pl-upload-link` | Link-style label wrapping the file input. |
| `.pl-upload-small` | Compact single-row variant. |
| `.pl-upload-muted` | Filled background with no border. |
| `.pl-upload-dragover` | State: a file is over the zone (set by JS). |
| `.pl-upload-list` | File list. |
| `.pl-upload-list-grid` | List as a thumbnail grid. |
| `.pl-upload-item` | List item; states `-uploading`, `-done`, `-error`. |
| `.pl-disabled` | Disabled zone. |
