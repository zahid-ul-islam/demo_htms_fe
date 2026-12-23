import { useEffect, useState, useCallback } from "react";
import api from "../config/api";
import { useAuth } from "../context/AuthContext";

export interface MealItem {
  id: string;
  mealPlanId: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MealPlan {
  id: string;
  hotelId: string;
  name: string;
  description?: string;
  type: "package" | "buffet" | string;
  pricingType: "per_booking" | "per_night" | "per_guest" | "per_guest_per_night" | string;
  price: number;
  isActive: boolean;
  items: MealItem[];
  createdAt: string;
  updatedAt: string;
}

interface UseGetMealPlansParams {
  isActive?: boolean;
  type?: string;
  search?: string;
  page?: number;
  limit?: number;
  enabled?: boolean;
}

export function useGetMealPlans({
  isActive,
  type,
  search,
  page = 1,
  limit = 100,
  enabled = true,
}: UseGetMealPlansParams = {}) {
  const { user } = useAuth();
  const [data, setData] = useState<MealPlan[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPlans = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const params: Record<string, any> = { page, limit };
      if (user?.hotelId) params.hotelId = user.hotelId;
      if (isActive !== undefined) params.isActive = isActive;
      if (type) params.type = type;
      if (search) params.search = search;

      const res = await api.get("/meal-plans", { params });

      let plans: MealPlan[] = [];
      if (res.data) {
        if (Array.isArray(res.data)) plans = res.data;
        else if (res.data.data && Array.isArray(res.data.data)) plans = res.data.data;
      }
      setData(plans);
      setError(null);
    } catch (err: any) {
      setError(err?.message || "Failed to fetch meal plans");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [user?.hotelId, isActive, type, search, page, limit, enabled]);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  return { data, loading, error, refetch: fetchPlans };
}
