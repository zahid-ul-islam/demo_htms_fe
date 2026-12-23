import { useState } from 'react';
import api from '../config/api';

export function useUpdateRoom() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateRoom = async (
    roomId: string,
    data: { name?: string; category?: string; status?: string; initialPrice?: number },
    onSuccess?: () => void
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      await api.patch(`/rooms/${roomId}`, data);
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update room';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return { updateRoom, isLoading, error };
}
