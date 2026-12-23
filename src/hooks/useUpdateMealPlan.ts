import { useState } from "react";
import api from "../config/api";

interface UpdateMealPlanData {
  name?: string;
  description?: string;
  type?: string;
  pricingType?: string;
  price?: number;
  isActive?: boolean;
}

export function useUpdateMealPlan() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateMealPlan = async (
    id: string,
    data: UpdateMealPlanData,
    onSuccess?: () => void,
  ) => {
    setLoading(true);
    setError(null);
    try {
      await api.patch(`/meal-plans/${id}`, data);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err?.message || "Failed to update meal plan");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { updateMealPlan, loading, error };
}
