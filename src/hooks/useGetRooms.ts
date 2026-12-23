import { useEffect, useState, useCallback } from "react";
import api from "../config/api";
import { useAuth } from "../context/AuthContext";

export interface Room {
  id: string;
  roomCode: string;
  name: string;
  category?: string;
  status: string;
  hotelId?: string;
  initialPrice: number;
  createdAt: string;
  updatedAt: string;
}

interface UseGetRoomsParams {
  page?: number;
  limit?: number;
  search?: string;
  enabled?: boolean;
}

export function useGetRooms({
  page = 1,
  limit = 10,
  search = "",
  enabled = true,
}: UseGetRoomsParams = {}) {
  const { user } = useAuth();
  const [data, setData] = useState<Room[] | null>(null);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRooms = useCallback(async () => {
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
      if (search) params.search = search;

      const res = await api.get("/rooms", { params });

      let rooms = [];
      let totalCount = 0;

      if (res.data) {
        if (Array.isArray(res.data)) {
          rooms = res.data;
          totalCount = res.data.length; // Basic length, might not be total if paginated by backend without metadata
        } else if (res.data.data && Array.isArray(res.data.data)) {
          rooms = res.data.data;
          totalCount = res.data.total || rooms.length;
        }
      }

      setData(rooms);
      setTotal(totalCount);
      setTotalPages(Math.ceil(totalCount / limit));
      setError(null);
    } catch (err: any) {
      setError(err?.message || "Failed to fetch rooms");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, user?.hotelId, enabled]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  return { data, loading, error, refetch: fetchRooms, total, totalPages };
}
