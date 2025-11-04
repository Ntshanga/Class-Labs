import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Clock, FileText, TrendingUp } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import api from '@/services/api';
import { format, addDays } from 'date-fns';

const DashboardPage = () => {
  const user = useAuthStore((state) => state.user);

  // Fetch upcoming shifts
  const { data: upcomingShifts } = useQuery({
    queryKey: ['my-schedule'],
    queryFn: async () => {
      const today = new Date();
      const nextWeek = addDays(today, 7);
      const response = await api.get('/schedules/my-schedule', {
        params: {
          startDate: today.toISOString(),
          endDate: nextWeek.toISOString(),
        },
      });
      return response.data;
    },
  });

  // Fetch pending requests
  const { data: pendingRequests } = useQuery({
    queryKey: ['pending-requests'],
    queryFn: async () => {
      const response = await api.get('/requests', {
        params: { status: 'PENDING' },
      });
      return response.data;
    },
  });

  // Fetch clock status
  const { data: clockStatus } = useQuery({
    queryKey: ['clock-status'],
    queryFn: async () => {
      const response = await api.get('/clock/status');
      return response.data;
    },
  });

  const stats = [
    {
      name: 'Upcoming Shifts',
      value: upcomingShifts?.length || 0,
      icon: Calendar,
      color: 'bg-blue-500',
    },
    {
      name: 'Pending Requests',
      value: pendingRequests?.length || 0,
      icon: FileText,
      color: 'bg-yellow-500',
    },
    {
      name: 'Clock Status',
      value: clockStatus?.isClockedIn ? 'Clocked In' : 'Clocked Out',
      icon: Clock,
      color: clockStatus?.isClockedIn ? 'bg-green-500' : 'bg-gray-500',
    },
    {
      name: 'Hours This Week',
      value: '32.5',
      icon: TrendingUp,
      color: 'bg-purple-500',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="card bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {user?.employee?.firstName}!
        </h1>
        <p className="text-primary-100">
          Here's what's happening with your schedule today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="card">
              <div className="flex items-center">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Upcoming Shifts */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Upcoming Shifts</h2>
          <a href="/schedules" className="text-sm text-primary-600 hover:text-primary-700">
            View all
          </a>
        </div>

        {upcomingShifts && upcomingShifts.length > 0 ? (
          <div className="space-y-4">
            {upcomingShifts.slice(0, 5).map((shift: any) => (
              <div
                key={shift.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-primary-600" />
                  </div>
                  <div className="ml-4">
                    <p className="font-medium text-gray-900">{shift.position}</p>
                    <p className="text-sm text-gray-600">
                      {format(new Date(shift.date), 'EEEE, MMM d')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">
                    {format(new Date(shift.startTime), 'h:mm a')} -{' '}
                    {format(new Date(shift.endTime), 'h:mm a')}
                  </p>
                  <p className="text-sm text-gray-600">
                    {Math.round(
                      (new Date(shift.endTime).getTime() -
                        new Date(shift.startTime).getTime()) /
                        (1000 * 60 * 60)
                    )}{' '}
                    hours
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 py-8">No upcoming shifts scheduled</p>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <a
          href="/clock"
          className="card hover:shadow-lg transition-shadow cursor-pointer"
        >
          <Clock className="w-8 h-8 text-primary-600 mb-3" />
          <h3 className="font-semibold text-gray-900 mb-1">Clock In/Out</h3>
          <p className="text-sm text-gray-600">
            {clockStatus?.isClockedIn
              ? 'Clock out from your shift'
              : 'Start your shift now'}
          </p>
        </a>

        <a
          href="/requests"
          className="card hover:shadow-lg transition-shadow cursor-pointer"
        >
          <FileText className="w-8 h-8 text-primary-600 mb-3" />
          <h3 className="font-semibold text-gray-900 mb-1">Request Time Off</h3>
          <p className="text-sm text-gray-600">Submit a time-off request</p>
        </a>

        <a
          href="/schedules"
          className="card hover:shadow-lg transition-shadow cursor-pointer"
        >
          <Calendar className="w-8 h-8 text-primary-600 mb-3" />
          <h3 className="font-semibold text-gray-900 mb-1">View Schedule</h3>
          <p className="text-sm text-gray-600">See your full schedule</p>
        </a>
      </div>
    </div>
  );
};

export default DashboardPage;
