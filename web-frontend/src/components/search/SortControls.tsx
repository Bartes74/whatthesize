'use client';

import { useState } from 'react';

export interface SortOption {
  value: string;
  label: string;
  direction: 'asc' | 'desc';
}

interface SortControlsProps {
  options: SortOption[];
  currentSort: string;
  currentDirection: 'asc' | 'desc';
  onSortChange: (sort: string, direction: 'asc' | 'desc') => void;
  className?: string;
}

export function SortControls({
  options,
  currentSort,
  currentDirection,
  onSortChange,
  className = '',
}: SortControlsProps) {
  const [isOpen, setIsOpen] = useState(false);

  const currentOption = options.find(option => option.value === currentSort);

  const handleSortChange = (value: string) => {
    const option = options.find(opt => opt.value === value);
    if (option) {
      onSortChange(value, option.direction);
      setIsOpen(false);
    }
  };

  const toggleDirection = () => {
    const newDirection = currentDirection === 'asc' ? 'desc' : 'asc';
    onSortChange(currentSort, newDirection);
  };

  return (
    <div className={`relative ${className}`}>
      <div className="flex items-center space-x-2">
        {/* Sort Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <span className="mr-2">Sort by:</span>
            <span className="font-medium">{currentOption?.label || 'Select'}</span>
            <svg
              className={`ml-2 h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {isOpen && (
            <div className="absolute z-10 mt-1 w-56 bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
              {options.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleSortChange(option.value)}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                    option.value === currentSort
                      ? 'bg-indigo-50 text-indigo-700 font-medium'
                      : 'text-gray-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{option.label}</span>
                    {option.value === currentSort && (
                      <svg className="h-4 w-4 text-indigo-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Direction Toggle */}
        <button
          onClick={toggleDirection}
          className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          title={`Sort ${currentDirection === 'asc' ? 'descending' : 'ascending'}`}
        >
          {currentDirection === 'asc' ? (
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
            </svg>
          ) : (
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
            </svg>
          )}
        </button>
      </div>

      {/* Click outside to close */}
      {isOpen && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}

// Predefined sort options for different contexts
export const SORT_OPTIONS = {
  sizes: [
    { value: 'newest', label: 'Newest first', direction: 'desc' as const },
    { value: 'oldest', label: 'Oldest first', direction: 'asc' as const },
    { value: 'brand', label: 'Brand A-Z', direction: 'asc' as const },
    { value: 'category', label: 'Category', direction: 'asc' as const },
    { value: 'size', label: 'Size', direction: 'asc' as const },
  ],
  brands: [
    { value: 'newest', label: 'Newest first', direction: 'desc' as const },
    { value: 'oldest', label: 'Oldest first', direction: 'asc' as const },
    { value: 'name', label: 'Name A-Z', direction: 'asc' as const },
    { value: 'categories', label: 'Most categories', direction: 'desc' as const },
  ],
  categories: [
    { value: 'newest', label: 'Newest first', direction: 'desc' as const },
    { value: 'oldest', label: 'Oldest first', direction: 'asc' as const },
    { value: 'name', label: 'Name A-Z', direction: 'asc' as const },
    { value: 'type', label: 'Type', direction: 'asc' as const },
  ],
  conversions: [
    { value: 'newest', label: 'Newest first', direction: 'desc' as const },
    { value: 'oldest', label: 'Oldest first', direction: 'asc' as const },
    { value: 'brand', label: 'Brand A-Z', direction: 'asc' as const },
    { value: 'category', label: 'Category', direction: 'asc' as const },
  ],
};
