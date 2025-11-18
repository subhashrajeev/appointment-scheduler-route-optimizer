'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, MapPin, Users, TrendingUp, LogOut, Route } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DashboardClient({ user, profile }: any) {
  const router = useRouter();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
  });
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/appointments');
      const data = await response.json();

      if (data.success) {
        setAppointments(data.data || []);

        const stats = {
          total: data.data?.length || 0,
          pending: data.data?.filter((a: any) => a.status === 'requested').length || 0,
          confirmed: data.data?.filter((a: any) => a.status === 'confirmed').length || 0,
          completed: data.data?.filter((a: any) => a.status === 'completed').length || 0,
        };
        setStats(stats);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">IVR INTERIORS Scheduler</h1>
            <p className="text-sm text-gray-600">Welcome, {profile?.name || user.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Appointments"
            value={stats.total}
            icon={<Calendar className="w-6 h-6" />}
            color="bg-blue-500"
          />
          <StatsCard
            title="Pending Requests"
            value={stats.pending}
            icon={<TrendingUp className="w-6 h-6" />}
            color="bg-yellow-500"
          />
          <StatsCard
            title="Confirmed"
            value={stats.confirmed}
            icon={<Users className="w-6 h-6" />}
            color="bg-green-500"
          />
          <StatsCard
            title="Completed"
            value={stats.completed}
            icon={<MapPin className="w-6 h-6" />}
            color="bg-purple-500"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <button
            onClick={() => router.push('/dashboard/appointments')}
            className="p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border-2 border-transparent hover:border-blue-500"
          >
            <Calendar className="w-8 h-8 text-blue-600 mb-3" />
            <h3 className="font-semibold text-gray-900 mb-1">View Calendar</h3>
            <p className="text-sm text-gray-600">Manage appointments</p>
          </button>

          <button
            onClick={() => router.push('/dashboard/routes')}
            className="p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border-2 border-transparent hover:border-green-500"
          >
            <Route className="w-8 h-8 text-green-600 mb-3" />
            <h3 className="font-semibold text-gray-900 mb-1">Optimize Routes</h3>
            <p className="text-sm text-gray-600">Plan daily visits</p>
          </button>

          <button
            onClick={() => router.push('/field')}
            className="p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border-2 border-transparent hover:border-purple-500"
          >
            <MapPin className="w-8 h-8 text-purple-600 mb-3" />
            <h3 className="font-semibold text-gray-900 mb-1">Field View</h3>
            <p className="text-sm text-gray-600">Mobile interface</p>
          </button>
        </div>

        {/* Recent Appointments */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Recent Appointments</h2>
          </div>

          {isLoading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto" />
              <p className="mt-4 text-gray-600">Loading appointments...</p>
            </div>
          ) : appointments.length === 0 ? (
            <div className="p-12 text-center">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No appointments yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {appointments.slice(0, 5).map((apt: any) => (
                <div key={apt.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{apt.client_name}</h3>
                      <p className="text-sm text-gray-600 mt-1">{apt.address_text}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                        <span>{apt.preferred_date}</span>
                        <span>{apt.preferred_time_window}</span>
                        <span className="capitalize">{apt.project_type.replace('_', ' ')}</span>
                      </div>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        apt.status === 'confirmed'
                          ? 'bg-green-100 text-green-800'
                          : apt.status === 'requested'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {apt.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function StatsCard({ title, value, icon, color }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-sm p-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`${color} p-3 rounded-lg text-white`}>{icon}</div>
      </div>
    </motion.div>
  );
}
