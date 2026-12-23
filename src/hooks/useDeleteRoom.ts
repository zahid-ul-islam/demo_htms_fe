import { useState } from 'react';
import api from '../config/api';

export function useDeleteRoom() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deleteRoom = async (
    roomId: string,
    onSuccess?: () => void
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      await api.delete(`/rooms/${roomId}`);
      if (onSuccess) onSuccess();
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete room';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return { deleteRoom, isLoading, error };
}
