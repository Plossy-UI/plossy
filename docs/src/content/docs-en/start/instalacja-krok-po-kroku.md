---
title: Step-by-step installation
description: Your first website library, step by step on Windows, macOS or Linux. Start with an empty folder and a working HTML example.
---

This page walks you through everything. You don't need to know Node.js, npm or Git — whatever you need is explained along the way. **None of the three ways needs Git.**

## Which way to choose

| Way | What to install | Who it's for |
| --- | --- | --- |
| [1. Link to the files (CDN)](#way-1-link-to-the-files-cdn) | nothing | You want to start in 5 minutes, or you're still learning. |
| [2. Files on your own disk](#way-2-files-on-your-own-disk) | nothing | The page has to work offline, or you upload it to a server by FTP. |
| [3. npm](#way-3-npm) | Node.js | Your project uses npm, for example with Vite, webpack, Astro, React or Vue. |

Not sure? Start with way 1. You can move to the others later without changing your HTML.

You'll want a code editor. If you don't have one, install the free [Visual Studio Code](https://code.visualstudio.com/) — it runs on all three systems.

## Way 1: link to the files (CDN)

A CDN is a server your browser downloads the ready-made Plossy files from. You install nothing — two lines in your page are enough.

1. Create a folder on your disk, e.g. `my-page`.
2. Open it in your editor (in Visual Studio Code: **File → Open Folder**).
3. Create a file named `index.html` in it and paste this code:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>My first page with Plossy</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/plossy@0.11/dist/plossy.min.css" />
    <script src="https://cdn.jsdelivr.net/npm/plossy@0.11/dist/plossy.min.js" defer></script>
  </head>
  <body>
    <div class="pl-container">
      <h1>It works!</h1>
      <button class="pl-button pl-button-primary" type="button" data-pl-modal-open="#dialog">Open dialog</button>
    </div>

    <dialog class="pl-modal" id="dialog" data-pl-modal>
      <div class="pl-modal-dialog">
        <div class="pl-modal-header">
          <h2 class="pl-modal-title">Plossy works</h2>
          <button class="pl-close" type="button" aria-label="Close" data-pl-modal-close></button>
        </div>
        <div class="pl-modal-body">
          <p>Styles and scripts loaded correctly.</p>
        </div>
        <div class="pl-modal-footer">
          <button class="pl-button pl-button-primary" type="button" data-pl-modal-close>Close</button>
        </div>
      </div>
    </dialog>
  </body>
</html>
```

4. Save the file and open it in your browser — double-click it in your file manager.

Do you see a violet button, and does a dialog open when you click it? Plossy is installed. The button proves the CSS works, and the dialog proves the JavaScript works.

The `<link>` line loads the look, and the `<script>` line loads the behavior of components. The number after `@` in the address is the Plossy version.

## Way 2: files on your own disk

This is the same code as above, except the Plossy files sit next to your page instead of on someone else's server.

1. Open both addresses in your browser and save each file (<kbd>Ctrl</kbd>+<kbd>S</kbd>, on macOS <kbd>Cmd</kbd>+<kbd>S</kbd>) into the `my-page` folder:
   - `https://cdn.jsdelivr.net/npm/plossy@0.11/dist/plossy.min.css`
   - `https://cdn.jsdelivr.net/npm/plossy@0.11/dist/plossy.min.js`
2. The folder should now look like this:

```text
my-page/
├── index.html
├── plossy.min.css
└── plossy.min.js
```

3. In `index.html`, replace the two lines with CDN addresses with:

```html
<link rel="stylesheet" href="plossy.min.css" />
<script src="plossy.min.js" defer></script>
```

The page now works offline. To publish it, upload the whole folder, including both Plossy files.

## Way 3: npm

### What Node.js, npm and the terminal are

- **Node.js** is a program that runs JavaScript outside the browser. Tools for building websites rely on it.
- **npm** is a program that downloads ready-made libraries such as Plossy. It's installed together with Node.js — there's nothing extra to download.
- **The terminal** is a window where you type commands as text and confirm each with <kbd>Enter</kbd>. On Windows this program is called **cmd** (Command Prompt); on macOS and Linux it's **Terminal**. Wherever we say "terminal" below, on Windows that means cmd.

### Step 1: install Node.js

**Windows**

1. Go to [nodejs.org](https://nodejs.org/) and download the version marked **LTS**.
2. Run the installer and keep clicking **Next**, leaving the default settings.
3. Open cmd: click **Start**, type `cmd` and press <kbd>Enter</kbd>. A black **Command Prompt** window opens — that's your terminal.

**macOS**

1. Go to [nodejs.org](https://nodejs.org/) and download the version marked **LTS**.
2. Open the downloaded `.pkg` file and go through the installer.
3. Open a terminal: press <kbd>Cmd</kbd>+<kbd>Space</kbd>, type `Terminal` and press <kbd>Enter</kbd>.

**Linux**

On Linux, use **nvm** to keep several versions of Node.js installed and choose the version each project needs.

1. Open a terminal (on Ubuntu: <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>T</kbd>). If you already have nvm, go to step 3.
2. Run the command from the [official nvm installation instructions](https://github.com/nvm-sh/nvm#install--update-script), then close and reopen the terminal.
3. Check that nvm is available and install the latest long-term support (LTS) release of Node.js:

   ```bash
   nvm --version
   nvm install --lts
   ```

The LTS release is now active in this terminal. If another project needs Node.js 22, for example, run `nvm install 22`. Use `nvm ls` to see installed versions and `nvm use 22` to select an already installed version in the current terminal. Run `nvm use --lts` to return to the latest installed LTS release.

**Check that it works** — on any system, type in the terminal:

```bash
node -v
npm -v
```

Each command should print a version number, e.g. `v22.12.0`. If you get an error instead, close the terminal, open it again and retry.

### Step 2: create a project

With npm, Plossy needs a tool that puts your files together into a finished page. Here we use [Vite](https://vite.dev/) — it's fast and needs no configuration.

In the terminal, go to the folder where you keep your projects (the `cd` command changes the folder) and create a project:

```bash
cd Documents
npm create vite@latest my-page -- --template vanilla
```

The wizard may ask a few questions — the default answers (the <kbd>Enter</kbd> key) are fine. If it starts the page on its own at the end, stop it with <kbd>Ctrl</kbd>+<kbd>C</kbd>.

### Step 3: install Plossy

```bash
cd my-page
npm install
npm install plossy
```

The first command enters the project folder, the second downloads Vite, and the third downloads Plossy. Downloaded libraries go into the `node_modules` folder. Don't change anything in it.

### Step 4: connect Plossy to your page

Open the `my-page` folder in your editor. In `src/main.js`, delete everything and paste:

```js
import 'plossy/dist/plossy.min.css';
import Plossy from 'plossy';
```

In `index.html`, delete the line `<div id="app"></div>` and paste the button and the dialog from the [example above](#way-1-link-to-the-files-cdn) in its place — everything between `<body>` and `</body>` there. Leave the `<script type="module" …>` line where it is. Don't add the `<link>` and `<script>` lines with CDN addresses: here Plossy is loaded by `main.js`.

### Step 5: run the page

```bash
npm run dev
```

The terminal prints an address, usually `http://localhost:5173`. Open it in your browser. The page refreshes on its own every time you save a file. Stop the server with <kbd>Ctrl</kbd>+<kbd>C</kbd>.

To get a finished page for uploading to a server, run `npm run build` — the result goes into the `dist` folder.

## Optional: upload less JavaScript to your own server

If you upload files by hand, the simplest setup uses the two files from [way 2](#way-2-files-on-your-own-disk). If you only need a few interactive components, you can load individual modules directly in HTML.

### Select JavaScript modules directly in HTML

The ready-made distribution includes an `esm/` folder. Upload that entire folder, including its `chunks/` subfolder. The chunks are shared files that the selected modules import automatically. For example, with the CSS at `/plossy/plossy.min.css` and the module folder at `/plossy/build-1/esm/`, put this in your HTML:

```html
<link rel="stylesheet" href="/plossy/plossy.min.css" />
<script type="module">
  import '/plossy/build-1/esm/modal.js';
  import '/plossy/build-1/esm/quantity.js';
  import '/plossy/build-1/esm/slider.js';
</script>
```

Use these imports in place of the line that loads the full `plossy.min.js`. For Polish component messages, add `import '/plossy/build-1/esm/locale/pl.js';` inside the same script. Open the page through a web server when using modules, as browsers can block module imports from a file opened by double-clicking it.

**When updating by hand**, upload the new module tree to a new folder such as `/plossy/build-2/esm/` before changing the imports. Changed chunks can have new filenames. Copying over the same folder can leave old files behind, and cached pages may still need them. Remove the old folder once pages and caches have switched to the new one.

## CSS for selected components

The [Theme Builder](/builder/) can export CDN links for a selection of components. Choose **Selected CSS components**, the components in your page, and any extra presets used in nested scopes or by a style switcher. The export includes the current style, both color themes, and the required CSS in cascade order. Add your overrides after these style sheets.

The size comparison counts the exported Plossy CSS files once, including dependencies. It shows minified, gzip and Brotli bytes and indicates when the full bundle is smaller. **Measure the selection as one stylesheet** provides a command to measure a single esbuild output separately.

With npm, run the resolver once per generated stylesheet. For example, save this as `build-css.mjs`, run it with Node and import the generated CSS into your bundler entry.

```js
import { writeFileSync } from 'node:fs';
import { resolveCss } from 'plossy/css/resolve';

const files = resolveCss({
  components: ['button', 'modal'],
  presets: ['glass', 'toy'],
  utilities: ['margin'],
});
writeFileSync('plossy.generated.css', files.map(({ specifier }) => `@import "${specifier}";`).join('\n'));
```

- `components` takes the IDs listed in `plossy/css/manifest.json`. Include components you add to the markup. Modal includes the Button, Close and native field styles it needs. Add `form` when you also use validation, choice controls or form layouts.
- `presets` takes any styles you plan to use. The base includes Soft, all accents and both themes. The other nine presets use the same files as the full distribution with separate presets.
- `utilities` defaults to `'minimal'`, which includes shared state and accessibility rules, inverse colors, `hidden` handling and any utilities required by a component. Use `'all'` to include the legacy utility set, or pass an array of groups from the manifest.
- The resolver returns `specifier` for bundler imports and `path` for CDN or self-hosted links. Use the same exact package version for the resolver and CDN files. Preserve the order of the returned list. The individual CSS fragments are the resolver’s building blocks.

| npm entry | Purpose |
| --- | --- |
| `plossy/css/resolve` | Typed JavaScript resolver for a complete stylesheet selection. |
| `plossy/css/manifest.json` | Available components, utility groups, presets, dependencies and cascade order. |
| `plossy/css/base.css` | Design tokens, Soft preset, light and dark palettes and HTML defaults. |
| `plossy/css/shared.css` | Minimal profile with shared states, accessibility helpers, inverse colors and the final hidden rule. |
| `plossy/css/utilities.css` | Full utilities profile, including the shared rules. |
| `plossy/css/components/*.css` | Component fragments. For example, the resolver selects `modal.css` together with its requirements. |
| `plossy/css/utilities/*.css` | Individual utility fragments, such as `margin.css`. |
| `plossy/css/presets/*.css` | The nine extra style presets, such as `glass.css`. |

Load the JavaScript components your page uses through the existing JS entry points. For a layered cascade or Bootstrap compatibility, use the existing full distribution and optional adapter.

## Updating

- **CDN and files on disk:** change the version number in the address (e.g. `plossy@0.11` to a newer one), or download the files again.
- **npm:** in the project folder, run `npm install plossy@latest`.

The [changelog](https://github.com/plossy-ui/plossy/blob/main/CHANGELOG.md) lists what changed between versions.

## Something doesn't work

| Symptom | What to check |
| --- | --- |
| The page looks like plain HTML, with no styles. | That the `<link>` line is inside `<head>` and the address or file name has no typo. |
| The button looks right, but the dialog doesn't open. | That the page has the `<script>` line and the dialog's `id` matches the `data-pl-modal-open` value (here: `dialog` and `#dialog`). |
| You can't tell what's wrong. | In the browser, with your page open, press the <kbd>F12</kbd> key (on macOS <kbd>Cmd</kbd>+<kbd>Option</kbd>+<kbd>I</kbd>), or right-click the page and choose **Inspect**. A tools panel opens — go to its **Console** tab. File loading errors are listed there in red. |
| `node` or `npm`: "is not recognized" or "command not found". | Close the terminal and open it again. If that doesn't help, install Node.js once more. |
| Windows, PowerShell: "running scripts is disabled on this system". | Use **Command Prompt** (`cmd`) instead of PowerShell. |
| `npm install` fails with `EACCES` (macOS, Linux). | Don't use `sudo`. Check that you're in your project folder, not a system folder. |

## What's next

- [Introduction](/docs/start/introduction/) — smaller CSS files, single components and SCSS sources.
- [Theming](/docs/start/theming/) — dark mode and your own accent color.
- [Styles](/docs/start/style/) — ten ready-made looks, switched with one attribute.
- [JavaScript](/docs/start/javascript/) — how to control components from your own code.
