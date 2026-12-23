import { useState } from "react";
import api from "../config/api";

interface CreateRoomBookingData {
  roomId: string;
  userId?: string;
  userName: string;
  userEmail?: string;
  userPhone?: string;
  checkInDate: string;
  checkOutDate: string;
  roomPrice?: number;
  numberOfNights: number;
  guestCount?: number;
  mealPlanId?: string;
  mealGuestCount?: number;
  discount?: number;
  paid?: number;
  status?: string;
  notes?: string;
}

export function useCreateRoomBooking() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createBooking = async (
    data: CreateRoomBookingData,
    onSuccess?: () => void,
  ) => {
    setLoading(true);
    setError(null);
    try {
      await api.post("/room-bookings", data);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err?.message || "Failed to create booking");
      throw err; // Re-throw to handle in component if needed
    } finally {
      setLoading(false);
    }
  };

  return { createBooking, loading, error };
}
