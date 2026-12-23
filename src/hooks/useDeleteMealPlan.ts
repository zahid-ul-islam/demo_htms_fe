import { useState } from "react";
import api from "../config/api";

export function useDeleteMealPlan() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const deleteMealPlan = async (id: string, onSuccess?: () => void) => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/meal-plans/${id}`);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err?.message || "Failed to delete meal plan");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { deleteMealPlan, loading, error };
}
