import { useState } from 'react';

function SearchIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
    </svg>
  );
}

function GpsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2zm0 0v4m0 12v4M2 12h4m12 0h4" />
      <circle cx="12" cy="12" r="3" fill="currentColor" />
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}

export default function SearchBar({ onSearch, onGPS, isLoading }) {
  const [query, setQuery] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (query.trim() && !isLoading) {
      onSearch(query.trim());
    }
  }

  function handleGPS() {
    if (!isLoading) onGPS();
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-[1000] bg-white shadow-md">
      <div className="flex items-center gap-2 px-3 py-2 max-w-2xl mx-auto">
        {/* GPS Button */}
        <button
          type="button"
          onClick={handleGPS}
          disabled={isLoading}
          aria-label="Use my location"
          className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-full bg-blue-600 text-white disabled:opacity-50 active:scale-95 transition-transform"
        >
          {isLoading ? <SpinnerIcon /> : <GpsIcon />}
        </button>

        {/* Search form */}
        <form onSubmit={handleSubmit} className="flex flex-1 gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="City, ZIP, or address…"
            disabled={isLoading}
            className="flex-1 h-12 px-4 rounded-xl border border-gray-300 text-gray-900 placeholder-gray-400 text-base focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            aria-label="Search"
            className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl bg-blue-600 text-white disabled:opacity-50 active:scale-95 transition-transform"
          >
            {isLoading ? <SpinnerIcon /> : <SearchIcon />}
          </button>
        </form>
      </div>

      {/* Loading bar */}
      {isLoading && (
        <div className="h-1 bg-blue-100">
          <div className="h-1 bg-blue-500 animate-pulse w-full" />
        </div>
      )}
    </header>
  );
}
