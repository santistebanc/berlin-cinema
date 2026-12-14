/**
 * Opens the app on the fixed programme, with the clock stopped and every other site blocked.
 *
 * Takes: nothing. Gives: the Playwright `test`, whose `page` is ready to use.
 */
import { test as base } from '@playwright/test';
import { NOW, PROGRAMME } from './programme';

export const test = base.extend<{ listingsDelay: Promise<void> }>({
  /** A test can hold the listings back to look at the page while it loads. */
  listingsDelay: [Promise.resolve(), { option: true }],
  page: async ({ page, baseURL, listingsDelay }, use) => {
    await page.clock.setFixedTime(NOW);
    // Playwright's WebKit crashes when a test reads the page during the poster animation.
    await page.addInitScript(() => { Reflect.deleteProperty(Document.prototype, 'startViewTransition'); });
    await page.route(url => url.origin !== baseURL, route => route.abort());
    await page.route('**/movies.json*', async route => {
      await listingsDelay;
      await route.fulfill({ json: PROGRAMME });
    });
    await use(page);
  },
});

export { expect } from '@playwright/test';
