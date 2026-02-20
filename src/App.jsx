import { useState, useCallback } from 'react';
import SearchBar from './components/SearchBar';
import ProspectMap from './components/ProspectMap';
import BottomSheet from './components/BottomSheet';
import { geocodeAddress } from './services/geocoder';
import { fetchBusinessesNear } from './services/localLeadsService';

export default function App() {
  const [searchCenter, setSearchCenter] = useState(null);
  const [businesses, setBusinesses] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [error, setError] = useState(null);

  async function runSearch(lat, lng) {
    setIsLoading(true);
    setError(null);
    setSelectedId(null);
    try {
      const results = await fetchBusinessesNear(lat, lng);
      setBusinesses(results);
      setSheetOpen(results.length > 0);
    } catch (err) {
      setError('Failed to load businesses. Check your connection and try again.');
      setBusinesses([]);
    } finally {
      setIsLoading(false);
    }
  }

  const handleSearch = useCallback(async (address) => {
    setIsLoading(true);
    setError(null);
    try {
      const { lat, lng } = await geocodeAddress(address);
      setSearchCenter({ lat, lng });
      await runSearch(lat, lng);
    } catch (err) {
      setError(err.message || 'Could not find that location. Try a city name or ZIP code.');
      setIsLoading(false);
    }
  }, []);

  const handleGPS = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setIsLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const { latitude: lat, longitude: lng } = coords;
        setSearchCenter({ lat, lng });
        runSearch(lat, lng);
      },
      (err) => {
        setError('Could not get your location. Please allow location access and try again.');
        setIsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  function handleSelectBusiness(id) {
    setSelectedId(id === selectedId ? null : id);
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Fixed header */}
      <SearchBar onSearch={handleSearch} onGPS={handleGPS} isLoading={isLoading} />

      {/* Full-height map — padding-top clears the header (~68px) */}
      <div className="absolute inset-0 pt-[68px]">
        <ProspectMap
          searchCenter={searchCenter}
          businesses={businesses}
          selectedId={selectedId}
          onSelectBusiness={handleSelectBusiness}
        />
      </div>

      {/* Error toast */}
      {error && (
        <div
          className="fixed top-20 left-4 right-4 z-[1100] bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl shadow-lg max-w-lg mx-auto"
          role="alert"
        >
          <div className="flex items-start gap-2">
            <span className="text-red-500 mt-0.5">⚠️</span>
            <span className="flex-1">{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              className="text-red-400 hover:text-red-600 ml-1 text-lg leading-none"
              aria-label="Dismiss"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Bottom sheet */}
      <BottomSheet
        businesses={businesses}
        searchCenter={searchCenter}
        selectedId={selectedId}
        onSelect={handleSelectBusiness}
        isOpen={sheetOpen}
        onToggle={() => setSheetOpen((o) => !o)}
      />
    </div>
  );
}
