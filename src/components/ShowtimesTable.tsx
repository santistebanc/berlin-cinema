import React from 'react';
import { Movie } from '../types';
import ShowtimesGrid from './ShowtimesGrid';
import ShowtimesStacked from './ShowtimesStacked';
import ShowtimesToolbar, { TableMode } from './ShowtimesToolbar';
import type { ShowtimeFilters } from '../hooks/useShowtimeFilters';
import { filmsWithShowings } from '../utils/showtimeFilters';
import type { ShowingClick } from './ShowingEntry';

interface Props {
  movie: Movie;
  tableMode: TableMode;
  setTableMode: (mode: TableMode) => void;
  filters: ShowtimeFilters;
  cinemaColors: Record<string, string>;
  onShowingClick: ShowingClick;
}

const ShowtimesTable: React.FC<Props> = ({ movie, tableMode, setTableMode, filters, cinemaColors, onShowingClick }) => {
  const View = tableMode === 'grid' ? ShowtimesGrid : ShowtimesStacked;

  return (
    <div className="relative">
      <ShowtimesToolbar tableMode={tableMode} setTableMode={setTableMode} filters={filters} />
      {filmsWithShowings([movie], filters.chosen, filters.available).length === 0 ? (
        <p role="status" className="body-muted px-4 py-8 text-center">
          No screenings match these filters. Reset them to see every screening.
        </p>
      ) : (
        <View
          showings={movie.showings}
          selectedDates={filters.shown.date}
          selectedCinemas={filters.shown.cinema}
          selectedVariants={filters.shown.version}
          cinemaColors={cinemaColors}
          includeUnknown={filters.chosen.version.length === 0}
          onShowingClick={onShowingClick}
        />
      )}
    </div>
  );
};

export default ShowtimesTable;
