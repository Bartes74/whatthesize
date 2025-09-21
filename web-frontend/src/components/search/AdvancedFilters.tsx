'use client';

import { useState } from 'react';
import { CategoryType } from '@/types';

export interface FilterOptions {
  search: string;
  categories: CategoryType[];
  brands: string[];
  dateRange: {
    start: string;
    end: string;
  };
  sizeRange: {
    min: number;
    max: number;
  };
  sortBy: 'newest' | 'oldest' | 'name' | 'category' | 'brand';
  sortOrder: 'asc' | 'desc';
}

interface AdvancedFiltersProps {
  onFiltersChange: (filters: FilterOptions) => void;
  initialFilters?: Partial<FilterOptions>;
  availableCategories?: CategoryType[];
  availableBrands?: string[];
  showSizeRange?: boolean;
  showDateRange?: boolean;
}

export function AdvancedFilters({
  onFiltersChange,
  initialFilters = {},
  availableCategories = [],
  availableBrands = [],
  showSizeRange = false,
  showDateRange = false,
}: AdvancedFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({
    search: '',
    categories: [],
    brands: [],
    dateRange: { start: '', end: '' },
    sizeRange: { min: 0, max: 100 },
    sortBy: 'newest',
    sortOrder: 'desc',
    ...initialFilters,
  });

  const categoryLabels = {
    [CategoryType.SHIRTS]: 'Shirts',
    [CategoryType.PANTS]: 'Pants',
    [CategoryType.DRESSES]: 'Dresses',
    [CategoryType.SHOES]: 'Shoes',
    [CategoryType.UNDERWEAR]: 'Underwear',
    [CategoryType.ACCESSORIES]: 'Accessories',
    [CategoryType.CUSTOM]: 'Custom',
  };

  const handleFilterChange = (key: keyof FilterOptions, value: unknown) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleCategoryToggle = (category: CategoryType) => {
    const newCategories = filters.categories.includes(category)
      ? filters.categories.filter(c => c !== category)
      : [...filters.categories, category];
    handleFilterChange('categories', newCategories);
  };

  const handleBrandToggle = (brand: string) => {
    const newBrands = filters.brands.includes(brand)
      ? filters.brands.filter(b => b !== brand)
      : [...filters.brands, brand];
    handleFilterChange('brands', newBrands);
  };

  const clearAllFilters = () => {
    const clearedFilters: FilterOptions = {
      search: '',
      categories: [],
      brands: [],
      dateRange: { start: '', end: '' },
      sizeRange: { min: 0, max: 100 },
      sortBy: 'newest',
      sortOrder: 'desc',
    };
    setFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  };

  const hasActiveFilters = 
    filters.search ||
    filters.categories.length > 0 ||
    filters.brands.length > 0 ||
    (showDateRange && (filters.dateRange.start || filters.dateRange.end)) ||
    (showSizeRange && (filters.sizeRange.min > 0 || filters.sizeRange.max < 100));

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">Filters & Search</h3>
          <div className="flex items-center space-x-2">
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Clear all
              </button>
            )}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              {isExpanded ? 'Collapse' : 'Expand'}
            </button>
          </div>
        </div>
      </div>

      {/* Basic Filters (Always Visible) */}
      <div className="p-4 space-y-4">
        {/* Search */}
        <div>
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
            Search
          </label>
          <input
            type="text"
            id="search"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Search by name, description..."
          />
        </div>

        {/* Sort */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="sortBy" className="block text-sm font-medium text-gray-700 mb-1">
              Sort by
            </label>
            <select
              id="sortBy"
              value={filters.sortBy}
              onChange={(e) => handleFilterChange('sortBy', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name">Name A-Z</option>
              <option value="category">Category</option>
              <option value="brand">Brand</option>
            </select>
          </div>

          <div>
            <label htmlFor="sortOrder" className="block text-sm font-medium text-gray-700 mb-1">
              Order
            </label>
            <select
              id="sortOrder"
              value={filters.sortOrder}
              onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>
      </div>

      {/* Advanced Filters (Collapsible) */}
      {isExpanded && (
        <div className="px-4 pb-4 border-t border-gray-200 space-y-4">
          {/* Categories */}
          {availableCategories.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categories
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {availableCategories.map((category) => (
                  <label key={category} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.categories.includes(category)}
                      onChange={() => handleCategoryToggle(category)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">
                      {categoryLabels[category]}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Brands */}
          {availableBrands.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Brands
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {availableBrands.map((brand) => (
                  <label key={brand} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.brands.includes(brand)}
                      onChange={() => handleBrandToggle(brand)}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">{brand}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Date Range */}
          {showDateRange && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date Range
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="dateStart" className="block text-xs text-gray-600 mb-1">
                    From
                  </label>
                  <input
                    type="date"
                    id="dateStart"
                    value={filters.dateRange.start}
                    onChange={(e) => handleFilterChange('dateRange', {
                      ...filters.dateRange,
                      start: e.target.value,
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label htmlFor="dateEnd" className="block text-xs text-gray-600 mb-1">
                    To
                  </label>
                  <input
                    type="date"
                    id="dateEnd"
                    value={filters.dateRange.end}
                    onChange={(e) => handleFilterChange('dateRange', {
                      ...filters.dateRange,
                      end: e.target.value,
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Size Range */}
          {showSizeRange && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Size Range
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sizeMin" className="block text-xs text-gray-600 mb-1">
                    Min Size
                  </label>
                  <input
                    type="number"
                    id="sizeMin"
                    value={filters.sizeRange.min}
                    onChange={(e) => handleFilterChange('sizeRange', {
                      ...filters.sizeRange,
                      min: parseInt(e.target.value) || 0,
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label htmlFor="sizeMax" className="block text-xs text-gray-600 mb-1">
                    Max Size
                  </label>
                  <input
                    type="number"
                    id="sizeMax"
                    value={filters.sizeRange.max}
                    onChange={(e) => handleFilterChange('sizeRange', {
                      ...filters.sizeRange,
                      max: parseInt(e.target.value) || 100,
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
          <div className="flex flex-wrap gap-2">
            {filters.search && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                Search: {filters.search}
                <button
                  onClick={() => handleFilterChange('search', '')}
                  className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full text-indigo-400 hover:bg-indigo-200 hover:text-indigo-500"
                >
                  <svg className="w-2 h-2" fill="currentColor" viewBox="0 0 8 8">
                    <path d="M0 0h8v8H0z" />
                  </svg>
                </button>
              </span>
            )}
            {filters.categories.map((category) => (
              <span key={category} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {categoryLabels[category]}
                <button
                  onClick={() => handleCategoryToggle(category)}
                  className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-500"
                >
                  <svg className="w-2 h-2" fill="currentColor" viewBox="0 0 8 8">
                    <path d="M0 0h8v8H0z" />
                  </svg>
                </button>
              </span>
            ))}
            {filters.brands.map((brand) => (
              <span key={brand} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                {brand}
                <button
                  onClick={() => handleBrandToggle(brand)}
                  className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full text-green-400 hover:bg-green-200 hover:text-green-500"
                >
                  <svg className="w-2 h-2" fill="currentColor" viewBox="0 0 8 8">
                    <path d="M0 0h8v8H0z" />
                  </svg>
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
