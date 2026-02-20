import { formatDistance } from '../utils/distance';

const CATEGORY_COLORS = {
  'Brewery': 'bg-amber-100 text-amber-800',
  'Winery': 'bg-purple-100 text-purple-800',
  'Distillery': 'bg-orange-100 text-orange-800',
  'Food Bank': 'bg-green-100 text-green-800',
  'Seafood': 'bg-cyan-100 text-cyan-800',
  'Butcher / Meat': 'bg-red-100 text-red-800',
  'Frozen Food': 'bg-sky-100 text-sky-800',
  'Florist / Wholesale': 'bg-pink-100 text-pink-800',
  'Cold Storage': 'bg-blue-100 text-blue-800',
  'Food Processor': 'bg-yellow-100 text-yellow-800',
  'Meat Processor': 'bg-red-100 text-red-800',
  'Industrial': 'bg-gray-100 text-gray-700',
  'Refrigeration Facility': 'bg-blue-100 text-blue-800',
  'Refrigeration Customer': 'bg-blue-100 text-blue-800',
  'Refrigeration Lead': 'bg-indigo-100 text-indigo-800',
  'USDA Facility': 'bg-green-100 text-green-800',
  'Beer/Beverage Distributor': 'bg-amber-100 text-amber-800',
  'Fresh Produce / Floral': 'bg-pink-100 text-pink-800',
  'Wholesale Supplier CA': 'bg-orange-100 text-orange-800',
  'Certified Shell Shipper': 'bg-teal-100 text-teal-800',
  'Business': 'bg-gray-100 text-gray-700',
};

export default function BusinessCard({ business, searchCenter, isSelected, onClick }) {
  const categoryClass = CATEGORY_COLORS[business.category] || CATEGORY_COLORS['Business'];
  const tags = business.tags || {};

  const contactName = [tags.contactFirst, tags.contactLast].filter(Boolean).join(' ');
  const address = business.address
    ? business.address
    : [tags.city, tags.state, tags.zip].filter(Boolean).join(', ');

  const distance =
    searchCenter
      ? formatDistance(searchCenter.lat, searchCenter.lng, business.lat, business.lng)
      : null;

  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'w-full text-left px-4 py-3 border-b border-gray-100 transition-colors',
        isSelected
          ? 'bg-blue-50 border-l-4 border-l-blue-500'
          : 'bg-white active:bg-gray-50',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-gray-900 text-sm leading-tight truncate">
            {business.name}
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryClass}`}>
              {business.category}
            </span>
            {distance && (
              <span className="text-xs text-gray-400 font-medium">{distance}</span>
            )}
          </div>
          {address && (
            <div className="text-xs text-gray-500 mt-1 truncate">{address}</div>
          )}
          {contactName && (
            <div className="text-xs text-gray-400 mt-0.5 truncate">
              {contactName}{tags.contactTitle ? ` · ${tags.contactTitle}` : ''}
            </div>
          )}
          {tags.contactEmail && (
            <a
              href={`mailto:${tags.contactEmail}`}
              onClick={(e) => e.stopPropagation()}
              className="text-xs text-blue-500 mt-0.5 block truncate"
            >
              {tags.contactEmail}
            </a>
          )}
        </div>
        {business.phone && (
          <a
            href={`tel:${business.phone}`}
            onClick={(e) => e.stopPropagation()}
            aria-label={`Call ${business.name}`}
            className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-green-50 text-green-600 active:bg-green-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </a>
        )}
      </div>
    </button>
  );
}
