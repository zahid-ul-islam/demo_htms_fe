import { useState } from "react";
import api from "../config/api";

interface MealItemPayload {
  name: string;
  description?: string;
}

interface UpdateMealItemPayload {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export function useMealPlanItems() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addItem = async (
    planId: string,
    data: MealItemPayload,
    onSuccess?: () => void,
  ) => {
    setLoading(true);
    setError(null);
    try {
      await api.post(`/meal-plans/${planId}/items`, data);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err?.message || "Failed to add item");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateItem = async (
    planId: string,
    itemId: string,
    data: UpdateMealItemPayload,
    onSuccess?: () => void,
  ) => {
    setLoading(true);
    setError(null);
    try {
      await api.patch(`/meal-plans/${planId}/items/${itemId}`, data);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err?.message || "Failed to update item");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (
    planId: string,
    itemId: string,
    onSuccess?: () => void,
  ) => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/meal-plans/${planId}/items/${itemId}`);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err?.message || "Failed to remove item");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { addItem, updateItem, removeItem, loading, error };
}
