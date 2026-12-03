---
title: Table
description: Data tables with a technical header — with lines, stripes, row highlighting, sorting, a sticky header and a responsive layout.
---

## Basic usage

Add the `.pl-table` class to a `<table>` element. The header gets a small-label look, and the cells get comfortable spacing.

```html example
<table class="pl-table">
  <thead>
    <tr><th>Product</th><th>Category</th><th>Stock</th><th>Price</th></tr>
  </thead>
  <tbody>
    <tr><td>Arko lamp</td><td>Lighting</td><td>24 pcs</td><td>$89</td></tr>
    <tr><td>Nord chair</td><td>Furniture</td><td>8 pcs</td><td>$135</td></tr>
    <tr><td>Fala table</td><td>Furniture</td><td>3 pcs</td><td>$229</td></tr>
  </tbody>
</table>
```

## Lines

`.pl-table-divider` separates rows with a hairline.

```html example
<table class="pl-table pl-table-divider">
  <thead>
    <tr><th>Invoice</th><th>Client</th><th>Due</th><th>Amount</th></tr>
  </thead>
  <tbody>
    <tr><td>INV/2026/10/041</td><td>Mist Studio</td><td>11/14/2026</td><td>$1,260.00</td></tr>
    <tr><td>INV/2026/10/040</td><td>Sourdough Bakery</td><td>11/12/2026</td><td>$315.00</td></tr>
    <tr><td>INV/2026/10/039</td><td>Poppy Florist</td><td>11/08/2026</td><td>$189.00</td></tr>
  </tbody>
</table>
```

## Stripes

`.pl-table-striped` gives every other row a subtle, rounded background.

```html example
<table class="pl-table pl-table-striped">
  <thead>
    <tr><th>Station</th><th>Arrival</th><th>Departure</th><th>Platform</th></tr>
  </thead>
  <tbody>
    <tr><td>Warszawa Centralna</td><td>—</td><td>06:12</td><td>3</td></tr>
    <tr><td>Łódź Fabryczna</td><td>07:28</td><td>07:31</td><td>1</td></tr>
    <tr><td>Wrocław Główny</td><td>09:45</td><td>09:48</td><td>4</td></tr>
    <tr><td>Jelenia Góra</td><td>11:55</td><td>—</td><td>2</td></tr>
  </tbody>
</table>
```

## Row highlighting

`.pl-table-hover` highlights the row under the cursor. The `.pl-active` class on a `<tr>` marks a selected row.

```html example
<table class="pl-table pl-table-divider pl-table-hover">
  <thead>
    <tr><th>Task</th><th>Assignee</th><th>Due</th></tr>
  </thead>
  <tbody>
    <tr><td>Homepage wireframes</td><td>Grażyna Kowalska</td><td>Mon, Nov 30</td></tr>
    <tr class="pl-active"><td>Accessibility review</td><td>Grażyna Nowak</td><td>Wed, Dec 2</td></tr>
    <tr><td>Payment integration</td><td>Janusz Kowalski</td><td>Fri, Dec 4</td></tr>
  </tbody>
</table>
```

## Borders

`.pl-table-bordered` draws a border around the table and every cell.

```html example
<table class="pl-table pl-table-bordered pl-table-small">
  <thead>
    <tr><th>Size</th><th>Chest</th><th>Waist</th><th>Hips</th></tr>
  </thead>
  <tbody>
    <tr><th>S</th><td>88–92 cm</td><td>72–76 cm</td><td>90–94 cm</td></tr>
    <tr><th>M</th><td>93–97 cm</td><td>77–81 cm</td><td>95–99 cm</td></tr>
    <tr><th>L</th><td>98–102 cm</td><td>82–86 cm</td><td>100–104 cm</td></tr>
  </tbody>
</table>
```

## Sizes

`.pl-table-small` makes the table denser, `.pl-table-large` gives it more room to breathe.

```html example
<table class="pl-table pl-table-divider pl-table-small">
  <thead>
    <tr><th>Key</th><th>Value</th><th>Changed</th></tr>
  </thead>
  <tbody>
    <tr><td><code>theme</code></td><td>dark</td><td>2 days ago</td></tr>
    <tr><td><code>locale</code></td><td>en-US</td><td>a week ago</td></tr>
    <tr><td><code>currency</code></td><td>USD</td><td>a month ago</td></tr>
  </tbody>
</table>
```

```html example
<table class="pl-table pl-table-divider pl-table-large">
  <thead>
    <tr><th>Plan</th><th>Projects</th><th>Price</th></tr>
  </thead>
  <tbody>
    <tr><td>Starter</td><td>3</td><td>$0</td></tr>
    <tr><td>Pro</td><td>unlimited</td><td>$12 / mo</td></tr>
  </tbody>
</table>
```

## Alignment

`.pl-table-justify` removes the outer padding of the first and last columns, so the table lines up with the text. `.pl-table-middle` centers cells vertically (you can also apply it to a single cell), and `.pl-table-numeric` right-aligns a column of numbers.

```html example
<table class="pl-table pl-table-divider pl-table-justify pl-table-middle">
  <thead>
    <tr><th>Person</th><th>Role</th><th class="pl-table-numeric">Closed tickets</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><img src="/img/avatar-1.svg" alt="" width="36" height="36" style="border-radius: 50%; margin-right: 0.6rem"> Grażyna Kowalska</td>
      <td>Product designer</td>
      <td class="pl-table-numeric">128</td>
    </tr>
    <tr>
      <td><img src="/img/avatar-2.svg" alt="" width="36" height="36" style="border-radius: 50%; margin-right: 0.6rem"> Janusz Kowalski</td>
      <td>Frontend engineer</td>
      <td class="pl-table-numeric">1,042</td>
    </tr>
    <tr>
      <td><img src="/img/avatar-3.svg" alt="" width="36" height="36" style="border-radius: 50%; margin-right: 0.6rem"> Grażyna Nowak</td>
      <td>UX researcher</td>
      <td class="pl-table-numeric">76</td>
    </tr>
  </tbody>
</table>
```

## Column width

`.pl-table-shrink` narrows a column to its content, `.pl-table-expand` gives it all the free space. `.pl-table-nowrap` prevents text wrapping.

```html example
<table class="pl-table pl-table-divider pl-table-middle">
  <thead>
    <tr><th class="pl-table-shrink">No.</th><th class="pl-table-expand">Description</th><th class="pl-table-shrink">Status</th><th class="pl-table-shrink"></th></tr>
  </thead>
  <tbody>
    <tr>
      <td>#482</td>
      <td>The order form forgets the selected pickup locker after returning from payment</td>
      <td><span class="pl-label pl-label-dot pl-label-warning">In progress</span></td>
      <td><button class="pl-icon-button" type="button" aria-label="More"><span data-pl-icon="ellipsis"></span></button></td>
    </tr>
    <tr>
      <td>#481</td>
      <td>Add invoice export to CSV</td>
      <td><span class="pl-label pl-label-dot pl-label-success">Done</span></td>
      <td><button class="pl-icon-button" type="button" aria-label="More"><span data-pl-icon="ellipsis"></span></button></td>
    </tr>
  </tbody>
</table>
```

## Link cell

`.pl-table-link` on a cell stretches the link inside it over the cell's whole area.

```html example
<table class="pl-table pl-table-divider pl-table-hover">
  <thead>
    <tr><th>Document</th><th>Author</th><th>Changed</th></tr>
  </thead>
  <tbody>
    <tr><td class="pl-table-link"><a href="#">Brand strategy 2027</a></td><td>Grażyna Kowalska</td><td>today</td></tr>
    <tr><td class="pl-table-link"><a href="#">Winter campaign plan</a></td><td>Janusz Kowalski</td><td>yesterday</td></tr>
    <tr><td class="pl-table-link"><a href="#">Workshop notes</a></td><td>Grażyna Nowak</td><td>3 days ago</td></tr>
  </tbody>
</table>
```

## Sorting

A `.pl-table-sort` button in the header shows sort arrows, and the `aria-sort="ascending | descending"` attribute on the `<th>` highlights the active direction. The component provides the look — the sorting itself takes just a few lines of script.

```html example
<table class="pl-table pl-table-divider pl-table-hover" id="demo-table-sort">
  <thead>
    <tr>
      <th aria-sort="ascending"><button class="pl-table-sort" type="button">City</button></th>
      <th><button class="pl-table-sort" type="button">Orders</button></th>
      <th><button class="pl-table-sort" type="button">Revenue</button></th>
    </tr>
  </thead>
  <tbody>
    <tr><td>Boston</td><td>412</td><td>$21,900</td></tr>
    <tr><td>Chicago</td><td>631</td><td>$31,700</td></tr>
    <tr><td>Denver</td><td>287</td><td>$15,000</td></tr>
    <tr><td>New York</td><td>1,204</td><td>$66,900</td></tr>
  </tbody>
</table>
```

```js example-js
const table = document.getElementById('demo-table-sort');
const value = (row, i) => row.cells[i].textContent.trim();
const number = (text) => parseFloat(text.replace(/[^\d.-]/g, ''));

table.querySelectorAll('.pl-table-sort').forEach((button) => {
  button.addEventListener('click', () => {
    const th = button.closest('th');
    const index = th.cellIndex;
    const dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
    table.querySelectorAll('th').forEach((cell) => cell.removeAttribute('aria-sort'));
    th.setAttribute('aria-sort', dir);

    const rows = [...table.tBodies[0].rows].sort((a, b) => {
      const [x, y] = [value(a, index), value(b, index)];
      const result = Number.isNaN(number(x)) ? x.localeCompare(y, 'en') : number(x) - number(y);
      return dir === 'ascending' ? result : -result;
    });
    table.tBodies[0].append(...rows);
  });
});
```

## Selecting rows

The `.pl-active` class on a row gives it an accent background and a marker on the left.

```html example
<table class="pl-table pl-table-divider pl-table-hover pl-table-middle" id="demo-table-select">
  <thead>
    <tr><th class="pl-table-shrink"><span class="pl-hidden">Select</span></th><th>File</th><th>Size</th><th>Type</th></tr>
  </thead>
  <tbody>
    <tr class="pl-active"><td><input type="checkbox" checked aria-label="Select proposal.pdf"></td><td>proposal.pdf</td><td>1.2 MB</td><td>PDF</td></tr>
    <tr><td><input type="checkbox" aria-label="Select logo.svg"></td><td>logo.svg</td><td>14 KB</td><td>SVG</td></tr>
    <tr><td><input type="checkbox" aria-label="Select photos.zip"></td><td>photos.zip</td><td>48 MB</td><td>Archive</td></tr>
  </tbody>
</table>
```

```js example-js
document.getElementById('demo-table-select').addEventListener('change', (event) => {
  event.target.closest('tr').classList.toggle('pl-active', event.target.checked);
});
```

## Caption and footer

A `<caption>` element describes the table (with `.pl-table-caption-bottom` it goes below it), and `<tfoot>` highlights the summary.

```html example
<table class="pl-table pl-table-divider pl-table-caption-bottom">
  <caption>Order #10482 — prices incl. tax</caption>
  <thead>
    <tr><th>Item</th><th class="pl-table-numeric">Qty</th><th class="pl-table-numeric">Amount</th></tr>
  </thead>
  <tbody>
    <tr><td>Arko lamp</td><td class="pl-table-numeric">1</td><td class="pl-table-numeric">$89.00</td></tr>
    <tr><td>LED bulb E27</td><td class="pl-table-numeric">2</td><td class="pl-table-numeric">$15.00</td></tr>
    <tr><td>Courier delivery</td><td class="pl-table-numeric">1</td><td class="pl-table-numeric">$4.99</td></tr>
  </tbody>
  <tfoot>
    <tr><td colspan="2">Total</td><td class="pl-table-numeric">$108.99</td></tr>
  </tfoot>
</table>
```

## Horizontal scrolling

Wrap a wide table in `.pl-overflow-auto` — on narrow screens it scrolls horizontally instead of stretching the page.

```html example
<div class="pl-overflow-auto" tabindex="0" role="region" aria-label="Table — scroll horizontally">
  <table class="pl-table pl-table-divider pl-table-small pl-table-nowrap">
    <thead>
      <tr><th>Month</th><th>Sessions</th><th>Users</th><th>Bounce rate</th><th>Conversion</th><th>Average order</th><th>Revenue</th><th>Returns</th></tr>
    </thead>
    <tbody>
      <tr><td>August 2026</td><td>48,210</td><td>31,904</td><td>42.1%</td><td>2.4%</td><td>$54.40</td><td>$41,960</td><td>3.1%</td></tr>
      <tr><td>September 2026</td><td>52,733</td><td>34,118</td><td>40.7%</td><td>2.6%</td><td>$56.30</td><td>$49,940</td><td>2.8%</td></tr>
      <tr><td>October 2026</td><td>61,045</td><td>39,870</td><td>38.9%</td><td>2.9%</td><td>$59.20</td><td>$67,670</td><td>2.6%</td></tr>
    </tbody>
  </table>
</div>
```

## Sticky header

`.pl-table-sticky` sticks the header to the top edge of the scrolling container. Set an offset (e.g. below a sticky navbar) with the `--pl-table-sticky-top` variable, and the background with `--pl-table-sticky-bg`.

```html example
<div class="pl-overflow-auto" tabindex="0" role="region" aria-label="Table — scroll" style="overflow: auto; max-height: 15rem; border: 1px solid var(--pl-border); border-radius: var(--pl-radius-md); background: var(--pl-surface)">
  <table class="pl-table pl-table-divider pl-table-small pl-table-sticky">
    <thead>
      <tr><th>Date</th><th>Event</th><th>User</th></tr>
    </thead>
    <tbody>
      <tr><td>11/25, 14:02</td><td>Signed in from a new device</td><td>a.collins</td></tr>
      <tr><td>11/25, 13:47</td><td>Changed a user's role</td><td>admin</td></tr>
      <tr><td>11/25, 12:15</td><td>Exported the sales report</td><td>p.green</td></tr>
      <tr><td>11/25, 11:58</td><td>Added the product "Fala table"</td><td>j.newman</td></tr>
      <tr><td>11/25, 10:31</td><td>Updated shipping rates</td><td>admin</td></tr>
      <tr><td>11/25, 09:04</td><td>Deleted discount code SUMMER15</td><td>t.fox</td></tr>
      <tr><td>11/24, 17:40</td><td>Changed password</td><td>m.wells</td></tr>
      <tr><td>11/24, 16:22</td><td>Created a backup</td><td>system</td></tr>
    </tbody>
  </table>
</div>
```

## Responsive

Below the `m` breakpoint (960px), `.pl-table-responsive` stacks the cells of each row. The `data-label` attribute on a cell shows the column name next to the value. Shrink the window to see the effect.

```html example
<table class="pl-table pl-table-divider pl-table-responsive">
  <thead>
    <tr><th>Order</th><th>Customer</th><th>Status</th><th>Amount</th></tr>
  </thead>
  <tbody>
    <tr>
      <td data-label="Order">#10482</td>
      <td data-label="Customer">Grażyna Kowalska</td>
      <td data-label="Status"><span class="pl-label pl-label-dot pl-label-success">Shipped</span></td>
      <td data-label="Amount">$108.99</td>
    </tr>
    <tr>
      <td data-label="Order">#10481</td>
      <td data-label="Customer">Janusz Kowalski</td>
      <td data-label="Status"><span class="pl-label pl-label-dot pl-label-warning">Packing</span></td>
      <td data-label="Amount">$135.00</td>
    </tr>
    <tr>
      <td data-label="Order">#10479</td>
      <td data-label="Customer">Grażyna Nowak</td>
      <td data-label="Status"><span class="pl-label pl-label-dot pl-label-danger">Canceled</span></td>
      <td data-label="Amount">$229.00</td>
    </tr>
  </tbody>
</table>
```

## Table in a card

```html example
<div class="pl-card">
  <div class="pl-card-header">
    <h3 class="pl-card-title">Best sellers</h3>
    <a class="pl-link-arrow" href="#" style="margin-left: auto; font-size: var(--pl-text-sm)">View all</a>
  </div>
  <div class="pl-overflow-auto" tabindex="0" role="region" aria-label="Table — scroll horizontally">
    <table class="pl-table pl-table-divider pl-table-hover pl-table-middle" style="--pl-table-px: 1.5rem">
      <thead>
        <tr><th>Product</th><th>Sold</th><th>Trend</th><th class="pl-table-numeric">Revenue</th></tr>
      </thead>
      <tbody>
        <tr><td>Lumo sofa</td><td>84</td><td><span class="pl-label pl-label-success"><span data-pl-icon="trending-up"></span> 12%</span></td><td class="pl-table-numeric">$71,316</td></tr>
        <tr><td>Nord chair</td><td>312</td><td><span class="pl-label pl-label-success"><span data-pl-icon="trending-up"></span> 4%</span></td><td class="pl-table-numeric">$42,120</td></tr>
        <tr><td>Arko lamp</td><td>405</td><td><span class="pl-label pl-label-danger"><span data-pl-icon="trending-down"></span> 3%</span></td><td class="pl-table-numeric">$36,045</td></tr>
      </tbody>
    </table>
  </div>
</div>
```

## API

### Classes

| Class | Description |
| --- | --- |
| `.pl-table` | Base table. |
| `.pl-table-divider` | Lines between rows. |
| `.pl-table-striped` | Background on every other row. |
| `.pl-table-hover` | Highlights the row under the cursor. |
| `.pl-table-bordered` | Borders on all cells. |
| `.pl-table-small` `.pl-table-large` | Density. |
| `.pl-table-justify` | No outer padding on the first and last columns. |
| `.pl-table-middle` | Vertical centering (table or cell). |
| `.pl-table-responsive` | Stacked cells below `m`; labels from `data-label`. |
| `.pl-table-sticky` | Sticky header. |
| `.pl-table-caption-bottom` | Caption below the table. |
| `.pl-table-shrink` | Cell / column narrowed to its content. |
| `.pl-table-expand` | Column that takes up the free space. |
| `.pl-table-nowrap` | No text wrapping (cell or whole table). |
| `.pl-table-numeric` | Right alignment. |
| `.pl-table-link` | Cell whose link fills its whole area. |
| `.pl-table-sort` | Sort button in a `<th>`; direction from `aria-sort` on the `<th>`. |
| `tr.pl-active` | Selected row. |

### CSS variables

| Variable | Default | Description |
| --- | --- | --- |
| `--pl-table-px` / `--pl-table-py` | `1rem` / `0.85rem` | Cell padding. |
| `--pl-table-sticky-top` | `0` | Sticky header offset. |
| `--pl-table-sticky-bg` | `var(--pl-surface)` | Sticky header background. |
