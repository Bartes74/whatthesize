'use client';

interface SizeData {
  category: string;
  count: number;
  color: string;
}

interface SizeChartProps {
  data: SizeData[];
}

export function SizeChart({ data }: SizeChartProps) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  
  if (total === 0) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Size Distribution</h3>
        <div className="text-center py-8">
          <div className="text-gray-400 text-4xl mb-2">📊</div>
          <p className="text-gray-500">No size data yet</p>
          <p className="text-sm text-gray-400">Add some size entries to see your distribution</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Size Distribution</h3>
      <div className="space-y-3">
        {data.map((item, index) => {
          const percentage = (item.count / total) * 100;
          return (
            <div key={index} className="flex items-center">
              <div className="flex-1">
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700">{item.category}</span>
                  <span className="text-gray-500">{item.count} items</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex justify-between text-sm text-gray-500">
          <span>Total entries</span>
          <span className="font-medium">{total}</span>
        </div>
      </div>
    </div>
  );
}
