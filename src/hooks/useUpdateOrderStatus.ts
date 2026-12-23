import { useState } from 'react';
import api from '../config/api';

export type OrderStatus = 'pending' | 'received' | 'in_progress' | 'done' | 'cancelled';

export const ORDER_STATUSES: { value: OrderStatus; label: string; step: number }[] = [
  { step: 1, value: 'pending',     label: 'Pending' },
  { step: 2, value: 'received',    label: 'Received' },
  { step: 3, value: 'in_progress', label: 'In Progress' },
  { step: 4, value: 'done',        label: 'Done' },
];

/** Statuses that can be cancelled */
export const CANCELLABLE_STATUSES: OrderStatus[] = ['pending', 'received', 'in_progress'];

export function useCancelOrder() {
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [error, setCancelError] = useState<string | null>(null);

  const cancelOrder = async (orderId: string, onSuccess?: () => void) => {
    setCancellingId(orderId);
    setCancelError(null);
    try {
      await api.patch(`/orders/${orderId}/cancel`);
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to cancel order';
      setCancelError(msg);
    } finally {
      setCancellingId(null);
    }
  };

  return { cancelOrder, cancellingId, error };
}

export function useUpdateOrderStatus() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const updateOrder = async (
    orderId: string,
    status: OrderStatus,
    onSuccess?: () => void
  ) => {
    setIsLoading(true);
    setUpdatingId(orderId);
    setError(null);
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update order status';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
      setUpdatingId(null);
    }
  };

  return { updateOrder, isLoading, error, updatingId };
}
