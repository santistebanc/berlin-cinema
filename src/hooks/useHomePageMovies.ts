import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Movie } from '../types';
import { createMovieSearch, showingCount } from '../utils/movieSearch';
import { withSearch } from '../utils/homeSearch';
import { filmsWithShowings } from '../utils/showtimeFilters';
import { useShowtimeFilters } from './useShowtimeFilters';

export const useHomePageMovies = (movies: Movie[]) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('search')?.trim() ?? '';
  const filters = useShowtimeFilters(movies);

  const search = useMemo(
    () => createMovieSearch([...movies].sort((a, b) => showingCount(b) - showingCount(a))),
    [movies]
  );
  const sortedMovies = useMemo(
    () => filmsWithShowings(search(searchQuery), filters.chosen, filters.available),
    [search, searchQuery, filters.chosen, filters.available]
  );

  return {
    clearSearch: () => setSearchParams(previous => withSearch(previous, ''), { replace: true }),
    searchQuery,
    sortedMovies,
    filters,
  };
};
