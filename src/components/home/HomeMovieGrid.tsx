import React from 'react';
import { Movie } from '../../types';
import HomeMovieCard from './HomeMovieCard';

interface HomeMovieGridProps {
  movies: Movie[];
  filterQuery: string;
}

const HomeMovieGrid: React.FC<HomeMovieGridProps> = ({ movies, filterQuery }) => {
  return (
    <section className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 xl:grid-cols-5">
      {movies.map((movie) => (
        <HomeMovieCard key={movie.slug} movie={movie} filterQuery={filterQuery} />
      ))}
    </section>
  );
};

export default HomeMovieGrid;
