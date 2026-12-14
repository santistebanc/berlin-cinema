import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import Button from './ui/Button';
import TextInput from './ui/TextInput';
import { getHomeSearch, homePath, rememberedHome, rememberHome, withSearch } from '../utils/homeSearch';

const SearchBar: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const isHome = useLocation().pathname === '/';
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') ?? getHomeSearch());
  const wasHome = useRef(false);

  useEffect(() => {
    const arrived = isHome && !wasHome.current;
    wasHome.current = isHome;
    if (!isHome) {
      setSearchQuery(getHomeSearch());
      return;
    }
    // Coming back to a plain home address restores the last search and filters.
    if (arrived && !searchParams.toString() && rememberedHome().toString()) {
      setSearchParams(rememberedHome(), { replace: true });
      return;
    }
    rememberHome(searchParams);
    setSearchQuery(searchParams.get('search') ?? '');
  }, [isHome, searchParams, setSearchParams]);

  const search = (query: string) => {
    setSearchQuery(query);
    const next = withSearch(isHome ? searchParams : rememberedHome(), query);
    rememberHome(next);
    if (isHome) setSearchParams(next, { replace: true });
    else navigate(homePath(next));
  };

  return (
    <div className="header-search">
      <div className="relative">
        <TextInput
          type="text"
          aria-label="Search films"
          placeholder="Search title, director, actor, genre…"
          value={searchQuery}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) => search(event.target.value)}
          className={`h-12 py-2 pl-11 ${searchQuery ? 'pr-12' : 'pr-4'} text-sm transition-shadow ${
            searchQuery ? 'border-[rgb(var(--accent))] shadow-[0_0_0_3px_rgb(var(--accent)/0.16)]' : ''
          }`}
        />

        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
          <Search className="h-4 w-4" style={{ color: searchQuery ? 'rgb(var(--accent))' : 'rgb(var(--text-soft))' }} />
        </div>

        {searchQuery && (
          <Button
            onClick={() => search('')}
            variant="ghost"
            size="icon"
            aria-label="Clear search"
            className="absolute inset-y-0 right-0.5 my-auto h-11 w-11 rounded-lg"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
