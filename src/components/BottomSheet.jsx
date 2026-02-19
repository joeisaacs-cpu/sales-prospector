import { useState } from 'react';
import BusinessList from './BusinessList';

export default function BottomSheet({ businesses, searchCenter, selectedId, onSelect, isOpen, onToggle }) {
  const count = businesses.length;

  return (
    <div
      className={[
        'bottom-sheet fixed bottom-0 left-0 right-0 z-[999] bg-white rounded-t-2xl shadow-2xl flex flex-col',
        'max-w-2xl mx-auto',
      ].join(' ')}
      style={{
        height: isOpen ? '55vh' : '72px',
      }}
    >
      {/* Drag handle + count bar — always visible, tap to toggle */}
      <button
        type="button"
        onClick={onToggle}
        className="flex-shrink-0 flex flex-col items-center pt-2 pb-2 w-full cursor-pointer select-none"
        aria-label={isOpen ? 'Collapse list' : 'Expand list'}
      >
        {/* Handle pill */}
        <div className="w-10 h-1 bg-gray-300 rounded-full mb-2" />
        {/* Count + chevron row */}
        <div className="flex items-center justify-between w-full px-4">
          <span className="text-sm font-semibold text-gray-800">
            {count === 0
              ? 'No results'
              : `${count} prospect${count !== 1 ? 's' : ''} nearby`}
          </span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`h-5 w-5 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
        </div>
      </button>

      {/* Scrollable list */}
      {isOpen && (
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <BusinessList
            businesses={businesses}
            searchCenter={searchCenter}
            selectedId={selectedId}
            onSelect={onSelect}
          />
        </div>
      )}
    </div>
  );
}
