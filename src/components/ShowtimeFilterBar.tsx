/**
 * The cinema, date and version filters, used on the home page and on a film page.
 *
 * Takes: the filter state. Gives: the person's choices, through the functions in that state.
 */
import React from 'react';
import { X } from 'lucide-react';
import type { ShowtimeFilters } from '../hooks/useShowtimeFilters';
import type { FilterKey } from '../utils/showtimeFilters';
import { shortDate } from '../utils/dateLabels';
import MultiSelectDropdown from './ui/MultiSelectDropdown';

const FILTERS: { key: FilterKey; label: string; allLabel: string; format?: (value: string) => string }[] = [
  { key: 'cinema', label: 'Cinemas', allLabel: 'All cinemas' },
  { key: 'date', label: 'Dates', allLabel: 'All dates', format: shortDate },
  { key: 'version', label: 'Versions', allLabel: 'All versions' },
];

const ShowtimeFilterBar: React.FC<{ filters: ShowtimeFilters }> = ({ filters }) => (
  <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
    {FILTERS.filter(({ key }) => key !== 'version' || filters.available.version.length > 1).map(({ key, label, allLabel, format }) => (
      <MultiSelectDropdown
        key={key}
        label={label}
        allLabel={allLabel}
        options={filters.available[key].map(value => ({ value, label: format?.(value) ?? value }))}
        selected={filters.chosen[key]}
        onToggle={value => filters.toggle(key, value)}
        onClear={() => filters.clear(key)}
      />
    ))}

    {filters.active && (
      <button
        type="button"
        onClick={filters.reset}
        className="inline-flex h-9 items-center gap-1 rounded px-2 text-xs transition-colors hover:bg-[rgb(var(--surface-muted))]"
        style={{ color: 'rgb(var(--text-muted))' }}
        title="Reset all filters"
      >
        <X className="h-3 w-3" />
        Reset
      </button>
    )}
  </div>
);

export default ShowtimeFilterBar;
