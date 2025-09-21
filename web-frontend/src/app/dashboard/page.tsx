'use client';

import { useAuth } from '@/hooks/useAuth';
import { useRequireAuth } from '@/hooks/useAuth';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { QuickActionCard } from '@/components/dashboard/QuickActionCard';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { SizeChart } from '@/components/dashboard/SizeChart';
import { GlobalSearch } from '@/components/search/GlobalSearch';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  useRequireAuth();
  const { user, signOut } = useAuth();
  const router = useRouter();

  // Mock data for demonstration
  const mockStats = {
    sizeEntries: 12,
    trustedCircles: 2,
    secretGiverTokens: 5,
    brands: 8,
  };

  const mockSizeData = [
    { category: 'Tops', count: 5, color: '#3B82F6' },
    { category: 'Bottoms', count: 4, color: '#10B981' },
    { category: 'Shoes', count: 2, color: '#F59E0B' },
    { category: 'Accessories', count: 1, color: '#8B5CF6' },
  ];

  const mockActivities = [
    {
      id: '1',
      type: 'size_added' as const,
      title: 'Added Nike Air Max size',
      description: 'Size 42 in Shoes category',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      icon: <span className="text-sm">👟</span>,
    },
    {
      id: '2',
      type: 'circle_created' as const,
      title: 'Created "Family" circle',
      description: 'Added 3 members to trusted circle',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
      icon: <span className="text-sm">👥</span>,
    },
    {
      id: '3',
      type: 'token_sent' as const,
      title: 'Sent Secret Giver token',
      description: 'Shared size info with friend',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      icon: <span className="text-sm">🎁</span>,
    },
  ];

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'add-size':
        router.push('/profile/sizes');
        break;
      case 'create-circle':
        router.push('/sharing/circles');
        break;
      case 'secret-giver':
        router.push('/sharing/secret-giver');
        break;
      case 'view-profile':
        router.push('/profile');
        break;
      default:
        break;
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-4 sm:py-6 space-y-4 sm:space-y-0">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">SizeVault</h1>
              <p className="text-sm sm:text-base text-gray-600">Welcome back, {user.email}</p>
            </div>
            <div className="flex items-center space-x-4">
              {/* Global Search - responsive */}
              <div className="flex-1 sm:flex-none sm:max-w-md">
                <GlobalSearch 
                  placeholder="Search sizes, brands..."
                  className="w-full"
                />
              </div>
              <button
                onClick={signOut}
                className="bg-red-600 hover:bg-red-700 text-white px-3 sm:px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Size Entries"
              value={mockStats.sizeEntries}
              icon={<span className="text-sm font-medium">S</span>}
              color="blue"
              trend={{ value: 25, isPositive: true }}
            />
            <StatsCard
              title="Trusted Circles"
              value={mockStats.trustedCircles}
              icon={<span className="text-sm font-medium">T</span>}
              color="green"
            />
            <StatsCard
              title="Secret Giver Tokens"
              value={mockStats.secretGiverTokens}
              icon={<span className="text-sm font-medium">G</span>}
              color="yellow"
            />
            <StatsCard
              title="Brands Tracked"
              value={mockStats.brands}
              icon={<span className="text-sm font-medium">B</span>}
              color="purple"
              trend={{ value: 12, isPositive: true }}
            />
          </div>

          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Quick Actions */}
            <div className="lg:col-span-1">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-4">
                <QuickActionCard
                  title="Add Size Entry"
                  description="Record a new size"
                  icon={<span className="text-xl">+</span>}
                  color="blue"
                  onClick={() => handleQuickAction('add-size')}
                />
                <QuickActionCard
                  title="Create Circle"
                  description="Start a trusted circle"
                  icon={<span className="text-xl">👥</span>}
                  color="green"
                  onClick={() => handleQuickAction('create-circle')}
                />
                <QuickActionCard
                  title="Secret Giver"
                  description="Request size info"
                  icon={<span className="text-xl">🎁</span>}
                  color="yellow"
                  onClick={() => handleQuickAction('secret-giver')}
                />
                <QuickActionCard
                  title="View Profile"
                  description="Manage your sizes"
                  icon={<span className="text-xl">📊</span>}
                  color="purple"
                  onClick={() => handleQuickAction('view-profile')}
                />
              </div>
            </div>

            {/* Right Column - Charts and Activity */}
            <div className="lg:col-span-2 space-y-8">
              <SizeChart data={mockSizeData} />
              <RecentActivity activities={mockActivities} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
