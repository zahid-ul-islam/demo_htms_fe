import { useQuery } from '@tanstack/react-query';
import api from '../config/api';

export interface ProductItem {
  id: string;
  name: string;
  description: string;
  price: number;
  subcategoryIds:string[];
  images: string[];
  serviceId: string;
  hotelId: string;
  categoryId: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetProductsResponse {
  statusCode: number;
  statusMessage: string;
  data: ProductItem[];
}

interface GetProductsParams {
  categoryId: string | undefined;
  serviceId: string | undefined;
  page?: number;
  limit?: number;
}

const getProducts = async ({ categoryId, serviceId, page = 1, limit = 5000 }: GetProductsParams): Promise<GetProductsResponse> => {
  if (!categoryId || !serviceId) {
    // This case should ideally be prevented by the `enabled` flag in useQuery,
    // but as a safeguard, we can return an empty data structure or throw an error.
    // For now, returning an empty data array.
    return { statusCode: 200, statusMessage: 'OK', data: [] };
  }
  const response = await api.get(`/products?categoryId=${categoryId}&serviceId=${serviceId}&page=${page}&limit=${limit}`);
  return response.data;
};

export const useGetProducts = (categoryId: string, serviceId: string) => {
  return useQuery<GetProductsResponse, Error>({
    queryKey: ['products', categoryId, serviceId],
    queryFn: () => getProducts({ categoryId, serviceId }),
    enabled: !!(categoryId && serviceId),
  });
};