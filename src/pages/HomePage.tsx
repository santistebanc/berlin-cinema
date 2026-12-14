import React, { useMemo } from 'react';
import { Movie } from '../types';
import HomeMovieGrid from '../components/home/HomeMovieGrid';
import HomePageEmptyState from '../components/home/HomePageEmptyState';
import HomePageLoadingState from '../components/home/HomePageLoadingState';
import Card from '../components/ui/Card';
import ShowtimeFilterBar from '../components/ShowtimeFilterBar';
import { searchExamples } from '../utils/movieSearch';
import { writeFilters } from '../utils/showtimeFilters';
import { useHomePageMovies } from '../hooks/useHomePageMovies';
import type { MovieDataState } from '../services/movie-data';

interface HomePageProps {
  movies: Movie[];
  loading: boolean;
  error: string | null;
  dataState?: MovieDataState;
  onRetry?: () => void;
}

const HomePage: React.FC<HomePageProps> = ({ movies, loading, error: propError, dataState, onRetry }) => {
  const { clearSearch, searchQuery, sortedMovies, filters } = useHomePageMovies(movies);
  const examples = useMemo(() => searchExamples(movies), [movies]);

  if (loading && movies.length === 0) {
    return <HomePageLoadingState fullPage />;
  }

  return (
    <div className="page-shell">

      {propError && (
        <Card className="status-banner status-banner-danger shadow-none">
          <p role="alert">We couldn&apos;t load the latest listings. {propError}</p>
          {onRetry && <button className="text-sm font-semibold" onClick={onRetry} disabled={loading}>Try again</button>}
        </Card>
      )}

      {movies.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <p role="status" className="text-xs" style={{ color: 'rgb(var(--text-soft))' }}>
            {!loading && sortedMovies.length > 0 && (searchQuery || filters.active)
              && `${sortedMovies.length} of ${movies.length} films${searchQuery && ` matching "${searchQuery}"`}`}
          </p>
          <ShowtimeFilterBar filters={filters} />
        </div>
      )}

      {loading && movies.length > 0 && <p role="status" className="body-muted">Refreshing listings…</p>}
      {loading && movies.length === 0 ? (
        <HomePageLoadingState />
      ) : sortedMovies.length === 0 ? (
        <HomePageEmptyState onClearSearch={clearSearch} onResetFilters={filters.reset} searchQuery={searchQuery}
          filtered={filters.active} examples={examples} dataState={dataState} failed={!!propError} />
      ) : (
        <HomeMovieGrid movies={sortedMovies} filterQuery={writeFilters(new URLSearchParams(), filters.chosen).toString()} />
      )}
    </div>
  );
};

export default HomePage;
