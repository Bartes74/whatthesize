'use client';

import { useState } from 'react';
import { useRequireAuth } from '@/hooks/useAuth';
import { CategoryManager } from '@/components/categories/CategoryManager';
import { BrandManager } from '@/components/brands/BrandManager';
import { SizeConversionManager } from '@/components/size-conversion/SizeConversionManager';
import { CategoryType } from '@/types';

interface Category {
  id: string;
  name: string;
  type: CategoryType;
  description: string;
  icon: string;
  color: string;
  measurements: string[];
  isActive: boolean;
}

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

export default function CategoriesPage() {
  useRequireAuth();

  const [activeTab, setActiveTab] = useState<'categories' | 'brands' | 'conversions'>('categories');

  // Mock data for categories
  const [categories, setCategories] = useState<Category[]>([
    {
      id: '1',
      name: 'T-Shirts',
      type: CategoryType.TOPS,
      description: 'Basic t-shirts and casual tops',
      icon: '👕',
      color: '#3B82F6',
      measurements: ['chest', 'sleeve', 'length'],
      isActive: true,
    },
    {
      id: '2',
      name: 'Jeans',
      type: CategoryType.BOTTOMS,
      description: 'Denim jeans and casual pants',
      icon: '👖',
      color: '#10B981',
      measurements: ['waist', 'hips', 'inseam'],
      isActive: true,
    },
    {
      id: '3',
      name: 'Sneakers',
      type: CategoryType.SHOES,
      description: 'Casual and athletic shoes',
      icon: '👟',
      color: '#F59E0B',
      measurements: ['length'],
      isActive: true,
    },
  ]);

  // Mock data for brands
  const [brands, setBrands] = useState<Brand[]>([
    {
      id: '1',
      name: 'Nike',
      description: 'Athletic and sportswear brand',
      website: 'https://nike.com',
      categories: [CategoryType.TOPS, CategoryType.BOTTOMS, CategoryType.SHOES, CategoryType.SPORT],
      isActive: true,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
    {
      id: '2',
      name: 'Zara',
      description: 'Fast fashion retailer',
      website: 'https://zara.com',
      categories: [CategoryType.TOPS, CategoryType.BOTTOMS, CategoryType.OUTERWEAR, CategoryType.ACCESSORIES],
      isActive: true,
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02'),
    },
    {
      id: '3',
      name: 'Levi\'s',
      description: 'Denim and casual wear',
      website: 'https://levi.com',
      categories: [CategoryType.BOTTOMS, CategoryType.OUTERWEAR],
      isActive: true,
      createdAt: new Date('2024-01-03'),
      updatedAt: new Date('2024-01-03'),
    },
  ]);

  // Mock data for size conversions
  const [conversions, setConversions] = useState<SizeConversion[]>([
    {
      id: '1',
      brand: 'Nike',
      category: CategoryType.TOPS,
      fromSize: 'M',
      toSize: 'L',
      measurements: {
        chest: 102,
        sleeve: 67,
        length: 72,
      },
      notes: 'Nike runs slightly small',
      isActive: true,
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-01'),
    },
    {
      id: '2',
      brand: 'Zara',
      category: CategoryType.BOTTOMS,
      fromSize: '32',
      toSize: '34',
      measurements: {
        waist: 86,
        hips: 98,
        inseam: 83,
      },
      notes: 'Zara sizes are consistent',
      isActive: true,
      createdAt: new Date('2024-01-02'),
      updatedAt: new Date('2024-01-02'),
    },
  ]);

  const brandNames = brands.map(brand => brand.name);

  const tabs = [
    { id: 'categories', name: 'Categories', icon: '📂', count: categories.length },
    { id: 'brands', name: 'Brands', icon: '🏷️', count: brands.length },
    { id: 'conversions', name: 'Size Conversions', icon: '📏', count: conversions.length },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Categories & Brands</h1>
        <p className="mt-2 text-gray-600">
          Manage clothing categories, brands, and size conversion tables
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex flex-wrap sm:flex-nowrap space-x-2 sm:space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'categories' | 'brands' | 'conversions')}
              className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                activeTab === tab.id
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="mr-1 sm:mr-2">{tab.icon}</span>
              <span className="hidden sm:inline">{tab.name}</span>
              <span className="sm:hidden">{tab.name.split(' ')[0]}</span>
              <span className="ml-1 sm:ml-2 bg-gray-100 text-gray-600 py-0.5 px-1.5 sm:px-2 rounded-full text-xs">
                {tab.count}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'categories' && (
          <CategoryManager categories={categories} onUpdate={setCategories} />
        )}
        
        {activeTab === 'brands' && (
          <BrandManager brands={brands} onUpdate={setBrands} />
        )}
        
        {activeTab === 'conversions' && (
          <SizeConversionManager 
            conversions={conversions} 
            onUpdate={setConversions}
            brands={brandNames}
          />
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center">
                <span className="text-blue-600 text-lg">📂</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Active Categories</p>
              <p className="text-2xl font-semibold text-gray-900">
                {categories.filter(c => c.isActive).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 rounded-md flex items-center justify-center">
                <span className="text-green-600 text-lg">🏷️</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Active Brands</p>
              <p className="text-2xl font-semibold text-gray-900">
                {brands.filter(b => b.isActive).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-yellow-100 rounded-md flex items-center justify-center">
                <span className="text-yellow-600 text-lg">📏</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Size Conversions</p>
              <p className="text-2xl font-semibold text-gray-900">
                {conversions.filter(c => c.isActive).length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
