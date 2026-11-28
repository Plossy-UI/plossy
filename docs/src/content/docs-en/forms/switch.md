---
title: Switch
description: A toggle switch with a springy thumb that stretches when pressed. Pure CSS on a native checkbox.
---

## Basic usage

Add `.pl-switch` to an `<input type="checkbox">`. The `role="switch"` attribute makes screen readers announce the state as "on / off".

```html example column
<label class="pl-form-check">
  <input class="pl-switch" type="checkbox" role="switch" checked>
  Focus mode
</label>
<label class="pl-form-check">
  <input class="pl-switch" type="checkbox" role="switch">
  Notification sounds
</label>
<label class="pl-form-check">
  <input class="pl-switch" type="checkbox" role="switch" disabled>
  Background sync (not available offline)
</label>
<label class="pl-form-check">
  <input class="pl-switch" type="checkbox" role="switch" checked disabled>
  Data encryption (enforced by your admin)
</label>
```

## Sizes

`.pl-form-small` and `.pl-form-large` on the control.

```html example row
<label class="pl-form-check"><input class="pl-switch pl-form-small" type="checkbox" role="switch" checked> Small</label>
<label class="pl-form-check"><input class="pl-switch" type="checkbox" role="switch" checked> Default</label>
<label class="pl-form-check"><input class="pl-switch pl-form-large" type="checkbox" role="switch" checked> Large</label>
```

## Tones

The `.pl-form-{tone}` classes change the color of the switch when it's on.

```html example row
<input class="pl-switch pl-form-primary" type="checkbox" role="switch" checked aria-label="Primary">
<input class="pl-switch pl-form-secondary" type="checkbox" role="switch" checked aria-label="Secondary">
<input class="pl-switch pl-form-success" type="checkbox" role="switch" checked aria-label="Success">
<input class="pl-switch pl-form-warning" type="checkbox" role="switch" checked aria-label="Warning">
<input class="pl-switch pl-form-danger" type="checkbox" role="switch" checked aria-label="Danger">
<input class="pl-switch pl-form-info" type="checkbox" role="switch" checked aria-label="Info">
```

## Settings list

`.pl-form-check-reverse` puts the text on the left and the switch on the right, the classic settings screen layout. Add a description with `.pl-form-check-body` and `.pl-form-check-text`.

```html example narrow
<div class="pl-card pl-card-body">
  <div class="pl-form-checks" style="gap: 1.1rem">
    <label class="pl-form-check pl-form-check-reverse">
      <input class="pl-switch" type="checkbox" role="switch" checked>
      <span class="pl-form-check-body">
        Email notifications
        <span class="pl-form-check-text">Mentions, comments and project invites.</span>
      </span>
    </label>
    <label class="pl-form-check pl-form-check-reverse">
      <input class="pl-switch" type="checkbox" role="switch">
      <span class="pl-form-check-body">
        Push notifications
        <span class="pl-form-check-text">On your phone and in the browser.</span>
      </span>
    </label>
    <label class="pl-form-check pl-form-check-reverse">
      <input class="pl-switch pl-form-success" type="checkbox" role="switch" checked>
      <span class="pl-form-check-body">
        Two-step verification
        <span class="pl-form-check-text">An extra code every time you sign in.</span>
      </span>
    </label>
  </div>
</div>
```

## In a choice card

The switch also works in a `.pl-form-card`: the whole card is clickable and lights up when switched on.

```html example narrow
<label class="pl-form-card pl-form-card-flip">
  <input class="pl-switch" type="checkbox" role="switch" checked>
  <span class="pl-form-card-body">
    <span class="pl-form-card-title"><span data-pl-icon="zap"></span> Automatic backups</span>
    <span class="pl-form-card-text">Every day at 3:00 AM, kept for 30 days.</span>
  </span>
</label>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-switch` | Switch (`<input type="checkbox" role="switch">`). |
| `.pl-form-small` `.pl-form-large` | Sizes. |
| `.pl-form-primary` … `.pl-form-info` | Tone of the on state. |
| `.pl-form-check` | Label with text; `.pl-form-check-reverse` puts the switch on the right. |

### CSS variables

| Variable | Description |
| --- | --- |
| `--pl-switch-h` | Switch height (default `1.375rem`). |
| `--pl-switch-w` | Width (default 1.75 × height). |
| `--pl-form-accent` | Color of the on state. |
