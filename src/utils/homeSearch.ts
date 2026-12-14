/**
 * Remembers the search and filters of the home page while a person looks at a film.
 *
 * Takes: the address parameters of the home page. Gives: the home address with the same search and filters.
 */
import { FILTER_KEYS } from './showtimeFilters';

const KEY = 'ov:home';

function stored(): URLSearchParams {
  try {
    return new URLSearchParams(sessionStorage.getItem(KEY) ?? '');
  } catch {
    return new URLSearchParams();
  }
}

/** Keeps only the parameters that belong to the home page. */
export function rememberHome(params: URLSearchParams): void {
  const home = new URLSearchParams([...params].filter(([key, value]) =>
    (key === 'search' && value.trim()) || (FILTER_KEYS as readonly string[]).includes(key)));
  try {
    sessionStorage.setItem(KEY, home.toString());
  } catch {
    /* private mode */
  }
}

export const forgetHome = () => rememberHome(new URLSearchParams());

export const rememberedHome = stored;

export const getHomeSearch = (): string => stored().get('search') ?? '';

export function withSearch(params: URLSearchParams, query: string): URLSearchParams {
  const next = new URLSearchParams(params);
  if (query.trim()) next.set('search', query); else next.delete('search');
  return next;
}

export function homePath(params = stored()): string {
  const query = params.toString();
  return query ? `/?${query}` : '/';
}
