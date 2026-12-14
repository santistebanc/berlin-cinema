import assert from 'assert/strict';
import type { Movie } from '../types';
import { createMovieSearch, searchExamples } from './movieSearch';

const film = (title: string, fields: Partial<Movie> = {}): Movie => ({
  title, slug: title.toLowerCase().replace(/\W+/g, '-'), variants: ['OmU'], cinemas: [], showings: {}, alternativeTitles: [], keywords: [],
  ...fields,
} as Movie);

const showings = (count: number): Movie['showings'] =>
  ({ '2026-12-15': { '20:00': Array.from({ length: count }, () => ({ cinema: 'Alhambra', variants: ['OmU'] })) } });

const movies = [
  film('Il bene comune', { director: 'Rocco Papaleo' }),
  film('Was vom Tage übrig blieb', { tmdbTitle: 'The Remains of the Day', director: 'James Ivory',
    cast: ['Anthony Hopkins', 'Emma Thompson'], plot: 'A butler looks back on the years between the wars.' }),
  film('Drei Kameradinnen', { director: 'Milena Aboyan', variants: ['DFmEnglU'] }),
  film('Dune: Part Three', { director: 'Denis Villeneuve', cast: ['Timothée Chalamet', 'Zendaya'], variants: ['OV', 'OmU'],
    genres: ['Science Fiction'], showings: showings(3) }),
  film('Deserts', { plot: 'A walk over a dune.' }),
  film('七人の侍', { tmdbTitle: 'Seven Samurai' }),
];
const search = createMovieSearch(movies);
const titles = (query: string) => search(query).map(movie => movie.tmdbTitle || movie.title);

// Task 1091: "dune" also returned "Il bene comune" and "The Remains of the Day".
assert.deepEqual(titles('dune'), ['Dune: Part Three', 'Deserts'], 'a title match comes first, unrelated films are left out');
// Task 1091: "dunne" also returned "Drei Kameradinnen".
assert.deepEqual(titles('dunne'), ['Dune: Part Three'], 'a typing error finds the film and nothing unrelated');
assert.deepEqual(titles('vileneuve'), ['Dune: Part Three'], 'a typing error in a name');
assert.deepEqual(titles('remainz of the day'), ['The Remains of the Day'], 'a typing error in one word of several');
assert.deepEqual(titles('timothee'), ['Dune: Part Three'], 'accents are optional');
assert.deepEqual(titles('denis dune'), ['Dune: Part Three'], 'words can match different fields');
assert.deepEqual(titles('kamera'), ['Drei Kameradinnen'], 'the start of a word is enough');
assert.deepEqual(titles('übrig'), ['The Remains of the Day'], 'German titles are searched too');
assert.deepEqual(titles('侍'), ['Seven Samurai'], 'titles in other scripts match anywhere');
assert.deepEqual(titles('science fiction'), ['Dune: Part Three']);
// Task 1091: the page with no results tells people to search by format.
assert.deepEqual(titles('OV'), ['Dune: Part Three']);
assert.deepEqual(titles('zzzqx'), []);
assert.equal(search('  ').length, movies.length, 'a blank search keeps every film');

// Task 1091: the examples named a film that was not in the programme.
const examples = searchExamples(movies);
assert.deepEqual(examples.map(example => example.label), ['Film title', 'Director', 'Actor', 'Format']);
for (const { text } of examples) assert.ok(search(text).length > 0, `the example "${text}" finds a film`);
assert.deepEqual(searchExamples([film('Untitled', { variants: [] })]).map(example => example.label), ['Film title'],
  'missing details give no example');
assert.deepEqual(searchExamples([]), []);
console.log('movie search tests passed');
