'use client';

import { useState } from 'react';
import { CategoryType } from '@/types';

interface Brand {
  id: string;
  name: string;
  description: string;
  website?: string;
  logo?: string;
  categories: CategoryType[];
  sizeChart?: {
    [key: string]: {
      [size: string]: {
        measurements: Record<string, number>;
        notes?: string;
      };
    };
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface BrandManagerProps {
  brands: Brand[];
  onUpdate: (brands: Brand[]) => void;
}

export function BrandManager({ brands, onUpdate }: BrandManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [, setEditingBrand] = useState<Brand | null>(null);
  const [newBrand, setNewBrand] = useState<Partial<Brand>>({
    name: '',
    description: '',
    website: '',
    categories: [],
    isActive: true,
  });

  const categoryTypeLabels = {
    [CategoryType.TOPS]: 'Tops',
    [CategoryType.BOTTOMS]: 'Bottoms',
    [CategoryType.SHOES]: 'Shoes',
    [CategoryType.ACCESSORIES]: 'Accessories',
    [CategoryType.OUTERWEAR]: 'Outerwear',
    [CategoryType.UNDERWEAR]: 'Underwear',
    [CategoryType.SPORT]: 'Sport',
    [CategoryType.FORMAL]: 'Formal',
  };

  const handleAddBrand = () => {
    if (!newBrand.name) return;

    const brand: Brand = {
      id: Date.now().toString(),
      name: newBrand.name,
      description: newBrand.description || '',
      website: newBrand.website,
      categories: newBrand.categories || [],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    onUpdate([...brands, brand]);
    setNewBrand({
      name: '',
      description: '',
      website: '',
      categories: [],
      isActive: true,
    });
    setIsAdding(false);
  };

  const handleEditBrand = (brand: Brand) => {
    setEditingBrand(brand);
  };

  // const handleUpdateBrand = (updatedBrand: Brand) => {
  //   onUpdate(brands.map(b => 
  //     b.id === updatedBrand.id ? { ...updatedBrand, updatedAt: new Date() } : b
  //   ));
  //   setEditingBrand(null);
  // };

  const handleDeleteBrand = (id: string) => {
    if (confirm('Are you sure you want to delete this brand?')) {
      onUpdate(brands.filter(b => b.id !== id));
    }
  };

  const handleToggleActive = (id: string) => {
    onUpdate(brands.map(b => 
      b.id === id ? { ...b, isActive: !b.isActive, updatedAt: new Date() } : b
    ));
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(date));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Brand Management</h2>
          <p className="mt-1 text-sm text-gray-600">
            Manage clothing brands and their size charts
          </p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="inline-flex items-center px-3 sm:px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span className="hidden sm:inline">Add Brand</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>

      {/* Add Brand Form */}
      {isAdding && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Brand</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Brand Name *
              </label>
              <input
                type="text"
                value={newBrand.name || ''}
                onChange={(e) => setNewBrand({ ...newBrand, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="e.g., Nike, Zara, H&M"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Website
              </label>
              <input
                type="url"
                value={newBrand.website || ''}
                onChange={(e) => setNewBrand({ ...newBrand, website: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="https://example.com"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={newBrand.description || ''}
                onChange={(e) => setNewBrand({ ...newBrand, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Brief description of this brand..."
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categories
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {Object.entries(categoryTypeLabels).map(([value, label]) => (
                  <label key={value} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={newBrand.categories?.includes(value as CategoryType) || false}
                      onChange={(e) => {
                        const categories = newBrand.categories || [];
                        if (e.target.checked) {
                          setNewBrand({ ...newBrand, categories: [...categories, value as CategoryType] });
                        } else {
                          setNewBrand({ ...newBrand, categories: categories.filter(c => c !== value) });
                        }
                      }}
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex justify-end space-x-3">
            <button
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Cancel
            </button>
            <button
              onClick={handleAddBrand}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Add Brand
            </button>
          </div>
        </div>
      )}

      {/* Brands List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {brands.map((brand) => (
          <div
            key={brand.id}
            className={`bg-white rounded-lg shadow-sm border-2 transition-all ${
              brand.isActive ? 'border-gray-200' : 'border-gray-100 opacity-60'
            }`}
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-1">{brand.name}</h3>
                  {brand.description && (
                    <p className="text-sm text-gray-600 mb-2">{brand.description}</p>
                  )}
                  <p className="text-xs text-gray-500">
                    Added {formatDate(brand.createdAt)}
                  </p>
                </div>
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleToggleActive(brand.id)}
                    className={`p-1 rounded-full ${
                      brand.isActive 
                        ? 'text-green-600 hover:bg-green-50' 
                        : 'text-gray-400 hover:bg-gray-50'
                    }`}
                    title={brand.isActive ? 'Deactivate' : 'Activate'}
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleEditBrand(brand)}
                    className="p-1 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full"
                    title="Edit"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => handleDeleteBrand(brand.id)}
                    className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full"
                    title="Delete"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>

              {brand.website && (
                <div className="mb-3">
                  <a
                    href={brand.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    Visit Website
                  </a>
                </div>
              )}

              {brand.categories.length > 0 && (
                <div>
                  <span className="text-sm font-medium text-gray-700">Categories:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {brand.categories.map((category) => (
                      <span
                        key={category}
                        className="inline-block bg-indigo-100 text-indigo-800 px-2 py-1 rounded text-xs"
                      >
                        {categoryTypeLabels[category]}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {brand.sizeChart && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <span className="text-sm font-medium text-gray-700">Size Charts:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {Object.keys(brand.sizeChart).map((category) => (
                      <span
                        key={category}
                        className="inline-block bg-green-100 text-green-800 px-2 py-1 rounded text-xs"
                      >
                        {categoryTypeLabels[category as CategoryType]} ({Object.keys(brand.sizeChart![category]).length} sizes)
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {brands.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">🏷️</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No brands yet</h3>
          <p className="text-gray-600 mb-4">Add your first brand to get started</p>
          <button
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Your First Brand
          </button>
        </div>
      )}
    </div>
  );
}
