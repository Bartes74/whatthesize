'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { CategoryType } from '@/types';

const sizeEntrySchema = z.object({
  category: z.nativeEnum(CategoryType, {
    required_error: 'Please select a category',
  }),
  brand: z.string().min(1, 'Brand is required').max(100, 'Brand name too long'),
  size: z.string().min(1, 'Size is required').max(50, 'Size too long'),
  measurements: z.object({
    chest: z.number().min(0).optional(),
    waist: z.number().min(0).optional(),
    hips: z.number().min(0).optional(),
    inseam: z.number().min(0).optional(),
    sleeve: z.number().min(0).optional(),
    length: z.number().min(0).optional(),
  }).optional(),
  notes: z.string().max(500, 'Notes too long').optional(),
  fit: z.enum(['tight', 'regular', 'loose']).optional(),
  color: z.string().max(50, 'Color name too long').optional(),
  material: z.string().max(100, 'Material name too long').optional(),
});

type SizeEntryFormInputs = z.infer<typeof sizeEntrySchema>;

interface SizeEntryFormProps {
  onSubmit: (data: SizeEntryFormInputs) => void;
  initialData?: Partial<SizeEntryFormInputs>;
  isLoading?: boolean;
  submitLabel?: string;
}

export function SizeEntryForm({ 
  onSubmit, 
  initialData, 
  isLoading = false, 
  submitLabel = 'Add Size Entry' 
}: SizeEntryFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<SizeEntryFormInputs>({
    resolver: zodResolver(sizeEntrySchema),
    defaultValues: initialData || {
      category: CategoryType.SHIRTS,
      measurements: {},
    },
  });

  const selectedCategory = watch('category');

  const categoryLabels = {
    [CategoryType.SHIRTS]: 'Shirts',
    [CategoryType.PANTS]: 'Pants',
    [CategoryType.DRESSES]: 'Dresses',
    [CategoryType.SHOES]: 'Shoes',
    [CategoryType.UNDERWEAR]: 'Underwear',
    [CategoryType.ACCESSORIES]: 'Accessories',
    [CategoryType.CUSTOM]: 'Custom',
  };

  const getRelevantMeasurements = (category: CategoryType) => {
    switch (category) {
      case CategoryType.SHIRTS:
        return ['chest', 'sleeve', 'length'];
      case CategoryType.PANTS:
        return ['waist', 'hips', 'inseam'];
      case CategoryType.DRESSES:
        return ['chest', 'waist', 'length'];
      case CategoryType.SHOES:
        return ['length'];
      case CategoryType.UNDERWEAR:
        return ['waist', 'chest'];
      case CategoryType.ACCESSORIES:
        return ['length', 'width'];
      case CategoryType.CUSTOM:
        return ['length', 'width', 'height'];
      default:
        return [];
    }
  };

  const relevantMeasurements = selectedCategory ? getRelevantMeasurements(selectedCategory) : [];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Category */}
      <div>
        <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
          Category *
        </label>
        <select
          id="category"
          {...register('category')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        >
          <option value="">Select a category</option>
          {Object.entries(categoryLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {errors.category && (
          <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
        )}
      </div>

      {/* Brand */}
      <div>
        <label htmlFor="brand" className="block text-sm font-medium text-gray-700 mb-2">
          Brand *
        </label>
        <input
          type="text"
          id="brand"
          {...register('brand')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="e.g., Nike, Zara, H&M"
        />
        {errors.brand && (
          <p className="mt-1 text-sm text-red-600">{errors.brand.message}</p>
        )}
      </div>

      {/* Size */}
      <div>
        <label htmlFor="size" className="block text-sm font-medium text-gray-700 mb-2">
          Size *
        </label>
        <input
          type="text"
          id="size"
          {...register('size')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="e.g., M, 42, 10.5"
        />
        {errors.size && (
          <p className="mt-1 text-sm text-red-600">{errors.size.message}</p>
        )}
      </div>

      {/* Measurements */}
      {relevantMeasurements.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Measurements (cm)
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {relevantMeasurements.map((measurement) => (
              <div key={measurement}>
                <label htmlFor={measurement} className="block text-xs text-gray-600 mb-1 capitalize">
                  {measurement}
                </label>
                <input
                  type="number"
                  id={measurement}
                  step="0.1"
                  {...register(`measurements.${measurement as keyof typeof sizeEntrySchema.shape.measurements.shape}`, {
                    valueAsNumber: true,
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="0"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Additional Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Fit */}
        <div>
          <label htmlFor="fit" className="block text-sm font-medium text-gray-700 mb-2">
            Fit
          </label>
          <select
            id="fit"
            {...register('fit')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">Select fit</option>
            <option value="tight">Tight</option>
            <option value="regular">Regular</option>
            <option value="loose">Loose</option>
          </select>
        </div>

        {/* Color */}
        <div>
          <label htmlFor="color" className="block text-sm font-medium text-gray-700 mb-2">
            Color
          </label>
          <input
            type="text"
            id="color"
            {...register('color')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="e.g., Black, Navy Blue"
          />
        </div>
      </div>

      {/* Material */}
      <div>
        <label htmlFor="material" className="block text-sm font-medium text-gray-700 mb-2">
          Material
        </label>
        <input
          type="text"
          id="material"
          {...register('material')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="e.g., Cotton, Polyester, Leather"
        />
      </div>

      {/* Notes */}
      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
          Notes
        </label>
        <textarea
          id="notes"
          rows={3}
          {...register('notes')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          placeholder="Additional notes about this size entry..."
        />
        {errors.notes && (
          <p className="mt-1 text-sm text-red-600">{errors.notes.message}</p>
        )}
      </div>

      {/* Submit Button */}
      <div className="flex justify-end space-x-3">
        <button
          type="button"
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
