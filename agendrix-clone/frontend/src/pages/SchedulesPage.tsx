import { useQuery } from '@tanstack/react-query';
import { Calendar, Plus } from 'lucide-react';
import api from '@/services/api';
import { format } from 'date-fns';
import { useAuthStore } from '@/store/authStore';
import { Role } from '@/types';

const SchedulesPage = () => {
  const user = useAuthStore((state) => state.user);
  const isManager = user?.role === Role.ADMIN || user?.role === Role.MANAGER;

  const { data: schedules, isLoading } = useQuery({
    queryKey: ['schedules'],
    queryFn: async () => {
      const response = await api.get('/schedules');
      return response.data;
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Schedules</h1>
          <p className="text-gray-600 mt-1">View and manage work schedules</p>
        </div>
        {isManager && (
          <button className="btn-primary flex items-center">
            <Plus className="w-5 h-5 mr-2" />
            Create Schedule
          </button>
        )}
      </div>

      {/* Schedules List */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      ) : schedules && schedules.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {schedules.map((schedule: any) => (
            <div key={schedule.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-primary-600" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {schedule.name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {schedule.department?.name || 'All Departments'}
                    </p>
                  </div>
                </div>
                {schedule.published ? (
                  <span className="badge-success">Published</span>
                ) : (
                  <span className="badge-warning">Draft</span>
                )}
              </div>

              <div className="space-y-2 mb-4">
                <p className="text-sm text-gray-600">
                  <strong>Period:</strong>{' '}
                  {format(new Date(schedule.startDate), 'MMM d')} -{' '}
                  {format(new Date(schedule.endDate), 'MMM d, yyyy')}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Total Shifts:</strong> {schedule.shifts?.length || 0}
                </p>
              </div>

              {schedule.notes && (
                <p className="text-sm text-gray-600 mb-4">{schedule.notes}</p>
              )}

              <button className="w-full btn-secondary text-sm">
                View Details
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No schedules found
          </h3>
          <p className="text-gray-600 mb-6">
            {isManager
              ? 'Create your first schedule to get started'
              : 'No schedules have been published yet'}
          </p>
          {isManager && (
            <button className="btn-primary inline-flex items-center">
              <Plus className="w-5 h-5 mr-2" />
              Create Schedule
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default SchedulesPage;
