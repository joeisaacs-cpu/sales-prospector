import BusinessCard from './BusinessCard';

export default function BusinessList({ businesses, searchCenter, selectedId, onSelect }) {
  if (businesses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
        <div className="text-4xl mb-3">🔍</div>
        <p className="text-gray-500 text-sm">
          No businesses found in this area. Try searching a different location.
        </p>
        <p className="text-gray-400 text-xs mt-2">
          OSM data coverage varies. Major metros have better data.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-100">
      {businesses.map((b) => (
        <BusinessCard
          key={b.id}
          business={b}
          searchCenter={searchCenter}
          isSelected={b.id === selectedId}
          onClick={() => onSelect(b.id)}
        />
      ))}
    </div>
  );
}
