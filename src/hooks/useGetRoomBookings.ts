import { useEffect, useState, useCallback } from "react";
import api from "../config/api";
import { useAuth } from "../context/AuthContext";

export interface RoomBookingRoom {
  id: string;
  name: string;
  category: string;
  status: string;
  roomCode: string;
  hotelId: string;
}

export interface RoomBooking {
  id: string;
  roomId: string;
  userId?: string;
  userName: string;
  userEmail?: string;
  userPhone?: string;
  checkInDate: string;
  checkOutDate: string;
  roomPrice: number;
  roomSubtotal: number;
  numberOfNights: number;
  guestCount: number;
  // Meal snapshot fields
  mealPlanId?: string | null;
  mealPlanName?: string | null;
  mealPlanType?: string | null;
  mealPricingType?: string | null;
  mealPrice: number;
  mealGuestCount: number;
  mealSubtotal: number;
  mealItems?: { name: string; description?: string }[] | null;
  // Totals
  subtotal: number;
  discount: number;
  total: number;
  paid: number;
  balance: number;
  status: string;
  notes?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
  room?: RoomBookingRoom;
}

interface UseGetRoomBookingsParams {
  page?: number;
  limit?: number;
  enabled?: boolean;
}

export function useGetRoomBookings({
  page = 1,
  limit = 10,
  enabled = true,
}: UseGetRoomBookingsParams = {}) {
  const { user } = useAuth();
  const [data, setData] = useState<RoomBooking[] | null>(null);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const params: any = {
        page,
        limit,
        sortOrder: "desc",
        sortBy: "createdAt",
      };
      if (user?.hotelId) params.hotelId = user.hotelId;
      // Note: Backend might not support generic search across all fields, maybe status or specific fields
      // But adding it here as placeholder if needed

      const res = await api.get("/room-bookings", { params });

      let bookings = [];
      let totalCount = 0;

      if (res.data) {
        if (Array.isArray(res.data)) {
          bookings = res.data;
          totalCount = res.data.length;
        } else if (res.data.data && Array.isArray(res.data.data)) {
          bookings = res.data.data;
          totalCount = res.data.total || bookings.length;
        }
      }

      setData(bookings);
      setTotal(totalCount);
      setTotalPages(Math.ceil(totalCount / limit));
      setError(null);
    } catch (err: any) {
      setError(err?.message || "Failed to fetch bookings");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, limit, user?.hotelId, enabled]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  return { data, loading, error, refetch: fetchBookings, total, totalPages };
}
