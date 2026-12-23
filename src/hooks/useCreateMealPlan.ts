import { useState } from "react";
import api from "../config/api";
import { useAuth } from "../context/AuthContext";

interface MealItemInput {
  name: string;
  description?: string;
}

interface CreateMealPlanData {
  name: string;
  price: number;
  description?: string;
  type?: string;
  pricingType?: string;
  items?: MealItemInput[];
}

export function useCreateMealPlan() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createMealPlan = async (
    data: CreateMealPlanData,
    onSuccess?: (plan: any) => void,
  ) => {
    setLoading(true);
    setError(null);
    try {
      const payload = { ...data, hotelId: user?.hotelId };
      const res = await api.post("/meal-plans", payload);
      if (onSuccess) onSuccess(res.data?.data ?? res.data);
    } catch (err: any) {
      setError(err?.message || "Failed to create meal plan");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createMealPlan, loading, error };
}
