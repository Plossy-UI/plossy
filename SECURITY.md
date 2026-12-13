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

These rules implement Plossy's architectural invariant 15, Trust Boundary Integrity. The mandatory release matrix verifies the boundary across Chromium, Firefox and WebKit in the full bundle and ESM. [Architectural invariant](ARCHITECTURE.md#trust-boundary-integrity) · [Distribution parity tests](tests/trust-boundary.spec.mjs) · [Security regressions](tests/security.spec.mjs) · [Stage VII.B regressions](tests/audit-vii-b.spec.mjs)

Plossy treats component content from `data-pl-*`, `data-bs-*`, Bootstrap data attributes and native `title` attributes as potentially untrusted. Shops and CMSs may populate these attributes with user content.

The application controls configuration, including selectors that let components change or move parts of the page. Put user-entered values in documented content fields or attributes.

- native Tooltip and Popover render attribute content as text, including when JavaScript enables HTML for explicitly supplied titles or content,
- Tooltip, Popover and Notification treat their main attribute as literal text. Set component configuration in the separate `data-pl-tooltip-options`, `data-pl-popover-options` or `data-pl-notification-options` attribute. The application must control the configuration attribute regardless of its format and must HTML-escape text when placing it in markup,
- a declarative Popover can move only a valid element marked `data-pl-popover-content` by the application. Range and CharCount reject document structure, the host and its ancestors, and outputs that contain protected controls or structure,
- Notification renders declarative messages as text even when the JavaScript factory defaults enable HTML,
- in the Bootstrap adapter, `data-bs-html` is ignored; with `html: true` set from JavaScript, content that is still read from an attribute is sanitized (formatting tags only, no scripts, `on*` attributes or `javascript:` addresses),
- this includes fallback titles from `data-bs-original-title` and `data-original-title` when a JavaScript title callback returns `null` or `undefined`,
- attribute options (both `key: value` and JSON) accept only the component's known options,
- upload `url` and combobox `source` resolve and check declarative request addresses at use time. The initial address must use HTTP(S) and match the document's non-opaque origin. Server-side authorization and CSRF protection still apply to upload endpoints and servers control their redirects,
- declarative Upload methods are limited to `POST`, `PUT` and `PATCH`. An unsupported method disables requests for that configuration. Other methods require an explicit JavaScript option,
- Lightbox validates media URLs. Galleries use the built-in sandbox unless the caller explicitly configures a sandbox for that gallery or panel from JavaScript. Global defaults cannot change the sandbox for links read from the DOM,
- a declarative Lightbox iframe requires a same-origin URL or a recognized YouTube or Vimeo player link. Outbound HTTP(S) links outside this policy keep their normal navigation. Use `Plossy.lightboxPanel()` from trusted JavaScript for other external embeds,
- the Lightbox sandbox stays active in browsers without optional `allow-presentation` support. The built-in profile grants that capability only where it is supported,
- runtime markup templates avoid inline `style` attributes. Components can set individual style properties through the DOM. The Studio exporter places scoped token overrides in a generated stylesheet.


### Content Security Policy

The CSP matrix checks two surfaces independently. Runtime fixtures use the full bundle or ESM together with the standalone Bootstrap adapter. Studio fixtures load both the exported page and the preview with the same restrictive policy. The tested pages use local resources.

```text
default-src 'none'; script-src 'self'; script-src-attr 'none'; style-src 'self'; style-src-attr 'none'; img-src 'self' data:; connect-src 'self'; form-action 'self'; base-uri 'none'
```

The generated Studio page includes no inline styles or scripts. Runtime styling through CSSOM is exercised under this policy. Resources used by integrations, such as a Lightbox iframe, remote images or a Combobox source, still require directives appropriate to the application. This matrix covers CSP source restrictions. Trusted Types enforcement is a separate constraint because runtime templates use HTML DOM sinks. [Runtime CSP](tests/interoperability-contracts.spec.mjs) · [Studio CSP](tests/studio-contracts.spec.mjs)

Content you pass from JavaScript with `html: true` is inserted as HTML unchanged — use it only for trusted content. Reports about the Bootstrap adapter (`plossy.bootstrap.js`) are handled the same way as reports about the core.
