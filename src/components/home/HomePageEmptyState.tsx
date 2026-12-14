import React from 'react';
import Button from '../ui/Button';
import type { MovieDataState } from '../../services/movie-data';

interface HomePageEmptyStateProps {
  onClearSearch: () => void;
  onResetFilters: () => void;
  searchQuery: string;
  filtered: boolean;
  /** Searches that find a film in the current programme. */
  examples: { label: string; text: string }[];
  dataState?: MovieDataState;
  failed?: boolean;
}

const HomePageEmptyState: React.FC<HomePageEmptyStateProps> = ({
  onClearSearch, onResetFilters, searchQuery, filtered, examples, dataState, failed,
}) => {
  if (!searchQuery && !filtered) {
    return (
      <p className="body-muted px-1 py-6">
        {dataState === 'expired' ? 'No current listings remain. Previous screening support has expired.'
          : failed ? 'Current listings are unavailable. Try loading them again.'
          : 'No screenings are currently listed in the checked programme.'}
      </p>
    );
  }

  return (
    <section className="py-6">
      <p className="body-muted mb-4">
        {searchQuery
          ? <>Nothing matched <span className="font-medium" style={{ color: 'rgb(var(--text))' }}>"{searchQuery}"</span>{filtered && ' with these filters'}.</>
          : 'No films match these filters.'}
      </p>

      {searchQuery && !filtered && examples.length > 0 && (
        <div
          className="mb-5 border p-4"
          style={{ borderColor: 'rgb(var(--border))', backgroundColor: 'rgb(var(--surface))' }}
        >
          <p className="caption mb-3 font-semibold uppercase tracking-wide" style={{ color: 'rgb(var(--text-soft))' }}>
            Try searching by
          </p>
          <ul className="space-y-1.5">
            {examples.map(({ label, text }) => (
              <li key={label} className="flex items-baseline gap-2 text-sm">
                <span className="font-medium" style={{ color: 'rgb(var(--text))' }}>{label}</span>
                <span style={{ color: 'rgb(var(--text-soft))' }}>"{text}"</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {filtered && <Button onClick={onResetFilters} variant="outline" size="sm">Reset filters</Button>}
        {searchQuery && <Button onClick={onClearSearch} variant="outline" size="sm">Clear search</Button>}
      </div>
    </section>
  );
};

export default HomePageEmptyState;
