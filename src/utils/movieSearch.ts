/**
 * Finds films in the programme for the text a person types.
 *
 * Takes: the films of the programme, then a query. Gives: the matching films, best match first.
 * Every word of the query must match the film. Typing errors count only when nothing matches exactly,
 * so a correct short word never brings in films that merely look similar.
 */
import type { Movie } from '../types';
import { normalizeComparisonText } from '../../shared/text-normalization';
import { englishTitle } from './movieTitle';

interface Field {
  words: string[];
  weight: number;
  /** names: titles and people, where part of a word or a typing error can match. */
  kind: 'names' | 'tags' | 'prose';
}

const words = (values: (string | null | undefined)[]): string[] =>
  [...new Set(values.flatMap(value => normalizeComparisonText(value ?? '').split(' ')).filter(Boolean))];

const fieldsOf = (movie: Movie): Field[] => [
  { kind: 'names', weight: 10, words: words([movie.title, movie.tmdbTitle, movie.originalTitle]) },
  { kind: 'names', weight: 8, words: words([movie.altTitle, movie.criticTitle, ...(movie.alternativeTitles ?? []), ...(movie.sourceTitles ?? [])]) },
  { kind: 'names', weight: 5, words: words([movie.director]) },
  { kind: 'names', weight: 4, words: words(movie.cast ?? []) },
  { kind: 'tags', weight: 3, words: words([...(movie.variants ?? []), ...(movie.genres ?? [])]) },
  { kind: 'tags', weight: 2, words: words([...(movie.keywords ?? []), movie.country, movie.originalLanguage]) },
  { kind: 'prose', weight: 1, words: words([movie.plot]) },
];

/** Edits (add, remove, replace a letter) between two words, or Infinity above the limit. */
function editDistance(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return Infinity;
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let row = 1; row <= a.length; row++) {
    const current = [row];
    for (let column = 1; column <= b.length; column++) {
      current[column] = Math.min(previous[column] + 1, current[column - 1] + 1,
        previous[column - 1] + (a[row - 1] === b[column - 1] ? 0 : 1));
    }
    previous = current;
  }
  return previous[b.length] <= limit ? previous[b.length] : Infinity;
}

/** Short words have too many neighbours ("dune", "done", "tune") to guess a typing error. */
const allowedEdits = (word: string) => (word.length >= 8 ? 2 : word.length >= 5 ? 1 : 0);
const isLatin = (word: string) => /^[\p{Script=Latin}\p{N}]+$/u.test(word);

function wordQuality(query: string, word: string, kind: Field['kind'], allowTypos: boolean): number {
  if (word === query) return 1;
  if (kind === 'prose') return 0;
  if (query.length >= 2 && word.startsWith(query)) return 0.8;
  if (kind !== 'names') return 0;
  if ((query.length >= 4 || !isLatin(query)) && word.includes(query)) return 0.5;
  return allowTypos && editDistance(query, word, allowedEdits(query)) <= allowedEdits(query) ? 0.4 : 0;
}

function score(query: string[], fields: Field[], allowTypos: boolean): number {
  let total = 0;
  for (const part of query) {
    const best = Math.max(0, ...fields.flatMap(field => field.words.map(word => field.weight * wordQuality(part, word, field.kind, allowTypos))));
    if (best === 0) return 0;
    total += best;
  }
  return total;
}

export function createMovieSearch(movies: Movie[]): (query: string) => Movie[] {
  const index = movies.map(movie => ({ movie, fields: fieldsOf(movie) }));
  return query => {
    const parts = words([query]);
    if (!parts.length) return query.trim() ? [] : movies;
    const rank = (allowTypos: boolean) => index
      .map(({ movie, fields }) => ({ movie, score: score(parts, fields, allowTypos) }))
      .filter(result => result.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(result => result.movie);
    const exact = rank(false);
    return exact.length ? exact : rank(true);
  };
}

export const showingCount = (movie: Movie) =>
  Object.values(movie.showings).reduce((sum, times) => sum + Object.values(times).reduce((count, list) => count + list.length, 0), 0);

/** Example searches from the film with the most showings, so each one finds something. */
export function searchExamples(movies: Movie[]): { label: string; text: string }[] {
  const movie = [...movies].sort((a, b) => showingCount(b) - showingCount(a))[0];
  if (!movie) return [];
  return [
    { label: 'Film title', text: englishTitle(movie) },
    { label: 'Director', text: movie.director?.split(',')[0] },
    { label: 'Actor', text: movie.cast?.[0] },
    { label: 'Format', text: movie.variants?.[0] },
  ].filter((example): example is { label: string; text: string } => !!example.text);
}
