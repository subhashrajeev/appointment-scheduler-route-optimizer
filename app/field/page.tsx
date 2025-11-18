import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Calendar, MapPin, CheckCircle } from 'lucide-react';

export default async function FieldPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single();

  // Get today's date
  const today = new Date().toISOString().split('T')[0];

  // Fetch today's appointments
  const { data: appointments } = await supabase
    .from('appointments')
    .select('*')
    .eq('assigned_staff_id', user.id)
    .eq('preferred_date', today)
    .eq('status', 'confirmed')
    .order('preferred_time_window');

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-xl font-bold text-gray-900">Field Staff View</h1>
          <p className="text-sm text-gray-600">{profile?.name}</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Today&apos;s Schedule</h2>
            <span className="text-sm text-gray-600">{today}</span>
          </div>

          {!appointments || appointments.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No appointments scheduled for today</p>
            </div>
          ) : (
            <div className="space-y-4">
              {appointments.map((apt: any, index: number) => (
                <div
                  key={apt.id}
                  className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
                        {index + 1}
                      </div>
                      <h3 className="font-semibold text-gray-900">{apt.client_name}</h3>
                    </div>
                    <span className="text-sm text-gray-600">{apt.preferred_time_window}</span>
                  </div>

                  <div className="ml-10 space-y-2">
                    <div className="flex items-start gap-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span>{apt.address_text}, {apt.area}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
                        {apt.project_type.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-gray-500">
                        {apt.duration_minutes || 60} mins
                      </span>
                    </div>

                    {apt.notes && (
                      <p className="text-sm text-gray-600 italic">{apt.notes}</p>
                    )}

                    <div className="flex gap-2 mt-4">
                      <button className="flex-1 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 flex items-center justify-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        Mark Complete
                      </button>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          apt.address_text + ', ' + apt.area
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
                      >
                        Navigate
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="text-center text-sm text-gray-500">
          <p>Pull to refresh for updates</p>
        </div>
      </main>
    </div>
  );
}
