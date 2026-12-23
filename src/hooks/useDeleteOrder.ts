import { useState } from 'react';
import api from '../config/api';

export function useDeleteOrder() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const deleteOrder = async (
    orderId: string,
    onSuccess?: () => void
  ) => {
    setIsLoading(true);
    setDeletingId(orderId);
    setError(null);
    try {
      await api.delete(`/orders/${orderId}`);
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete order';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
      setDeletingId(null);
    }
  };

  return { deleteOrder, isLoading, error, deletingId };
}
