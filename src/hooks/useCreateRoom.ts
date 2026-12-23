import { useState } from "react";
import api from "../config/api";
import { useAuth } from "../context/AuthContext";

interface CreateRoomData {
  name: string;
  password: string;
  initialPrice: number;
  category?: string;
  status?: string;
  hotelId?: string;
}

export function useCreateRoom() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createRoom = async (
    data: Omit<CreateRoomData, "hotelId">,
    onSuccess?: () => void,
  ) => {
    setLoading(true);
    setError(null);
    try {
      const payload: CreateRoomData = {
        ...data,
        hotelId: user?.hotelId || undefined,
      };

      await api.post("/rooms", payload);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err?.message || "Failed to create room");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createRoom, loading, error };
}
