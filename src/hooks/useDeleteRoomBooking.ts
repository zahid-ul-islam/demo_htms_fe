import { useState } from "react";
import api from "../config/api";

export function useDeleteRoomBooking() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deleteBooking = async (id: string, onSuccess?: () => void) => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/room-bookings/${id}`);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err?.message || "Failed to delete booking");
    } finally {
      setLoading(false);
    }
  };

  return { deleteBooking, loading, error };
}
