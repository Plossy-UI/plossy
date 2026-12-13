import { expect, test } from '@playwright/test';
import { bare } from './helpers.mjs';

for (const profile of ['IIFE', 'ESM']) {
  test.describe(`Datepicker portal ${profile}`, () => {
    async function move(page, destination) {
      const script = `<script type="module">
        import { datepicker } from '/dist/esm/datepicker.js';
        window.Plossy = { datepicker };
      </script>`;
      const errors = await bare(page, `<dialog id="a" style="--sample: A"><input id="date"></dialog>
        <dialog id="b" style="--sample: B"><button autofocus>OK</button></dialog>`,
      profile === 'ESM' ? { script } : {});
      const id = await page.evaluate(() => {
        const input = document.querySelector('#date');
        const picker = Plossy.datepicker(input, { value: '2027-01-12' });
        window.trace = [];
        for (const type of ['input', 'change']) input.addEventListener(type, () => window.trace.push('native:' + type));
        for (const type of ['beforeopen', 'open', 'change', 'close']) {
          input.addEventListener('pl:' + type, () => window.trace.push(type));
        }
        document.querySelector('#a').showModal();
        picker.open();
        window.calendar = document.getElementById(input.getAttribute('aria-controls'));
        return window.calendar.id;
      });
      const field = page.locator('#date');
      const panel = page.locator(`#${id}`);
      await expect(page.locator('#a [role="dialog"]:popover-open')).toBeVisible();
      await field.focus();
      await page.keyboard.press('ArrowDown');
      await expect(panel.locator('[data-date="2027-01-12"]')).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect(panel.locator('[data-date="2027-01-13"]')).toBeFocused();
      await field.focus();
      await page.evaluate(async (destination) => {
        const input = document.querySelector('#date');
        const dialog = document.querySelector('#b');
        if (destination !== 'closed') dialog.showModal();
        input.remove();
        await Promise.resolve();
        dialog.append(input);
        if (destination === 'field') input.focus();
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      }, destination);
      return { errors, id, field, panel };
    }

    for (const key of ['Enter', 'Escape']) {
      test(`moving into the active dialog preserves keyboard navigation and ${key}`, async ({ page }) => {
        const { errors, id, field, panel } = await move(page, key === 'Enter' ? 'field' : 'button');
        await expect(key === 'Enter' ? field : page.locator('#b button[autofocus]')).toBeFocused();
        await expect(field).toHaveAttribute('aria-controls', id);
        await expect(field).toHaveAttribute('aria-expanded', 'true');
        await expect(field).toHaveAttribute('aria-haspopup', 'dialog');
        await expect(panel).toBeVisible();
        await field.focus();
        await page.keyboard.press('ArrowDown');
        expect(await page.evaluate(() => {
          const input = document.querySelector('#date');
          const panel = window.calendar;
          return {
            host: panel.closest('dialog')?.id, open: panel.matches(':popover-open'),
            linked: document.getElementById(input.getAttribute('aria-controls')) === panel,
            theme: getComputedStyle(panel).getPropertyValue('--sample').trim(),
            day: panel.contains(document.activeElement) && document.activeElement.dataset.date,
            events: window.trace,
          };
        })).toEqual({ host: 'b', open: true, linked: true, theme: 'B', day: '2027-01-13', events: ['beforeopen', 'open'] });
        await page.keyboard.press('ArrowRight');
        await expect(panel.locator('[data-date="2027-01-14"]')).toBeFocused();
        await page.keyboard.press(key);
        await expect(field).toBeFocused();
        await expect(field).toHaveAttribute('aria-expanded', 'false');
        await expect(field).toHaveAttribute('aria-controls', id);
        await expect(panel).toBeHidden();
        await expect(page.locator('dialog:modal')).toHaveCount(2);
        await expect(field).toHaveValue(key === 'Enter' ? '14.01.2027' : '12.01.2027');
        await expect(field).toHaveAttribute('data-value', key === 'Enter' ? '2027-01-14' : '2027-01-12');
        const events = key === 'Enter'
          ? ['beforeopen', 'open', 'native:input', 'native:change', 'change', 'close']
          : ['beforeopen', 'open', 'close'];
        await page.keyboard.press('Escape');
        await expect(page.locator('#b')).not.toHaveAttribute('open');
        await expect(page.locator('#a:modal')).toHaveCount(1);
        expect(await page.evaluate(() => window.trace)).toEqual(events);
        expect(errors).toEqual([]);
      });
    }

    test('moving into a closed dialog ends the opening once', async ({ page }) => {
      const { errors, field, panel } = await move(page, 'closed');
      await expect(field).toHaveAttribute('aria-expanded', 'false');
      await expect(panel).toBeHidden();
      await expect(page.locator('[role="dialog"]:popover-open')).toHaveCount(0);
      expect(await page.evaluate(() => window.trace)).toEqual(['beforeopen', 'open', 'close']);
      expect(errors).toEqual([]);
    });
  });
}
