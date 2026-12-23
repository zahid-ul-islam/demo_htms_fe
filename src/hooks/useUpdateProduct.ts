import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../config/api';

export interface UpdateProductInput {
  name?: string;
  description?: string;
  price?: number;
  subcategoryIds?:string[];
  categoryId?:string;
  images?: string[];
}

const updateProduct = async ({
  id,
  payload,
}: {
  id: string;
  payload: UpdateProductInput;
}) => {
  const response = await api.put(`/products/${id}`, payload);
  return response.data;
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
};
