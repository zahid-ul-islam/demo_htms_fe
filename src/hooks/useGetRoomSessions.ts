import { useEffect, useState, useCallback } from "react";
import api from "../config/api";
import { useAuth } from "../context/AuthContext";

export interface RoomInfo {
  id: string;
  roomCode: string;
  name: string;
  category: string;
  status: string;
  hotelId: string;
  createdAt: string;
  updatedAt: string;
}

export interface RoomSession {
  id: string;
  roomId: string;
  hotelId?: string;
  createdBy?: string;
  status: "pending" | "active" | "paused" | "ended" | "rejected";
  acceptedBy?: string;
  startedAt?: string;
  pausedAt?: string;
  resumedAt?: string;
  endedAt?: string;
  createdAt: string;
  updatedAt: string;
  room?: RoomInfo;
}

interface UseGetRoomSessionsParams {
  page?: number;
  limit?: number;
  status?: string;
  enabled?: boolean;
}

export function useGetRoomSessions({
  page = 1,
  limit = 10,
  status = "",
  enabled = true,
}: UseGetRoomSessionsParams = {}) {
  const { user } = useAuth();
  const [data, setData] = useState<RoomSession[] | null>(null);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSessions = useCallback(async () => {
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
      if (status) params.status = status;

      const res = await api.get("/room-sessions", { params });

      let sessions = [];
      let totalCount = 0;

      if (res.data) {
        if (Array.isArray(res.data)) {
          sessions = res.data;
          totalCount = res.data.length;
        } else if (res.data.data && Array.isArray(res.data.data)) {
          sessions = res.data.data;
          totalCount = res.data.total || sessions.length;
        }
      }

      setData(sessions);
      setTotal(totalCount);
      setTotalPages(Math.ceil(totalCount / limit));
      setError(null);
    } catch (err: any) {
      setError(err?.message || "Failed to fetch sessions");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, limit, status, user?.hotelId, enabled]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  return { data, loading, error, refetch: fetchSessions, total, totalPages };
}
