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

Plossy treats component content from `data-pl-*`, `data-bs-*`, Bootstrap data attributes and native `title` attributes as potentially untrusted. Shops and CMSs may populate these attributes with user content.

- native Tooltip and Popover render attribute content as text, including when JavaScript enables HTML for explicitly supplied titles or content,
- in the Bootstrap adapter, `data-bs-html` is ignored; with `html: true` set from JavaScript, content that is still read from an attribute is sanitized (formatting tags only, no scripts, `on*` attributes or `javascript:` addresses),
- attribute options (both `key: value` and JSON) accept only the component's known options,
- upload `url` and combobox `source` accept declarative URLs only over HTTP(S) on the document's non-opaque origin. Server-side authorization and CSRF protection still apply to upload endpoints,
- lightbox validates media URLs and embeds pages in a sandbox by default. Overriding the sandbox requires JavaScript,
- generated markup has no inline `style` attributes.

Content you pass from JavaScript with `html: true` is inserted as HTML unchanged — use it only for trusted content. Reports about the Bootstrap adapter (`plossy.bootstrap.js`) are handled the same way as reports about the core.
