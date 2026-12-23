import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetServiceList } from '../../hooks/useGetServiceList';
import type { ServiceTemplate } from '../../hooks/useGetServiceList';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../config/api';
import { toast } from 'react-toastify';

const HotelAssignedServicesPage: React.FC = () => {
  const { hotelId } = useParams<{ hotelId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState<ServiceTemplate | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data, isLoading, isError } = useGetServiceList({ limit: 1000, page: 1, sortOrder: 'asc' }, hotelId);

  const deleteMutation = useMutation({
    mutationFn: async (serviceId: string) => {
      await api.delete(`/dynamic-services/${serviceId}`);
    },
    onSuccess: () => {
      toast.success('Service deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['service-list', hotelId] });
    },
    onError: () => {
      toast.error('Failed to delete service');
    }
  });

  const handleDeleteClick = (svc: ServiceTemplate) => {
    if (!svc?.id) return;
    setServiceToDelete(svc);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!serviceToDelete?.id) return;
    setDeletingId(serviceToDelete.id);
    try {
      await deleteMutation.mutateAsync(serviceToDelete.id);
      setConfirmOpen(false);
      setServiceToDelete(null);
    } finally {
      setDeletingId(null);
    }
  };

  if (!hotelId) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4 text-red-800">Hotel is missing from the URL.</div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[40vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4 text-red-800">Failed to load assigned services.</div>
      </div>
    );
  }

  const services: ServiceTemplate[] = data?.data || [];

  return (
    <div className="p-4 sm:p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Assigned Services</h1>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
        >
          Back
        </button>
      </div>

      {services.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-md p-8 text-center">
          <div className="text-gray-600">No services assigned to this hotel.</div>
        </div>
      ) : (
        <>
          {/* Mobile: Cards */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {services.map((svc) => (
              <div key={svc.id} className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4">
                  <div className="text-base font-semibold text-gray-900">{svc.name || 'Unnamed Service'}</div>
                  <div className="mt-1 text-sm text-gray-700 truncate">{svc.description || '-'}</div>
                </div>
                <div className="px-4 pb-4">
                  <button
                    onClick={() => handleDeleteClick(svc)}
                    className="w-full px-3 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 disabled:bg-gray-300"
                    disabled={deletingId === svc.id}
                  >
                    {deletingId === svc.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: Table */}
          <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden hidden md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {services.map((svc) => (
                    <tr key={svc.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{svc.name || 'Unnamed Service'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-700 max-w-[40ch] truncate">{svc.description || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleDeleteClick(svc)}
                          className="px-3 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 disabled:bg-gray-300"
                          disabled={deletingId === svc.id}
                        >
                          {deletingId === svc.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {confirmOpen && serviceToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Delete Service</h2>
            </div>
            <div className="p-6">
              <p className="text-gray-700">Are you sure you want to delete <span className="font-semibold">{serviceToDelete?.name || 'this service'}</span>? This action cannot be undone.</p>
            </div>
            <div className="p-6 flex gap-3 border-t border-gray-200">
              <button
                onClick={() => { setConfirmOpen(false); setServiceToDelete(null); }}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                disabled={deleteMutation.isPending}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-300"
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HotelAssignedServicesPage;