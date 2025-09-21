'use client';

import { useState } from 'react';
import { useRequireAuth } from '@/hooks/useAuth';
import { SizeEntryForm } from '@/components/forms/SizeEntryForm';
import { SizeEntryCard } from '@/components/sizes/SizeEntryCard';
import { AdvancedFilters } from '@/components/search/AdvancedFilters';
import { SortControls, SORT_OPTIONS } from '@/components/search/SortControls';
import { useSearchAndFilter } from '@/hooks/useSearchAndFilter';
import { SizeEntry, CategoryType } from '@/types';

export default function SizesPage() {
  useRequireAuth();
  
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingEntry, setEditingEntry] = useState<SizeEntry | null>(null);

  // Mock data - w rzeczywistej aplikacji będzie z API
  const [sizeEntries, setSizeEntries] = useState<SizeEntry[]>([
    {
      id: '1',
      userId: 'user1',
      category: CategoryType.SHIRTS,
      brand: 'Nike',
      size: 'M',
      measurements: {
        chest: 100,
        sleeve: 65,
        length: 70,
      },
      metadata: {
        fit: 'regular',
        color: 'Black',
        material: 'Polyester',
      },
      notes: 'Perfect fit for workouts',
      encrypted: false,
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15'),
    },
    {
      id: '2',
      userId: 'user1',
      category: CategoryType.PANTS,
      brand: 'Levi\'s',
      size: '32',
      measurements: {
        waist: 84,
        hips: 96,
        inseam: 81,
      },
      metadata: {
        fit: 'regular',
        color: 'Blue',
        material: 'Denim',
      },
      notes: 'Classic fit jeans',
      encrypted: false,
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-10'),
    },
    {
      id: '3',
      userId: 'user1',
      category: CategoryType.SHOES,
      brand: 'Adidas',
      size: '42',
      measurements: {
        length: 28,
      },
      metadata: {
        fit: 'regular',
        color: 'White',
        material: 'Mesh',
      },
      notes: 'Running shoes',
      encrypted: false,
      createdAt: new Date('2024-01-05'),
      updatedAt: new Date('2024-01-05'),
    },
  ]);

  // Setup search and filter
  const {
    filters,
    filteredItems,
    handleFiltersChange,
    hasActiveFilters,
    getFilterStats,
  } = useSearchAndFilter({
    items: sizeEntries,
    searchFields: ['brand', 'size', 'notes'],
  });

  const availableCategories = Object.values(CategoryType);
  const availableBrands = Array.from(new Set(sizeEntries.map(entry => entry.brand)));

  const handleAddSize = (data: {
    category: CategoryType;
    brand: string;
    size: string;
    measurements?: Record<string, number>;
    fit?: string;
    color?: string;
    material?: string;
    notes?: string;
  }) => {
    const newEntry: SizeEntry = {
      id: Date.now().toString(),
      userId: 'user1',
      category: data.category,
      brand: data.brand,
      size: data.size,
      measurements: data.measurements,
      metadata: {
        fit: data.fit,
        color: data.color,
        material: data.material,
      },
      notes: data.notes,
      encrypted: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setSizeEntries(prev => [newEntry, ...prev]);
    setIsAddingNew(false);
  };

  const handleEditSize = (data: {
    category: CategoryType;
    brand: string;
    size: string;
    measurements?: Record<string, number>;
    fit?: string;
    color?: string;
    material?: string;
    notes?: string;
  }) => {
    if (!editingEntry) return;

    const updatedEntry: SizeEntry = {
      ...editingEntry,
      category: data.category,
      brand: data.brand,
      size: data.size,
      measurements: data.measurements,
      metadata: {
        fit: data.fit,
        color: data.color,
        material: data.material,
      },
      notes: data.notes,
      updatedAt: new Date(),
    };

    setSizeEntries(prev => 
      prev.map(entry => entry.id === editingEntry.id ? updatedEntry : entry)
    );
    setEditingEntry(null);
  };

  const handleDeleteSize = (id: string) => {
    if (confirm('Are you sure you want to delete this size entry?')) {
      setSizeEntries(prev => prev.filter(entry => entry.id !== id));
    }
  };

  const handleEdit = (entry: SizeEntry) => {
    setEditingEntry(entry);
  };

  const handleCancel = () => {
    setIsAddingNew(false);
    setEditingEntry(null);
  };

  const stats = getFilterStats();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Size Management</h1>
              <p className="mt-2 text-gray-600">
                Manage your clothing sizes and measurements across different brands
              </p>
            </div>
            <button
              onClick={() => setIsAddingNew(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Size Entry
            </button>
          </div>
        </div>

        {/* Add/Edit Form Modal */}
        {(isAddingNew || editingEntry) && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  {isAddingNew ? 'Add New Size Entry' : 'Edit Size Entry'}
                </h3>
                <SizeEntryForm
                  onSubmit={isAddingNew ? handleAddSize : handleEditSize}
                  initialData={editingEntry ? {
                    category: editingEntry.category,
                    brand: editingEntry.brand,
                    size: editingEntry.size,
                    measurements: editingEntry.measurements,
                    fit: editingEntry.metadata?.fit,
                    color: editingEntry.metadata?.color,
                    material: editingEntry.metadata?.material,
                    notes: editingEntry.notes,
                  } : undefined}
                  submitLabel={isAddingNew ? 'Add Size Entry' : 'Update Size Entry'}
                />
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={handleCancel}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="space-y-4">
          <AdvancedFilters
            onFiltersChange={handleFiltersChange}
            initialFilters={filters}
            availableCategories={availableCategories}
            availableBrands={availableBrands}
            showDateRange={true}
          />
          
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              Showing {stats.filtered} of {stats.total} entries
              {hasActiveFilters && (
                <span className="ml-2 text-indigo-600">
                  (filtered)
                </span>
              )}
            </div>
            <SortControls
              options={SORT_OPTIONS.sizes}
              currentSort={filters.sortBy}
              currentDirection={filters.sortOrder}
              onSortChange={(sort, direction) => 
                handleFiltersChange({ ...filters, sortBy: sort as 'newest' | 'oldest' | 'name' | 'category' | 'brand', sortOrder: direction })
              }
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">{sizeEntries.length}</div>
            <div className="text-sm text-gray-600">Total Entries</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">
              {new Set(sizeEntries.map(e => e.brand)).size}
            </div>
            <div className="text-sm text-gray-600">Brands</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">
              {new Set(sizeEntries.map(e => e.category)).size}
            </div>
            <div className="text-sm text-gray-600">Categories</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">{filteredItems.length}</div>
            <div className="text-sm text-gray-600">Filtered Results</div>
          </div>
        </div>

        {/* Size Entries List */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">👕</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No size entries found</h3>
            <p className="text-gray-600 mb-4">
              {sizeEntries.length === 0 
                ? "Get started by adding your first size entry"
                : "Try adjusting your filters to see more results"
              }
            </p>
            {sizeEntries.length === 0 && (
              <button
                onClick={() => setIsAddingNew(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Your First Size Entry
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((entry) => (
              <SizeEntryCard
                key={entry.id}
                sizeEntry={entry}
                onEdit={handleEdit}
                onDelete={handleDeleteSize}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
