import React, { useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useMovies } from '../contexts/MovieContext';
import { buildCinemaColors } from '../utils/cinemaUtils';
import { useShowtimeFilters } from '../hooks/useShowtimeFilters';
import MovieHeader from '../components/MovieHeader';
import ShowtimesTable from '../components/ShowtimesTable';
import type { TableMode } from '../components/ShowtimesToolbar';
import type { ShowingClick } from '../components/ShowingEntry';
import { shortDate } from '../utils/dateLabels';
import CinemaPopup, { CinemaPopupInfo } from '../components/CinemaPopup';
import DetailPageState from '../components/detail/DetailPageState';
import { homePath } from '../utils/homeSearch';
import { englishTitle } from '../utils/movieTitle';
import { navigateHomeWithPosterTransition, useBackToHomePosterTransition } from '../utils/posterTransition';

const MovieDetailPage: React.FC = () => {
  const { title } = useParams<{ title: string }>();
  const navigate = useNavigate();
  const { movies, loading, error } = useMovies();
  const [selectedCinemaForPopup, setSelectedCinemaForPopup] = useState<CinemaPopupInfo | null>(null);
  const [copied, setCopied] = useState(false);
  const movie = useMemo(() => {
    if (!title || movies.length === 0) {
      return null;
    }

    const decodedTitle = decodeURIComponent(title);
    return movies.find((candidate) => candidate.slug === decodedTitle || candidate.slugAliases?.includes(decodedTitle)) ?? null;
  }, [movies, title]);

  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useShowtimeFilters(useMemo(() => (movie ? [movie] : []), [movie]));
  const showtimesRef = useRef<HTMLElement>(null);
  const cinemaColors = useMemo(() => (movie ? buildCinemaColors(movie) : {}), [movie]);
  useBackToHomePosterTransition(movie?.slug);

  const tableMode: TableMode = searchParams.get('mode') === 'grid' ? 'grid' : 'stacked';
  const setTableMode = (mode: TableMode) => setSearchParams(previous => {
    const next = new URLSearchParams(previous);
    if (mode === 'stacked') next.delete('mode'); else next.set('mode', mode);
    return next;
  }, { replace: true });

  const handleShowingClick: ShowingClick = ({ date, time, showing }) => {
    const cinema = movie?.cinemas.find(c => c.name === showing.cinema);
    if (cinema) {
      setSelectedCinemaForPopup({
        name: cinema.name,
        address: cinema.address,
        city: cinema.city || 'Berlin',
        postalCode: cinema.postalCode || '',
        url: cinema.url || '',
        websiteUrl: cinema.websiteUrl,
        latitude: cinema.latitude,
        longitude: cinema.longitude,
        locationEvidence: cinema.locationEvidence,
        showing: [movie && englishTitle(movie), `${shortDate(date)}, ${time}`, showing.variants.join(' ')].filter(Boolean).join(' · '),
      });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="text-center">
          <div
            className="mx-auto h-12 w-12 animate-spin rounded-full border-b-2"
            style={{ borderColor: 'rgb(var(--accent))' }}
          />
          <p className="body-muted mt-4">Loading film details and showtimes…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <DetailPageState
        actionLabel="Back to listings"
        message={`We couldn’t load the film details right now. ${error}`}
        onAction={() => navigate(homePath())}
        title="Error Loading Movies"
      />
    );
  }

  if (!movie) {
    return (
      <DetailPageState
        actionLabel="Back to listings"
        message="That film isn’t in the current listings. Go back to browse what’s playing now."
        onAction={() => navigate(homePath())}
        title="Movie Not Found"
      />
    );
  }

  const displayTitle = englishTitle(movie);
  const metaTitle = `${displayTitle} — OV Berlin`;
  const metaParts = [
    movie.year && `${movie.year}`,
    movie.runtime && `${movie.runtime} min`,
    (movie.imdbRating ?? movie.rating) != null && (movie.imdbRating ?? movie.rating)! > 0
      && `★ ${(movie.imdbRating ?? movie.rating)!.toFixed(1)}`,
    movie.genres?.length && movie.genres.slice(0, 2).join(', '),
    movie.variants?.length && movie.variants.join(', '),
  ].filter(Boolean);
  const metaDescription = metaParts.join(' · ');
  const filterParams = searchParams.toString();
  const shareUrl = `https://ovberlin.online/${movie.slug}${filterParams ? `?${filterParams}` : ''}`;
  const ogImage = movie.backdropUrl || movie.posterUrl;
  const ogImageWidth = movie.backdropUrl ? '1280' : '500';
  const ogImageHeight = movie.backdropUrl ? '720' : '750';

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ url: shareUrl });
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
        console.error('[share] navigator.share failed:', err);
        // fall through to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('[share] clipboard failed:', err);
    }
  };

  return (
    <>
      <Helmet>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="OV Berlin" />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:url" content={shareUrl} />
        {ogImage && <meta property="og:image" content={ogImage} />}
        {ogImage && <meta property="og:image:width" content={ogImageWidth} />}
        {ogImage && <meta property="og:image:height" content={ogImageHeight} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={metaTitle} />
        <meta name="twitter:description" content={metaDescription} />
        {ogImage && <meta name="twitter:image" content={ogImage} />}
      </Helmet>

      <div className="flex flex-col gap-6 sm:gap-8">
        <div style={{ backgroundColor: 'rgb(var(--surface))' }}>
          <MovieHeader
            movie={movie}
            plot={movie.plot}
            onBack={() => navigateHomeWithPosterTransition(movie.slug, () => navigate(homePath()))}
            onShare={handleShare}
            shared={copied}
            onShowtimes={() => {
              showtimesRef.current?.focus({ preventScroll: true });
              showtimesRef.current?.scrollIntoView();
            }}
          />
        </div>

        <section ref={showtimesRef} tabIndex={-1} aria-label="Showtimes" className="px-0 pb-6 outline-none sm:px-6 sm:pb-8 lg:px-9 lg:pb-10">
          <ShowtimesTable
            movie={movie}
            tableMode={tableMode}
            setTableMode={setTableMode}
            filters={filters}
            cinemaColors={cinemaColors}
            onShowingClick={handleShowingClick}
          />
        </section>
      </div>

      <CinemaPopup
        cinema={selectedCinemaForPopup}
        onClose={() => setSelectedCinemaForPopup(null)}
      />
    </>
  );
};

export default MovieDetailPage;
