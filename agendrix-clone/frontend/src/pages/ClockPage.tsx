import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Clock, PlayCircle, StopCircle } from 'lucide-react';
import api from '@/services/api';
import toast from 'react-hot-toast';
import { format, differenceInHours, differenceInMinutes } from 'date-fns';

const ClockPage = () => {
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState('');

  const { data: clockStatus, isLoading } = useQuery({
    queryKey: ['clock-status'],
    queryFn: async () => {
      const response = await api.get('/clock/status');
      return response.data;
    },
  });

  const { data: recentEntries } = useQuery({
    queryKey: ['clock-entries'],
    queryFn: async () => {
      const response = await api.get('/clock/entries');
      return response.data;
    },
  });

  const clockInMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/clock/in', { notes });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Clocked in successfully!');
      queryClient.invalidateQueries({ queryKey: ['clock-status'] });
      queryClient.invalidateQueries({ queryKey: ['clock-entries'] });
      setNotes('');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to clock in');
    },
  });

  const clockOutMutation = useMutation({
    mutationFn: async (breakMinutes: number) => {
      const response = await api.post('/clock/out', { breakMinutes, notes });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Clocked out successfully!');
      queryClient.invalidateQueries({ queryKey: ['clock-status'] });
      queryClient.invalidateQueries({ queryKey: ['clock-entries'] });
      setNotes('');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to clock out');
    },
  });

  const getTimeDifference = (start: string) => {
    const now = new Date();
    const startDate = new Date(start);
    const hours = differenceInHours(now, startDate);
    const minutes = differenceInMinutes(now, startDate) % 60;
    return `${hours}h ${minutes}m`;
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Status Card */}
      <div className="card">
        <div className="text-center py-8">
          <div
            className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 ${
              clockStatus?.isClockedIn ? 'bg-green-100' : 'bg-gray-100'
            }`}
          >
            <Clock
              className={`w-12 h-12 ${
                clockStatus?.isClockedIn ? 'text-green-600' : 'text-gray-400'
              }`}
            />
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {clockStatus?.isClockedIn ? 'Currently Clocked In' : 'Not Clocked In'}
          </h2>

          {clockStatus?.isClockedIn && clockStatus?.entry && (
            <div className="mb-6">
              <p className="text-gray-600">
                Started at {format(new Date(clockStatus.entry.clockIn), 'h:mm a')}
              </p>
              <p className="text-2xl font-bold text-primary-600 mt-2">
                {getTimeDifference(clockStatus.entry.clockIn)}
              </p>
            </div>
          )}

          <div className="max-w-md mx-auto space-y-4">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add notes (optional)"
              className="input"
              rows={3}
            />

            {clockStatus?.isClockedIn ? (
              <button
                onClick={() => clockOutMutation.mutate(30)}
                disabled={clockOutMutation.isPending}
                className="btn-danger w-full flex items-center justify-center py-4 text-lg"
              >
                <StopCircle className="w-6 h-6 mr-2" />
                {clockOutMutation.isPending ? 'Clocking Out...' : 'Clock Out'}
              </button>
            ) : (
              <button
                onClick={() => clockInMutation.mutate()}
                disabled={clockInMutation.isPending}
                className="btn-primary w-full flex items-center justify-center py-4 text-lg"
              >
                <PlayCircle className="w-6 h-6 mr-2" />
                {clockInMutation.isPending ? 'Clocking In...' : 'Clock In'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Recent Entries */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Entries</h3>

        {recentEntries && recentEntries.length > 0 ? (
          <div className="space-y-3">
            {recentEntries.slice(0, 10).map((entry: any) => {
              const duration = entry.clockOut
                ? differenceInHours(new Date(entry.clockOut), new Date(entry.clockIn))
                : 0;

              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {format(new Date(entry.clockIn), 'EEEE, MMM d, yyyy')}
                    </p>
                    <p className="text-sm text-gray-600">
                      {format(new Date(entry.clockIn), 'h:mm a')}
                      {entry.clockOut && ` - ${format(new Date(entry.clockOut), 'h:mm a')}`}
                    </p>
                  </div>
                  <div className="text-right">
                    {entry.clockOut ? (
                      <>
                        <p className="font-medium text-gray-900">{duration.toFixed(1)} hours</p>
                        {entry.approved ? (
                          <span className="badge-success text-xs">Approved</span>
                        ) : (
                          <span className="badge-warning text-xs">Pending</span>
                        )}
                      </>
                    ) : (
                      <span className="badge-info text-xs">In Progress</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-center text-gray-500 py-8">No clock entries yet</p>
        )}
      </div>
    </div>
  );
};

export default ClockPage;
