import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Plus, Check, X } from 'lucide-react';
import api from '@/services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { useAuthStore } from '@/store/authStore';
import { Role, RequestType, RequestStatus } from '@/types';

const RequestsPage = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const isManager = user?.role === Role.ADMIN || user?.role === Role.MANAGER;

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    type: RequestType.TIME_OFF,
    startDate: '',
    endDate: '',
    reason: '',
    notes: '',
  });

  const { data: requests, isLoading } = useQuery({
    queryKey: ['requests'],
    queryFn: async () => {
      const response = await api.get('/requests');
      return response.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await api.post('/requests', data);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Request submitted successfully!');
      queryClient.invalidateQueries({ queryKey: ['requests'] });
      setShowCreateModal(false);
      setFormData({
        type: RequestType.TIME_OFF,
        startDate: '',
        endDate: '',
        reason: '',
        notes: '',
      });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to submit request');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, notes }: { id: string; status: string; notes?: string }) => {
      const response = await api.put(`/requests/${id}/status`, {
        status,
        reviewNotes: notes,
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Request updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['requests'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to update request');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const getStatusColor = (status: RequestStatus) => {
    switch (status) {
      case RequestStatus.APPROVED:
        return 'badge-success';
      case RequestStatus.DENIED:
        return 'badge-danger';
      default:
        return 'badge-warning';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Requests</h1>
          <p className="text-gray-600 mt-1">Manage time-off and schedule requests</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary flex items-center"
        >
          <Plus className="w-5 h-5 mr-2" />
          New Request
        </button>
      </div>

      {/* Requests List */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      ) : requests && requests.length > 0 ? (
        <div className="space-y-4">
          {requests.map((request: any) => (
            <div key={request.id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex items-start flex-1">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-primary-600" />
                  </div>
                  <div className="ml-4 flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {request.type.replace('_', ' ')}
                      </h3>
                      <span className={getStatusColor(request.status)}>
                        {request.status}
                      </span>
                    </div>

                    {isManager && request.employee && (
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Employee:</strong> {request.employee.firstName}{' '}
                        {request.employee.lastName}
                      </p>
                    )}

                    <p className="text-sm text-gray-600 mb-2">
                      <strong>Period:</strong>{' '}
                      {format(new Date(request.startDate), 'MMM d, yyyy')}
                      {request.endDate &&
                        ` - ${format(new Date(request.endDate), 'MMM d, yyyy')}`}
                    </p>

                    {request.reason && (
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Reason:</strong> {request.reason}
                      </p>
                    )}

                    {request.notes && (
                      <p className="text-sm text-gray-600">
                        <strong>Notes:</strong> {request.notes}
                      </p>
                    )}

                    {request.reviewNotes && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">
                          <strong>Review Notes:</strong> {request.reviewNotes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {isManager && request.status === RequestStatus.PENDING && (
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() =>
                        updateStatusMutation.mutate({ id: request.id, status: 'APPROVED' })
                      }
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                      title="Approve"
                    >
                      <Check className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() =>
                        updateStatusMutation.mutate({ id: request.id, status: 'DENIED' })
                      }
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      title="Deny"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No requests found</h3>
          <p className="text-gray-600 mb-6">Submit your first request to get started</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary inline-flex items-center"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Request
          </button>
        </div>
      )}

      {/* Create Request Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">New Request</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Request Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value as RequestType })
                  }
                  className="input"
                  required
                >
                  <option value={RequestType.TIME_OFF}>Time Off</option>
                  <option value={RequestType.SHIFT_SWAP}>Shift Swap</option>
                  <option value={RequestType.AVAILABILITY}>Availability Change</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date
                </label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date (optional)
                </label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason
                </label>
                <input
                  type="text"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="input"
                  placeholder="Brief reason for request"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (optional)
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="input"
                  rows={3}
                  placeholder="Additional details"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="flex-1 btn-primary"
                >
                  {createMutation.isPending ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestsPage;
