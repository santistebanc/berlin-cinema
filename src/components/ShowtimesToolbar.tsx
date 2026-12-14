import React from 'react';
import { Columns, LayoutGrid } from 'lucide-react';
import { cn } from '../utils/cn';
import type { ShowtimeFilters } from '../hooks/useShowtimeFilters';
import ShowtimeFilterBar from './ShowtimeFilterBar';

export type TableMode = 'grid' | 'stacked';

interface ShowtimesToolbarProps {
  tableMode: TableMode;
  setTableMode: (mode: TableMode) => void;
  filters: ShowtimeFilters;
}

const ShowtimesToolbar: React.FC<ShowtimesToolbarProps> = ({ tableMode, setTableMode, filters }) => {
  return (
    <div className="flex flex-wrap items-center gap-2 p-3 sm:p-4">
      <div
        role="group"
        aria-label="View mode"
        className="inline-flex shrink-0 gap-0.5 rounded-lg border p-0.5"
        style={{ borderColor: 'rgb(var(--border-strong))', backgroundColor: 'rgb(var(--surface-muted))' }}
      >
        <button
          type="button"
          onClick={() => setTableMode('stacked')}
          aria-pressed={tableMode === 'stacked'}
          className={cn(
            'inline-flex h-[30px] w-[34px] items-center justify-center rounded-md transition-colors',
            tableMode === 'stacked'
              ? 'bg-[rgb(var(--accent))] text-[rgb(10,14,23)]'
              : 'text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text))]'
          )}
          title="Stacked view"
        >
          <Columns className="h-[15px] w-[15px]" />
        </button>
        <button
          type="button"
          onClick={() => setTableMode('grid')}
          aria-pressed={tableMode === 'grid'}
          className={cn(
            'inline-flex h-[30px] w-[34px] items-center justify-center rounded-md transition-colors',
            tableMode === 'grid'
              ? 'bg-[rgb(var(--accent))] text-[rgb(10,14,23)]'
              : 'text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text))]'
          )}
          title="Grid view"
        >
          <LayoutGrid className="h-[15px] w-[15px]" />
        </button>
      </div>

      <ShowtimeFilterBar filters={filters} />
    </div>
  );
};

export default ShowtimesToolbar;
