// The paths that AI testers took through the site (task 1091), and the problems they found on the way.
import { test, expect } from './test';

const film = 'Dune: Part Three';
const filmLink = { name: new RegExp(film) };

test('search a film, choose one cinema and open a showing', async ({ page, isMobile }) => {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'Search films' }).fill('dune');
  await expect(page.getByText('1 of 5 films matching "dune"')).toBeVisible();
  await page.getByRole('link', filmLink).click();

  if (isMobile) {
    await expect(page.getByText('19:30')).not.toBeInViewport();
    await page.getByRole('button', { name: 'Showtimes' }).click();
  } else {
    await page.getByText('19:30').scrollIntoViewIfNeeded();
  }
  await expect(page.getByText('19:30')).toBeInViewport();
  const showings = page.getByRole('region', { name: 'Showtimes' });

  await page.getByRole('button', { name: 'Cinemas' }).click();
  const choices = page.getByRole('group', { name: 'Cinemas' });
  await expect(choices.getByRole('checkbox', { name: 'All cinemas' })).toBeChecked();
  await choices.getByText('Alhambra').click();
  await expect(choices.getByRole('checkbox', { name: 'Alhambra' })).toBeChecked();
  await expect(choices.getByRole('checkbox', { name: 'All cinemas' })).not.toBeChecked();
  await expect(showings.getByRole('button', { name: /OV$|OmU$/, includeHidden: true })).toHaveText(['AlhambraOV']);


  // The list stays open, also when fewer showings make the page shorter.
  await choices.getByText('Zoo-Palast').click();
  await expect(showings.getByRole('button', { name: /OV$|OmU$/, includeHidden: true })).toHaveCount(3);
  await choices.getByText('Zoo-Palast').click();

  if (isMobile) await page.getByRole('button', { name: 'Close Cinemas filter' }).click();
  else await page.getByRole('button', { name: 'Cinemas' }).click();
  await showings.getByRole('button', { name: 'Alhambra OV' }).click();
  const popup = page.getByRole('dialog', { name: 'Alhambra' });
  await expect(popup.getByText(`${film} · Tue, Dec 15, 20:00 · OV`)).toBeVisible();
  await expect(popup.getByRole('link', { name: 'Open cinema site' })).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(showings.getByRole('button', { name: /OV$|OmU$/ })).toHaveCount(6);
});

test('a search with no result suggests searches that work', async ({ page }) => {
  await page.goto('/');
  const search = page.getByRole('textbox', { name: 'Search films' });
  await search.fill('zzzqx');
  await expect(page.getByText('Nothing matched "zzzqx".')).toBeVisible();
  const examples = await page.getByRole('listitem').locator('span:last-child').allTextContents();
  expect(examples).toHaveLength(4);
  for (const example of examples) {
    await search.fill(example.replace(/"/g, ''));
    await expect(page.getByRole('link', filmLink)).toBeVisible();
  }
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(page.getByRole('main').getByRole('link')).toHaveCount(5);
});

test('home page filters narrow the films and stay on when a film opens', async ({ page, isMobile }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Cinemas' }).click();
  await page.getByRole('group', { name: 'Cinemas' }).getByText('Hackesche Höfe Kino').click();
  if (isMobile) await page.getByRole('button', { name: 'Close Cinemas filter' }).click();
  await expect(page.getByText('2 of 5 films')).toBeVisible();

  await page.getByRole('link', filmLink).click();
  const showings = page.getByRole('region', { name: 'Showtimes' });
  await expect(showings.getByRole('button', { name: /OV$|OmU$/ })).toHaveText(['Hackesche Höfe KinoOmU']);

  await page.getByRole('button', { name: 'Back to films' }).click();
  await expect(page.getByText('2 of 5 films')).toBeVisible();
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.getByRole('main').getByRole('link')).toHaveCount(5);
  await expect(page).toHaveURL('/');
});

test('a filter link shared before the change still works', async ({ page }) => {
  await page.goto('/dune-part-three?xc=Alhambra%2CZoo-Palast&xv=OV');
  await expect(page.getByRole('region', { name: 'Showtimes' }).getByRole('button', { name: /OV$|OmU$/ }))
    .toHaveText(['Filmtheater am FriedrichshainOmU', 'Hackesche Höfe KinoOmU']);
});

test('titles are not cut and links are large enough', async ({ page }) => {
  await page.goto('/');
  const titles = page.getByRole('heading', { level: 3 });
  await expect(titles).toHaveCount(5);
  expect(await titles.evaluateAll(all => all.filter(title => title.scrollWidth > title.clientWidth).map(title => title.textContent))).toEqual([]);

  await page.getByRole('link', filmLink).click();
  for (const target of [page.getByRole('button', { name: 'Back to films' }), page.getByRole('link', { name: 'Watch trailer' }), page.getByRole('link', { name: 'IMDb' })]) {
    expect((await target.boundingBox())!.height).toBeGreaterThanOrEqual(24);
  }
});

test.describe('while the listings load', () => {
  let release = () => {};
  test.use({ listingsDelay: async ({}, use) => use(new Promise<void>(resolve => { release = resolve; })) });

  test('the header does not say that there are no films', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the phone header has no film count');
    await page.goto('/');
    await expect(page.getByText('Loading the programme…')).toBeVisible();
    await expect(page.getByText('0 films')).toHaveCount(0);
    release();
    await expect(page.getByText('5 films in the programme')).toBeVisible();
  });
});
