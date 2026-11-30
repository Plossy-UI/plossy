---
title: Video
description: Plays a video when it appears on screen and pauses it when it leaves. Also has a hover preview mode and respects the reduced motion setting.
---

The docs don't ship any video files, so the live examples generate their picture on the fly from a `canvas` element (see the JavaScript tab). In your project, just set the `src` attribute or add `<source>` tags.

## Playing in view

The default `autoplay: inview` mode starts the video when at least a quarter of the frame is visible, and pauses it when it leaves the screen or when you switch to another tab. The `automute` option (on by default) mutes the sound, since browsers don't allow autoplay with sound.

```html example
<video class="demo-video" id="demo-video-inview" data-pl-video="autoplay: inview" muted loop playsinline></video>
<p class="pl-margin-small-top"><small style="color: var(--pl-text-muted)">State: <span id="demo-video-state">waiting</span></small></p>
```

```js example-js
// Stand-in source: an animation drawn on a canvas (use the src attribute in your project).
function demoStream(hue) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  const draw = (time) => {
    const t = time / 1000;
    ctx.fillStyle = `hsl(${hue} 45% 14%)`;
    ctx.fillRect(0, 0, 640, 360);
    for (let i = 0; i < 6; i++) {
      const x = 320 + Math.cos(t * 0.9 + i) * 210;
      const y = 180 + Math.sin(t * 1.3 + i * 1.7) * 110;
      ctx.beginPath();
      ctx.arc(x, y, 34 + i * 6, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${hue + i * 22} 80% 62% / 0.75)`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
  return canvas.captureStream(30);
}
window.demoStream = demoStream;

const video = document.querySelector('#demo-video-inview');
const state = document.querySelector('#demo-video-state');
video.srcObject = demoStream(265);
video.addEventListener('pl:play', () => (state.textContent = 'playing (pl:play)'));
video.addEventListener('pl:pause', () => (state.textContent = 'paused (pl:pause)'));
```

```css example-css
.demo-video {
  display: block;
  width: 100%;
  max-width: 34rem;
  aspect-ratio: 16 / 9;
  border-radius: var(--pl-radius-lg);
  background: var(--pl-ink);
}
```

In a project, it looks like this:

```html
<video src="/media/prezentacja.mp4" data-pl-video muted loop playsinline></video>
```

## Hover preview

The `autoplay: hover` mode plays the video only while the cursor (or keyboard focus) is on it. The `hover-target` option moves the hover zone to another element, such as the whole card, and `rewind: true` rewinds to the start when the cursor leaves.

```html example
<div class="pl-grid pl-child-width-1-2@s">
  <div>
    <a class="pl-card pl-card-hover demo-video-card" href="#">
      <video class="demo-video" data-demo-hue="150" data-pl-video="autoplay: hover; hover-target: !.pl-card" muted loop playsinline></video>
      <div class="pl-card-body">
        <h4 class="pl-card-title">Course trailer</h4>
        <p>Hover over the card to see a preview.</p>
      </div>
    </a>
  </div>
  <div>
    <a class="pl-card pl-card-hover demo-video-card" href="#">
      <video class="demo-video" data-demo-hue="20" data-pl-video="autoplay: hover; hover-target: !.pl-card" muted loop playsinline></video>
      <div class="pl-card-body">
        <h4 class="pl-card-title">Lesson 1: the basics</h4>
        <p>The preview stops when the cursor leaves.</p>
      </div>
    </a>
  </div>
</div>
```

```js example-js
document.querySelectorAll('.demo-video-card video').forEach((video) => {
  video.srcObject = window.demoStream(Number(video.dataset.demoHue));
});
```

```css example-css
.demo-video-card {
  display: block;
  overflow: hidden;
  text-decoration: none;
  color: inherit;
}
.demo-video-card .demo-video {
  max-width: none;
  border-radius: 0;
}
```

## Other modes

`autoplay: true` starts the video right after initialization, and `autoplay: false` doesn't play anything on its own. In that case the component just gives you the `play()` and `pause()` methods.

```html
<video src="/media/tlo.mp4" data-pl-video="autoplay: true" muted loop playsinline></video>
<video src="/media/wywiad.mp4" data-pl-video="autoplay: false; automute: false" controls></video>
```

## YouTube and Vimeo

The component also controls embedded players by sending them commands via `postMessage`. For YouTube, the frame URL must include the `enablejsapi=1` parameter.

```html
<iframe src="https://www.youtube-nocookie.com/embed/VIDEO_ID?enablejsapi=1&playsinline=1&rel=0"
        width="1280" height="720" allow="autoplay; encrypted-media" allowfullscreen
        title="Product presentation" data-pl-video="autoplay: inview"></iframe>

<iframe src="https://player.vimeo.com/video/VIDEO_ID"
        width="1280" height="720" allow="autoplay; fullscreen" allowfullscreen
        title="Meet the team" data-pl-video="autoplay: inview"></iframe>
```

## Reduced motion

If the user has reduced motion turned on in their system, no mode starts playback on its own — not even `hover`, since a cursor passing over a card while scrolling isn't a deliberate choice. A native video without controls gets the `controls` attribute so it can be started by hand.

## Controlling from JavaScript

```js
const video = Plossy.video('#prezentacja');

video.play();
video.pause();
```

## API

### Options

A bare attribute value (`data-pl-video="hover"`) goes to the `autoplay` option.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `autoplay` | boolean \| string | `inview` | `inview`: when in view; `hover`: on hover; `true`: right away; `false`: never. |
| `automute` | boolean | `true` | Mutes the video before playing. |
| `hover-target` | string | — | Hover zone in `hover` mode; `!.selector` means the closest ancestor. |
| `rewind` | boolean | `false` | Goes back to the start when stopped. |
| `threshold` | number | `0.25` | Fraction of the frame (0–1) that must be visible in `inview` mode. |

### Methods

| Method | Description |
| --- | --- |
| `play()` | Starts playback. |
| `pause()` | Pauses playback. |

### Events

| Event | Description |
| --- | --- |
| `pl:play` | The component started playback. For `<video>` / `<audio>` it is sent once the browser really plays; for YouTube and Vimeo embeds — when the play command is sent (the player doesn't confirm it). |
| `pl:pause` | The component paused playback. |
