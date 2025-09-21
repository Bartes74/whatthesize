'use client';

import { useState } from 'react';
import { CategoryType } from '@/types';

interface SizeConversion {
  id: string;
  brand: string;
  category: CategoryType;
  fromSize: string;
  toSize: string;
  measurements: Record<string, number>;
  notes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface SizeConversionManagerProps {
  conversions: SizeConversion[];
  onUpdate: (conversions: SizeConversion[]) => void;
  brands: string[];
}

export function SizeConversionManager({ conversions, onUpdate, brands }: SizeConversionManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [, setEditingConversion] = useState<SizeConversion | null>(null);
  const [newConversion, setNewConversion] = useState<Partial<SizeConversion>>({
    brand: '',
    category: CategoryType.TOPS,
    fromSize: '',
    toSize: '',
    measurements: {},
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

  const availableMeasurements = [
    'chest', 'waist', 'hips', 'inseam', 'sleeve', 'length', 'shoulder', 'bust', 'thigh', 'calf'
  ];

  const handleAddConversion = () => {
    if (!newConversion.brand || !newConversion.fromSize || !newConversion.toSize) return;

    const conversion: SizeConversion = {
      id: Date.now().toString(),
      brand: newConversion.brand,
      category: newConversion.category || CategoryType.TOPS,
      fromSize: newConversion.fromSize,
      toSize: newConversion.toSize,
      measurements: newConversion.measurements || {},
      notes: newConversion.notes,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    onUpdate([...conversions, conversion]);
    setNewConversion({
      brand: '',
      category: CategoryType.TOPS,
      fromSize: '',
      toSize: '',
      measurements: {},
      isActive: true,
    });
    setIsAdding(false);
  };

  const handleEditConversion = (conversion: SizeConversion) => {
    setEditingConversion(conversion);
  };

  // const handleUpdateConversion = (updatedConversion: SizeConversion) => {
  //   onUpdate(conversions.map(c => 
  //     c.id === updatedConversion.id ? { ...updatedConversion, updatedAt: new Date() } : c
  //   ));
  //   setEditingConversion(null);
  // };

  const handleDeleteConversion = (id: string) => {
    if (confirm('Are you sure you want to delete this conversion?')) {
      onUpdate(conversions.filter(c => c.id !== id));
    }
  };

  const handleToggleActive = (id: string) => {
    onUpdate(conversions.map(c => 
      c.id === id ? { ...c, isActive: !c.isActive, updatedAt: new Date() } : c
    ));
  };

  // const formatDate = (date: Date) => {
  //   return new Intl.DateTimeFormat('en-US', {
  //     year: 'numeric',
  //     month: 'short',
  //     day: 'numeric',
  //   }).format(new Date(date));
  // };

  const groupedConversions = conversions.reduce((acc, conversion) => {
    const key = `${conversion.brand}-${conversion.category}`;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(conversion);
    return acc;
  }, {} as Record<string, SizeConversion[]>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Size Conversion Manager</h2>
          <p className="mt-1 text-sm text-gray-600">
            Manage size conversions between different brands and categories
          </p>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="inline-flex items-center px-3 sm:px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span className="hidden sm:inline">Add Conversion</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>

      {/* Add Conversion Form */}
      {isAdding && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Size Conversion</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Brand *
              </label>
              <select
                value={newConversion.brand || ''}
                onChange={(e) => setNewConversion({ ...newConversion, brand: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Select a brand</option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>{brand}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category *
              </label>
              <select
                value={newConversion.category || CategoryType.TOPS}
                onChange={(e) => setNewConversion({ ...newConversion, category: e.target.value as CategoryType })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {Object.entries(categoryTypeLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                From Size *
              </label>
              <input
                type="text"
                value={newConversion.fromSize || ''}
                onChange={(e) => setNewConversion({ ...newConversion, fromSize: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="e.g., M, 42, 10.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                To Size *
              </label>
              <input
                type="text"
                value={newConversion.toSize || ''}
                onChange={(e) => setNewConversion({ ...newConversion, toSize: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="e.g., L, 44, 11"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Measurements (cm)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {availableMeasurements.map((measurement) => (
                  <div key={measurement}>
                    <label className="block text-xs text-gray-600 mb-1 capitalize">
                      {measurement}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={newConversion.measurements?.[measurement] || ''}
                      onChange={(e) => {
                        const measurements = { ...newConversion.measurements };
                        if (e.target.value) {
                          measurements[measurement] = parseFloat(e.target.value);
                        } else {
                          delete measurements[measurement];
                        }
                        setNewConversion({ ...newConversion, measurements });
                      }}
                      className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="0"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes
              </label>
              <textarea
                value={newConversion.notes || ''}
                onChange={(e) => setNewConversion({ ...newConversion, notes: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Additional notes about this conversion..."
              />
            </div>
          </div>

          <div className="mt-4 flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3">
            <button
              onClick={() => setIsAdding(false)}
              className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Cancel
            </button>
            <button
              onClick={handleAddConversion}
              className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Add Conversion
            </button>
          </div>
        </div>
      )}

      {/* Conversions List */}
      {Object.keys(groupedConversions).length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📏</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No conversions yet</h3>
          <p className="text-gray-600 mb-4">Add your first size conversion to get started</p>
          <button
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Your First Conversion
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedConversions).map(([key, groupConversions]) => {
            const [brand, category] = key.split('-');
            return (
              <div key={key} className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">
                    {brand} - {categoryTypeLabels[category as CategoryType]}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {groupConversions.length} conversion{groupConversions.length !== 1 ? 's' : ''}
                  </p>
                </div>
                
                <div className="p-4 sm:p-6">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            From Size
                          </th>
                          <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            To Size
                          </th>
                          <th className="hidden sm:table-cell px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Measurements
                          </th>
                          <th className="hidden md:table-cell px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Notes
                          </th>
                          <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {groupConversions.map((conversion) => (
                          <tr key={conversion.id}>
                            <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {conversion.fromSize}
                            </td>
                            <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {conversion.toSize}
                            </td>
                            <td className="hidden sm:table-cell px-6 py-4 text-sm text-gray-500">
                              {Object.keys(conversion.measurements).length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {Object.entries(conversion.measurements).map(([key, value]) => (
                                    <span
                                      key={key}
                                      className="inline-block bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
                                    >
                                      {key}: {value}cm
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-gray-400">No measurements</span>
                              )}
                            </td>
                            <td className="hidden md:table-cell px-6 py-4 text-sm text-gray-500">
                              {conversion.notes || '-'}
                            </td>
                            <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                conversion.isActive 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {conversion.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center space-x-1 sm:space-x-2">
                                <button
                                  onClick={() => handleToggleActive(conversion.id)}
                                  className={`${
                                    conversion.isActive 
                                      ? 'text-green-600 hover:text-green-700' 
                                      : 'text-gray-400 hover:text-gray-600'
                                  }`}
                                  title={conversion.isActive ? 'Deactivate' : 'Activate'}
                                >
                                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                  </svg>
                                </button>
                                <button
                                  onClick={() => handleEditConversion(conversion)}
                                  className="text-indigo-600 hover:text-indigo-700"
                                  title="Edit"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                  </svg>
                                </button>
                                <button
                                  onClick={() => handleDeleteConversion(conversion.id)}
                                  className="text-red-600 hover:text-red-700"
                                  title="Delete"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
