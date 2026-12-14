import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from './Logo';
import SearchBar from './SearchBar';
import type { MovieDataState } from '../services/movie-data';
import { forgetHome } from '../utils/homeSearch';

interface HeaderProps {
  filmCount: number;
  loading: boolean;
  dataState: MovieDataState;
}

const Header: React.FC<HeaderProps> = ({ filmCount, loading, dataState }) => {
  const isHome = useLocation().pathname === '/';
  const now = new Date();
  const dateLabel = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Berlin',
  }).format(now);
  return (
    <header className="site-header">
      <div className="px-3 sm:px-6 lg:px-8">
        <div className="header-layout">
          <Link
            to="/"
            aria-label="OV Berlin — home"
            title={`Build: ${__BUILD_VERSION__}`}
            className="brand-link"
            style={{ color: 'rgb(var(--accent))' }}
            onClick={() => {
              forgetHome();
              sessionStorage.removeItem('scroll:/');
              if (isHome) window.scrollTo(0, 0);
            }}
          >
            <Logo className="brand-mark" />
            <div className="brand-wordmark">
              <span className="serif brand-name">
                <span style={{ color: 'rgb(var(--accent))' }}>OV</span>{' '}
                <span style={{ color: 'rgb(var(--text))' }}>Berlin</span>
              </span>
              <span className="brand-caption">Original version cinema</span>
            </div>
          </Link>

          <SearchBar />
          <div className="header-programme-summary">
            <time dateTime={new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(now)}>
              {dateLabel}
            </time>
            <p>
              {filmCount === 0 && loading ? 'Loading the programme…'
                : dataState === 'unavailable' ? 'Programme unavailable'
                : `${filmCount} film${filmCount === 1 ? '' : 's'} in the programme`}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
