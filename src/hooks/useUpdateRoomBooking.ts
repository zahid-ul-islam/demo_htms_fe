import { useState } from "react";
import api from "../config/api";

export function useUpdateRoomBooking() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateBooking = async (
    id: string,
    data: any,
    onSuccess?: () => void,
  ) => {
    setLoading(true);
    setError(null);
    try {
      await api.patch(`/room-bookings/${id}`, data);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err?.message || "Failed to update booking");
    } finally {
      setLoading(false);
    }
  };

  return { updateBooking, loading, error };
}
