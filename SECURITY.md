# Security policy

## Supported versions

Security fixes are released for the latest `0.x` minor version (see the [changelog](CHANGELOG.md) for the current one). After 1.0, the latest minor version of each supported major version will receive fixes — see [Versioning and compatibility](README.md#versioning-and-compatibility).

## Reporting a vulnerability

Please **don't open a public issue** for security problems. Instead, email **contact@plossyui.com** with:

- the affected component and Plossy version,
- a minimal example (HTML or JavaScript) that shows the problem,
- what an attacker could do with it.

You'll get a reply within 3 working days. Once the fix is released, the problem is described in the [changelog](CHANGELOG.md), with credit if you'd like.

## Design rules

Plossy treats the contents of `data-pl-*` attributes — and, in the Bootstrap adapter, of `data-bs-*` / `data-*` and `title` — as potentially untrusted — in shops and CMSs they can come from users. That's why:

- options that insert HTML (`html` in tooltip and popover) work only when set from JavaScript and are ignored in attributes,
- in the Bootstrap adapter, `data-bs-html` is ignored; with `html: true` set from JavaScript, content that is still read from an attribute is sanitized (formatting tags only, no scripts, `on*` attributes or `javascript:` addresses),
- attribute options (both `key: value` and JSON) accept only the component's known options,
- addresses a component sends data to (upload `url`, combobox `source`) are accepted from attributes only on the same origin — other origins must be set from JavaScript,
- lightbox opens only `http(s)`, relative, `blob:` and media `data:` addresses — never `javascript:` — and embeds pages in a sandbox by default,
- generated markup has no inline `style` attributes.

Content you pass from JavaScript with `html: true` is inserted as HTML unchanged — use it only for trusted content. Reports about the Bootstrap adapter (`plossy.bootstrap.js`) are handled the same way as reports about the core.
