interface QuickActionCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick: () => void;
  color: 'blue' | 'green' | 'yellow' | 'purple';
}

export function QuickActionCard({ title, description, icon, onClick, color }: QuickActionCardProps) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600 hover:bg-blue-200',
    green: 'bg-green-100 text-green-600 hover:bg-green-200',
    yellow: 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200',
    purple: 'bg-purple-100 text-purple-600 hover:bg-purple-200',
  };

  return (
    <button 
      onClick={onClick}
      className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-all duration-200 transform hover:-translate-y-1 w-full text-left"
    >
      <div className="text-center">
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3 ${colorClasses[color]}`}>
          {icon}
        </div>
        <h3 className="text-sm font-medium text-gray-900">{title}</h3>
        <p className="text-xs text-gray-500 mt-1">{description}</p>
      </div>
    </button>
  );
}
