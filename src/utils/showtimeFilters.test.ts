import assert from 'assert/strict';
import type { Movie } from '../types';
import { availableFilters, filmsWithShowings, hasFilters, readFilters, shownValues, toggleFilter, writeFilters } from './showtimeFilters';

const film = (title: string, showings: [date: string, cinema: string, variants: string[]][]): Movie => ({
  title, variants: [...new Set(showings.flatMap(([, , variants]) => variants))],
  showings: showings.reduce<Movie['showings']>((days, [date, cinema, variants]) => {
    ((days[date] ??= {})['20:00'] ??= []).push({ cinema, variants });
    return days;
  }, {}),
} as Movie);

const dune = film('Dune', [['2026-12-15', 'Alhambra', ['OV']], ['2026-12-16', 'Zoo-Palast', ['OmU']], ['2026-12-16', 'Lux, Kino & Bar', []]]);
const comune = film('Il bene comune', [['2026-12-16', 'Alhambra', ['OmU']]]);
const available = availableFilters([dune, comune]);
const none = { cinema: [], date: [], version: [] };
const read = (query: string) => readFilters(new URLSearchParams(query), available);

assert.deepEqual(available, { cinema: ['Alhambra', 'Lux, Kino & Bar', 'Zoo-Palast'], date: ['2026-12-15', '2026-12-16'], version: ['OV', 'OmU'] });

// Task 1091: choosing a cinema hid that cinema.
const onlyAlhambra = toggleFilter(read(''), available, 'cinema', 'Alhambra');
assert.deepEqual(shownValues(onlyAlhambra, available).cinema, ['Alhambra'], 'one choice shows only that cinema');
assert.deepEqual(toggleFilter(onlyAlhambra, available, 'cinema', 'Alhambra'), none, 'choosing it again removes the limit');
assert.deepEqual(shownValues(none, available), available, 'no choice shows everything');
assert.equal(hasFilters(['Zoo-Palast', 'Lux, Kino & Bar'].reduce((filters, name) => toggleFilter(filters, available, 'cinema', name), onlyAlhambra)),
  false, 'choosing every cinema is the same as no limit');

// The address keeps the filters, with names that contain commas, next to the other parameters.
const address = writeFilters(new URLSearchParams('mode=grid&xc=Alhambra'), { cinema: ['Lux, Kino & Bar', 'Alhambra'] });
assert.equal(address.get('mode'), 'grid');
assert.equal(address.has('xc'), false);
assert.deepEqual(read(address.toString()).cinema, ['Alhambra', 'Lux, Kino & Bar']);

// Links shared before task 1091.
assert.deepEqual(read('xc=Alhambra&xv=OV'), { cinema: ['Lux, Kino & Bar', 'Zoo-Palast'], date: [], version: ['OmU'] });
assert.deepEqual(read('xc=Closed+cinema'), none);
assert.deepEqual(read('cinema=Closed+cinema&date=2025-01-01'), none, 'values that are gone are ignored');

const titles = (filters: Partial<typeof none>) => filmsWithShowings([dune, comune], { ...none, ...filters } as typeof available, available).map(movie => movie.title);
assert.deepEqual(titles({}), ['Dune', 'Il bene comune']);
assert.deepEqual(titles({ date: ['2026-12-15'] }), ['Dune']);
assert.deepEqual(titles({ cinema: ['Alhambra'], date: ['2026-12-16'] }), ['Il bene comune'], 'one showing must meet every filter');
assert.deepEqual(titles({ cinema: ['Lux, Kino & Bar'], version: ['OmU'] }), [], 'an unknown version does not meet a version filter');
console.log('showtime filter tests passed');
