import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CategoryItem } from './useGetCategories';
import api from '../config/api';

export interface CreateCategoryInput {
  name: string;
  serviceId: string;
  hotelId: string;
  images?: string[];
  kind?: 'MAIN' | 'SUB';
  parentId?: string;
}

const createCategory = async (payload: CreateCategoryInput) => {
  const response = await api.post<{ data: CategoryItem }>(
    '/categories',
    payload,
  );
  return response.data;
};

export const useCreateCategory = () => {
  const client = useQueryClient();
  return useMutation({
    onSuccess: () =>
      Promise.all(
        ['categories', 'products'].map((key) =>
          client.invalidateQueries({ queryKey: [key] }),
        ),
      ),
    mutationFn: createCategory,
  });
};
