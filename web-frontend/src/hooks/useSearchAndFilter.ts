import { useState, useMemo, useCallback } from 'react';
import { FilterOptions } from '@/components/search/AdvancedFilters';
import { CategoryType } from '@/types';

interface SearchableItem {
  id: string;
  name?: string;
  title?: string;
  brand?: string;
  category?: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
  [key: string]: unknown;
}

interface UseSearchAndFilterOptions<T extends SearchableItem> {
  items: T[];
  searchFields?: (keyof T)[];
  filterFields?: {
    [K in keyof T]?: {
      type: 'exact' | 'includes' | 'range' | 'dateRange';
      values?: unknown[];
    };
  };
}

export function useSearchAndFilter<T extends SearchableItem>({
  items,
  searchFields = ['name', 'title', 'description'],
}: UseSearchAndFilterOptions<T>) {
  const [filters, setFilters] = useState<FilterOptions>({
    search: '',
    categories: [],
    brands: [],
    dateRange: { start: '', end: '' },
    sizeRange: { min: 0, max: 100 },
    sortBy: 'newest',
    sortOrder: 'desc',
  });

  const handleFiltersChange = useCallback((newFilters: FilterOptions) => {
    setFilters(newFilters);
  }, []);

  const filteredAndSortedItems = useMemo(() => {
    let filtered = [...items];

    // Apply search filter
    if (filters.search.trim()) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(item => {
        return searchFields.some(field => {
          const value = item[field];
          if (typeof value === 'string') {
            return value.toLowerCase().includes(searchTerm);
          }
          return false;
        });
      });
    }

    // Apply category filter
    if (filters.categories.length > 0) {
      filtered = filtered.filter(item => {
        if (item.category) {
          return filters.categories.includes(item.category as CategoryType);
        }
        return false;
      });
    }

    // Apply brand filter
    if (filters.brands.length > 0) {
      filtered = filtered.filter(item => {
        if (item.brand) {
          return filters.brands.includes(item.brand);
        }
        return false;
      });
    }

    // Apply date range filter
    if (filters.dateRange.start || filters.dateRange.end) {
      filtered = filtered.filter(item => {
        if (!item.createdAt) return false;
        
        const itemDate = new Date(item.createdAt);
        const startDate = filters.dateRange.start ? new Date(filters.dateRange.start) : null;
        const endDate = filters.dateRange.end ? new Date(filters.dateRange.end) : null;

        if (startDate && itemDate < startDate) return false;
        if (endDate && itemDate > endDate) return false;
        
        return true;
      });
    }

    // Apply size range filter
    if (filters.sizeRange.min > 0 || filters.sizeRange.max < 100) {
      filtered = filtered.filter(item => {
        // This would need to be customized based on the item structure
        // For now, we'll assume there's a size field
        if (item.size) {
          const size = parseFloat(item.size);
          return size >= filters.sizeRange.min && size <= filters.sizeRange.max;
        }
        return false;
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (filters.sortBy) {
        case 'newest':
        case 'oldest':
          const aDate = new Date(a.createdAt || 0);
          const bDate = new Date(b.createdAt || 0);
          comparison = aDate.getTime() - bDate.getTime();
          break;
        case 'name':
          const aName = (a.name || a.title || '').toLowerCase();
          const bName = (b.name || b.title || '').toLowerCase();
          comparison = aName.localeCompare(bName);
          break;
        case 'category':
          const aCategory = (a.category || '').toLowerCase();
          const bCategory = (b.category || '').toLowerCase();
          comparison = aCategory.localeCompare(bCategory);
          break;
        case 'brand':
          const aBrand = (a.brand || '').toLowerCase();
          const bBrand = (b.brand || '').toLowerCase();
          comparison = aBrand.localeCompare(bBrand);
          break;
        default:
          comparison = 0;
      }

      // Apply sort order
      if (filters.sortOrder === 'desc') {
        comparison = -comparison;
      }

      return comparison;
    });

    return filtered;
  }, [items, filters, searchFields]);

  const clearFilters = useCallback(() => {
    setFilters({
      search: '',
      categories: [],
      brands: [],
      dateRange: { start: '', end: '' },
      sizeRange: { min: 0, max: 100 },
      sortBy: 'newest',
      sortOrder: 'desc',
    });
  }, []);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.search.trim() !== '' ||
      filters.categories.length > 0 ||
      filters.brands.length > 0 ||
      filters.dateRange.start !== '' ||
      filters.dateRange.end !== '' ||
      filters.sizeRange.min > 0 ||
      filters.sizeRange.max < 100
    );
  }, [filters]);

  const getFilterStats = useCallback(() => {
    return {
      total: items.length,
      filtered: filteredAndSortedItems.length,
      hasActiveFilters,
    };
  }, [items.length, filteredAndSortedItems.length, hasActiveFilters]);

  return {
    filters,
    filteredItems: filteredAndSortedItems,
    handleFiltersChange,
    clearFilters,
    hasActiveFilters,
    getFilterStats,
  };
}
