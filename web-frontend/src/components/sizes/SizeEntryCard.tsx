'use client';

import { SizeEntry, CategoryType } from '@/types';
import { useState } from 'react';

interface SizeEntryCardProps {
  sizeEntry: SizeEntry;
  onEdit?: (sizeEntry: SizeEntry) => void;
  onDelete?: (id: string) => void;
  showActions?: boolean;
}

export function SizeEntryCard({ 
  sizeEntry, 
  onEdit, 
  onDelete, 
  showActions = true 
}: SizeEntryCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const categoryLabels = {
    [CategoryType.SHIRTS]: 'Shirts',
    [CategoryType.PANTS]: 'Pants',
    [CategoryType.DRESSES]: 'Dresses',
    [CategoryType.SHOES]: 'Shoes',
    [CategoryType.UNDERWEAR]: 'Underwear',
    [CategoryType.ACCESSORIES]: 'Accessories',
    [CategoryType.CUSTOM]: 'Custom',
  };

  const categoryColors = {
    [CategoryType.SHIRTS]: 'bg-blue-100 text-blue-800',
    [CategoryType.PANTS]: 'bg-green-100 text-green-800',
    [CategoryType.DRESSES]: 'bg-pink-100 text-pink-800',
    [CategoryType.SHOES]: 'bg-yellow-100 text-yellow-800',
    [CategoryType.UNDERWEAR]: 'bg-gray-100 text-gray-800',
    [CategoryType.ACCESSORIES]: 'bg-purple-100 text-purple-800',
    [CategoryType.CUSTOM]: 'bg-indigo-100 text-indigo-800',
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(date));
  };

  const formatMeasurements = (measurements: SizeEntry['measurements']) => {
    if (!measurements) return null;
    
    const entries = Object.entries(measurements).filter(([, value]) => value !== undefined);
    if (entries.length === 0) return null;

    return entries.map(([key, value]) => (
      <span key={key} className="inline-block bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs mr-1 mb-1">
        {key}: {value}cm
      </span>
    ));
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${categoryColors[sizeEntry.category]}`}>
                {categoryLabels[sizeEntry.category]}
              </span>
              <span className="text-sm text-gray-500">
                {formatDate(sizeEntry.createdAt)}
              </span>
            </div>
            
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {sizeEntry.brand}
            </h3>
            
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <span className="font-medium">Size: {sizeEntry.size}</span>
              {sizeEntry.fit && (
                <span className="capitalize">Fit: {sizeEntry.fit}</span>
              )}
              {sizeEntry.color && (
                <span>Color: {sizeEntry.color}</span>
              )}
            </div>
          </div>

          {showActions && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onEdit?.(sizeEntry)}
                className="p-2 text-gray-400 hover:text-indigo-600 transition-colors"
                title="Edit"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                onClick={() => onDelete?.(sizeEntry.id)}
                className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                title="Delete"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* Measurements */}
        {sizeEntry.measurements && (
          <div className="mt-3">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              <span>Measurements</span>
              <svg 
                className={`w-4 h-4 ml-1 transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            {isExpanded && (
              <div className="mt-2">
                {formatMeasurements(sizeEntry.measurements)}
              </div>
            )}
          </div>
        )}

        {/* Additional Info */}
        {(sizeEntry.material || sizeEntry.notes) && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            {sizeEntry.material && (
              <p className="text-sm text-gray-600 mb-1">
                <span className="font-medium">Material:</span> {sizeEntry.material}
              </p>
            )}
            {sizeEntry.notes && (
              <p className="text-sm text-gray-600">
                <span className="font-medium">Notes:</span> {sizeEntry.notes}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
