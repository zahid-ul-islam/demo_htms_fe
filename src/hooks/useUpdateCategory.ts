import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../config/api';

export interface UpdateCategoryInput {
  name?: string;
  images?: string[];
}

const updateCategory = async ({
  id,
  payload,
}: {
  id: string;
  payload: UpdateCategoryInput;
}) => {
  const response = await api.patch(`/categories/${id}`, payload);
  return response.data;
};

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateCategory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
};
