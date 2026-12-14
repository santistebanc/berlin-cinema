import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Movie } from '../types';
import {
  availableFilters, FilterKey, FilterValues, hasFilters, readFilters, shownValues, toggleFilter, writeFilters,
} from '../utils/showtimeFilters';

export interface ShowtimeFilters {
  available: FilterValues;
  /** What the person chose; an empty list means no limit. */
  chosen: FilterValues;
  /** What to show: the chosen values, or all of them. */
  shown: FilterValues;
  active: boolean;
  toggle: (key: FilterKey, value: string) => void;
  clear: (key: FilterKey) => void;
  reset: () => void;
}

export function useShowtimeFilters(movies: Movie[]): ShowtimeFilters {
  const [searchParams, setSearchParams] = useSearchParams();
  const available = useMemo(() => availableFilters(movies), [movies]);
  const chosen = useMemo(() => readFilters(searchParams, available), [searchParams, available]);
  const shown = useMemo(() => shownValues(chosen, available), [chosen, available]);

  const write = (filters: Partial<FilterValues>) =>
    setSearchParams(previous => writeFilters(previous, filters), { replace: true });

  return {
    available,
    chosen,
    shown,
    active: hasFilters(chosen),
    toggle: (key, value) => write(toggleFilter(chosen, available, key, value)),
    clear: key => write({ ...chosen, [key]: [] }),
    reset: () => write({}),
  };
}
