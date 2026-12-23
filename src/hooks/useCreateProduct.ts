import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../config/api';

interface Product {
  name: string;
  description: string;
  price: number;
  subcategoryIds?: string[];
  images: string[];
  serviceId: string;
  hotelId: string;
  categoryId: string;
}

const createProduct = async (product: Product) => {
  const { data } = await api.post('/products', product);
  return data;
};

export const useCreateProduct = () => {
  const client = useQueryClient();
  return useMutation({
    onSuccess: () =>
      Promise.all(
        ['categories', 'products'].map((key) =>
          client.invalidateQueries({ queryKey: [key] }),
        ),
      ),
    mutationFn: createProduct,
  });
};
