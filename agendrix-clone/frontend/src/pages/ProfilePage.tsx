import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { User, Mail, Phone, Briefcase, Calendar, DollarSign } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import api from '@/services/api';
import { format } from 'date-fns';

const ProfilePage = () => {
  const user = useAuthStore((state) => state.user);
  const [activeTab, setActiveTab] = useState<'info' | 'availability' | 'timeoff'>('info');

  const { data: employee } = useQuery({
    queryKey: ['employee', user?.employee?.id],
    queryFn: async () => {
      if (!user?.employee?.id) return null;
      const response = await api.get(`/employees/${user.employee.id}`);
      return response.data;
    },
    enabled: !!user?.employee?.id,
  });

  const { data: availabilities } = useQuery({
    queryKey: ['availabilities', user?.employee?.id],
    queryFn: async () => {
      if (!user?.employee?.id) return [];
      const response = await api.get(`/employees/${user.employee.id}/availability`);
      return response.data;
    },
    enabled: !!user?.employee?.id,
  });

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="flex items-center">
          <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center">
            <User className="w-12 h-12 text-primary-600" />
          </div>
          <div className="ml-6">
            <h1 className="text-3xl font-bold">
              {employee?.firstName} {employee?.lastName}
            </h1>
            <p className="text-primary-100 mt-1">{employee?.position}</p>
            <p className="text-primary-100 text-sm mt-1">
              {employee?.department?.name || 'No Department'}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('info')}
          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
            activeTab === 'info'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Personal Info
        </button>
        <button
          onClick={() => setActiveTab('availability')}
          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
            activeTab === 'availability'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Availability
        </button>
        <button
          onClick={() => setActiveTab('timeoff')}
          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
            activeTab === 'timeoff'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Time Off Balance
        </button>
      </div>

      {/* Personal Info Tab */}
      {activeTab === 'info' && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Personal Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start">
              <Mail className="w-5 h-5 text-gray-400 mt-1 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Email</p>
                <p className="text-gray-900 mt-1">{user?.email}</p>
              </div>
            </div>

            <div className="flex items-start">
              <Phone className="w-5 h-5 text-gray-400 mt-1 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Phone</p>
                <p className="text-gray-900 mt-1">{employee?.phone || 'Not provided'}</p>
              </div>
            </div>

            <div className="flex items-start">
              <Briefcase className="w-5 h-5 text-gray-400 mt-1 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Position</p>
                <p className="text-gray-900 mt-1">{employee?.position}</p>
              </div>
            </div>

            <div className="flex items-start">
              <Calendar className="w-5 h-5 text-gray-400 mt-1 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Hire Date</p>
                <p className="text-gray-900 mt-1">
                  {employee?.hireDate
                    ? format(new Date(employee.hireDate), 'MMM d, yyyy')
                    : 'N/A'}
                </p>
              </div>
            </div>

            {employee?.hourlyRate && (
              <div className="flex items-start">
                <DollarSign className="w-5 h-5 text-gray-400 mt-1 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Hourly Rate</p>
                  <p className="text-gray-900 mt-1">${employee.hourlyRate}/hr</p>
                </div>
              </div>
            )}

            <div className="flex items-start">
              <User className="w-5 h-5 text-gray-400 mt-1 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-600">Status</p>
                <p className="text-gray-900 mt-1 capitalize">{employee?.status}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Availability Tab */}
      {activeTab === 'availability' && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Weekly Availability</h2>

          {availabilities && availabilities.length > 0 ? (
            <div className="space-y-3">
              {dayNames.map((day, index) => {
                const dayAvailability = availabilities.find(
                  (a: any) => a.dayOfWeek === index
                );

                return (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-900">{day}</p>
                    {dayAvailability ? (
                      dayAvailability.isAvailable ? (
                        <p className="text-green-600">
                          {dayAvailability.startTime} - {dayAvailability.endTime}
                        </p>
                      ) : (
                        <span className="badge-danger">Unavailable</span>
                      )
                    ) : (
                      <span className="text-gray-500">Not set</span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">No availability set</p>
          )}
        </div>
      )}

      {/* Time Off Balance Tab */}
      {activeTab === 'timeoff' && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Time Off Balances</h2>

          {employee?.timeOffBalances && employee.timeOffBalances.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {employee.timeOffBalances.map((balance: any) => (
                <div key={balance.id} className="p-6 bg-gradient-to-br from-primary-50 to-primary-100 rounded-lg">
                  <p className="text-sm font-medium text-gray-600 uppercase mb-2">
                    {balance.type}
                  </p>
                  <p className="text-3xl font-bold text-gray-900 mb-1">
                    {balance.balance - balance.used}
                    <span className="text-lg font-normal text-gray-600"> hrs</span>
                  </p>
                  <div className="flex items-center text-sm text-gray-600 mt-2">
                    <span>Used: {balance.used} hrs</span>
                    <span className="mx-2">•</span>
                    <span>Total: {balance.balance} hrs</span>
                  </div>
                  {balance.accrualRate && (
                    <p className="text-xs text-gray-500 mt-2">
                      Accrual: {balance.accrualRate} hrs/period
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">No time-off balances configured</p>
          )}
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
