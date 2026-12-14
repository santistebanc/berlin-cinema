/**
 * The cinema, date and version filters, kept in the page address so that a filtered page can be shared.
 *
 * Takes: the address parameters and the values that can be chosen. Gives: the chosen values, or new address parameters.
 * Nothing chosen in a filter means no limit, so choosing one cinema shows only that cinema.
 */
import type { Movie } from '../types';
import { matchesFilters } from './cinemaUtils';

export type FilterKey = 'cinema' | 'date' | 'version';
export type FilterValues = Record<FilterKey, string[]>;

export const FILTER_KEYS: readonly FilterKey[] = ['cinema', 'date', 'version'];

/** Links shared before task 1091 list the values to hide, separated by commas. They must keep working. */
const HIDDEN_KEYS: Record<FilterKey, string> = { cinema: 'xc', date: 'xd', version: 'xv' };

export function availableFilters(movies: Movie[]): FilterValues {
  const cinema = new Set<string>(), date = new Set<string>(), version = new Set<string>();
  for (const movie of movies) {
    movie.variants?.forEach(value => version.add(value));
    for (const [day, times] of Object.entries(movie.showings ?? {})) {
      date.add(day);
      for (const showings of Object.values(times)) showings.forEach(showing => cinema.add(showing.cinema));
    }
  }
  return { cinema: [...cinema].sort((a, b) => a.localeCompare(b, 'de')), date: [...date].sort(), version: [...version] };
}

/** Values that are no longer on offer are ignored, so an old link still shows the programme. */
export function readFilters(params: URLSearchParams, available: FilterValues): FilterValues {
  const read = (key: FilterKey) => {
    const chosen = params.getAll(key);
    if (chosen.length) return available[key].filter(value => chosen.includes(value));
    const hidden = params.get(HIDDEN_KEYS[key])?.split(',') ?? [];
    const kept = available[key].filter(value => !hidden.includes(value));
    return kept.length === available[key].length ? [] : kept;
  };
  return { cinema: read('cinema'), date: read('date'), version: read('version') };
}

/** Replaces the filters in the address and keeps its other parameters, such as the search. */
export function writeFilters(params: URLSearchParams, filters: Partial<FilterValues>): URLSearchParams {
  const next = new URLSearchParams(params);
  for (const key of FILTER_KEYS) {
    next.delete(key);
    next.delete(HIDDEN_KEYS[key]);
    filters[key]?.forEach(value => next.append(key, value));
  }
  return next;
}

/** Choosing every value is the same as no limit. */
export function toggleFilter(filters: FilterValues, available: FilterValues, key: FilterKey, value: string): FilterValues {
  const chosen = filters[key].includes(value) ? filters[key].filter(other => other !== value) : [...filters[key], value];
  return { ...filters, [key]: chosen.length === available[key].length ? [] : chosen };
}

export const hasFilters = (filters: FilterValues): boolean => FILTER_KEYS.some(key => filters[key].length > 0);

/** The values to show: the chosen ones, or all of them when there is no limit. */
export function shownValues(filters: FilterValues, available: FilterValues): FilterValues {
  const shown = (key: FilterKey) => (filters[key].length ? filters[key] : available[key]);
  return { cinema: shown('cinema'), date: shown('date'), version: shown('version') };
}

/** Films with at least one showing that meets every filter at the same time. */
export function filmsWithShowings(movies: Movie[], filters: FilterValues, available: FilterValues): Movie[] {
  if (!hasFilters(filters)) return movies;
  const shown = shownValues(filters, available);
  return movies.filter(movie => shown.date.some(day => Object.values(movie.showings?.[day] ?? {})
    .some(list => list.some(showing => matchesFilters(showing, shown.cinema, shown.version, !filters.version.length)))));
}
