---
title: Comment
description: Comments and discussion threads — a header with an avatar, the content, actions and nested replies connected by lines.
---

## Basic usage

A comment is a `.pl-comment` with a `.pl-comment-header` (avatar, `.pl-comment-title` title, `.pl-comment-meta` metadata) and `.pl-comment-body` content.

```html example
<article class="pl-comment">
  <header class="pl-comment-header">
    <img class="pl-comment-avatar" src="/img/avatar-1.svg" alt="" width="40" height="40">
    <div>
      <h4 class="pl-comment-title"><a href="#">Grażyna Kowalska</a></h4>
      <ul class="pl-comment-meta">
        <li><time datetime="2026-11-20T09:14">2 hours ago</time></li>
        <li><a href="#">Reply</a></li>
      </ul>
    </div>
  </header>
  <div class="pl-comment-body">
    <p>Great post! I've been looking for a simple explanation of how a baseline grid works for ages. Are you planning a follow-up on responsive typography?</p>
  </div>
</article>
```

## Actions

Below the content, you can add a `.pl-comment-actions` row with `.pl-comment-action` buttons. Mark an active action (e.g. a like) with the `.pl-active` class. `.pl-comment-badge` is a small label next to the author.

```html example
<article class="pl-comment">
  <header class="pl-comment-header">
    <span class="pl-avatar pl-comment-avatar pl-avatar-primary">JK</span>
    <div>
      <h4 class="pl-comment-title">Janusz Kowalski <span class="pl-comment-badge">Author</span></h4>
      <ul class="pl-comment-meta">
        <li>yesterday, 6:42 PM</li>
        <li>edited</li>
      </ul>
    </div>
  </header>
  <div class="pl-comment-body">
    <p>Thanks for catching that — the typo in the second example is fixed. The code in the repo is updated too.</p>
  </div>
  <div class="pl-comment-actions">
    <button class="pl-comment-action pl-active" type="button"><span data-pl-icon="thumbs-up"></span> 12</button>
    <button class="pl-comment-action" type="button"><span data-pl-icon="message-circle"></span> Reply</button>
    <button class="pl-comment-action" type="button"><span data-pl-icon="share-2"></span> Share</button>
    <button class="pl-comment-action" type="button" aria-label="More"><span data-pl-icon="ellipsis"></span></button>
  </div>
</article>
```

## Highlighted comment

`.pl-comment-primary` highlights a comment with an accent-colored background — e.g. the author's reply or an accepted solution. `.pl-comment-card` turns the comment into a card.

```html example
<article class="pl-comment pl-comment-primary pl-margin">
  <header class="pl-comment-header">
    <img class="pl-comment-avatar" src="/img/avatar-4.svg" alt="" width="40" height="40">
    <div>
      <h4 class="pl-comment-title">Grażyna Nowak <span class="pl-comment-badge">Solution</span></h4>
      <ul class="pl-comment-meta">
        <li>3 days ago</li>
      </ul>
    </div>
  </header>
  <div class="pl-comment-body">
    <p>The problem goes away after clearing the cache and rebuilding the project. <code>npm run clean</code> did the trick for me.</p>
  </div>
</article>

<article class="pl-comment pl-comment-card">
  <header class="pl-comment-header">
    <img class="pl-comment-avatar" src="/img/avatar-6.svg" alt="" width="40" height="40">
    <div>
      <h4 class="pl-comment-title">Janusz Nowak</h4>
      <ul class="pl-comment-meta">
        <li>5 days ago</li>
        <li>Verified purchase</li>
      </ul>
    </div>
  </header>
  <div class="pl-comment-body">
    <p>I've used this backpack every day for six months. The seams hold, the zippers run smoothly, and a 15″ laptop fits with no trouble.</p>
  </div>
</article>
```

## List with replies

`.pl-comment-list` is a `<ul>` list. Put replies in a nested `<ul>` inside the `<li>` — they get indented and connected to the parent comment with rounded lines, at any depth.

```html example
<ul class="pl-comment-list">
  <li>
    <article class="pl-comment">
      <header class="pl-comment-header">
        <img class="pl-comment-avatar" src="/img/avatar-1.svg" alt="" width="40" height="40">
        <div>
          <h4 class="pl-comment-title">Grażyna Kowalska</h4>
          <ul class="pl-comment-meta"><li>4 hours ago</li></ul>
        </div>
      </header>
      <div class="pl-comment-body">
        <p>Has anyone tested the new version on older phones? The animations slow down noticeably for me.</p>
      </div>
      <div class="pl-comment-actions">
        <button class="pl-comment-action" type="button"><span data-pl-icon="thumbs-up"></span> 4</button>
        <button class="pl-comment-action" type="button"><span data-pl-icon="message-circle"></span> Reply</button>
      </div>
    </article>
    <ul>
      <li>
        <article class="pl-comment">
          <header class="pl-comment-header">
            <img class="pl-comment-avatar" src="/img/avatar-5.svg" alt="" width="40" height="40">
            <div>
              <h4 class="pl-comment-title">Janusz Nowak</h4>
              <ul class="pl-comment-meta"><li>3 hours ago</li></ul>
            </div>
          </header>
          <div class="pl-comment-body">
            <p>Yep, same on my four-year-old Android. Turning on reduced motion in the settings helps.</p>
          </div>
        </article>
        <ul>
          <li>
            <article class="pl-comment">
              <header class="pl-comment-header">
                <img class="pl-comment-avatar" src="/img/avatar-1.svg" alt="" width="40" height="40">
                <div>
                  <h4 class="pl-comment-title">Grażyna Kowalska</h4>
                  <ul class="pl-comment-meta"><li>2 hours ago</li></ul>
                </div>
              </header>
              <div class="pl-comment-body">
                <p>That works, thanks! I'll still report it to the team.</p>
              </div>
            </article>
          </li>
        </ul>
      </li>
      <li>
        <article class="pl-comment">
          <header class="pl-comment-header">
            <span class="pl-avatar pl-comment-avatar pl-avatar-secondary">JK</span>
            <div>
              <h4 class="pl-comment-title">Janusz Kowalski <span class="pl-comment-badge">Team</span></h4>
              <ul class="pl-comment-meta"><li>an hour ago</li></ul>
            </div>
          </header>
          <div class="pl-comment-body">
            <p>A fix is on its way — it'll ship in version 4.2.1 later this week.</p>
          </div>
        </article>
      </li>
    </ul>
  </li>
  <li>
    <article class="pl-comment">
      <header class="pl-comment-header">
        <img class="pl-comment-avatar" src="/img/avatar-3.svg" alt="" width="40" height="40">
        <div>
          <h4 class="pl-comment-title">Grażyna Nowak</h4>
          <ul class="pl-comment-meta"><li>yesterday</li></ul>
        </div>
      </header>
      <div class="pl-comment-body">
        <p>The new settings screen is much easier to read. Kudos for tidying up the notifications section.</p>
      </div>
    </article>
  </li>
</ul>
```

## Highlight in a thread

A highlighted comment works inside a list too — the reply lines adjust to its frame.

```html example
<ul class="pl-comment-list">
  <li>
    <article class="pl-comment pl-comment-primary">
      <header class="pl-comment-header">
        <img class="pl-comment-avatar" src="/img/avatar-2.svg" alt="" width="40" height="40">
        <div>
          <h4 class="pl-comment-title">Janusz Kowalski <span class="pl-comment-badge">Pinned</span></h4>
          <ul class="pl-comment-meta"><li>a week ago</li></ul>
        </div>
      </header>
      <div class="pl-comment-body">
        <p>Before you ask a question, check the FAQ — most of the answers are already there.</p>
      </div>
    </article>
    <ul>
      <li>
        <article class="pl-comment">
          <header class="pl-comment-header">
            <img class="pl-comment-avatar" src="/img/avatar-6.svg" alt="" width="40" height="40">
            <div>
              <h4 class="pl-comment-title">Janusz Nowak</h4>
              <ul class="pl-comment-meta"><li>6 days ago</li></ul>
            </div>
          </header>
          <div class="pl-comment-body">
            <p>Glad you pinned this. A link to the FAQ would be handy in the footer too.</p>
          </div>
        </article>
      </li>
    </ul>
  </li>
</ul>
```

## Smaller size and dividers

`.pl-comment-list-small` shrinks the avatars and text (for a single comment: `.pl-comment-small`), and `.pl-comment-list-divider` separates top-level comments with lines.

```html example narrow
<ul class="pl-comment-list pl-comment-list-small pl-comment-list-divider">
  <li>
    <article class="pl-comment">
      <header class="pl-comment-header">
        <img class="pl-comment-avatar" src="/img/avatar-3.svg" alt="" width="32" height="32">
        <div>
          <h4 class="pl-comment-title">Grażyna Nowak</h4>
          <ul class="pl-comment-meta"><li>10:24 AM</li></ul>
        </div>
      </header>
      <div class="pl-comment-body"><p>The mockups are ready for review.</p></div>
    </article>
  </li>
  <li>
    <article class="pl-comment">
      <header class="pl-comment-header">
        <img class="pl-comment-avatar" src="/img/avatar-5.svg" alt="" width="32" height="32">
        <div>
          <h4 class="pl-comment-title">Janusz Nowak</h4>
          <ul class="pl-comment-meta"><li>10:31 AM</li></ul>
        </div>
      </header>
      <div class="pl-comment-body"><p>I'll take a look after the meeting, around noon.</p></div>
    </article>
  </li>
</ul>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-comment` | A single comment. |
| `.pl-comment-header` | Header with the avatar and author. |
| `.pl-comment-avatar` | Avatar (on an `<img>` or together with `.pl-avatar`). |
| `.pl-comment-title` | Author. |
| `.pl-comment-meta` | List of metadata separated by dots. |
| `.pl-comment-body` | Content. |
| `.pl-comment-actions`, `.pl-comment-action` | Action row and a single button. |
| `.pl-comment-badge` | Label next to the author. |
| `.pl-comment-primary` | Highlighted comment. |
| `.pl-comment-card` | Comment as a card. |
| `.pl-comment-small` | Smaller comment. |
| `.pl-comment-list` | List of comments with nested replies. |
| `.pl-comment-list-small` | Smaller list. |
| `.pl-comment-list-divider` | Lines between top-level comments. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-comment-avatar` | `2.5rem` | Avatar size (also sets the reply indent). |
| `--pl-comment-gap` | `0.875rem` | Gap between the avatar and the text. |
| `--pl-comment-space` | `1.5rem` | Spacing between comments. |
| `--pl-comment-line` | `var(--pl-border-strong)` | Color of the lines connecting replies. |
