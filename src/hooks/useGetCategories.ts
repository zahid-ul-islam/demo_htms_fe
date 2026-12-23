import { useQuery } from '@tanstack/react-query';
import api from '../config/api';

export interface CategoryItem {
  id: string;
  name: string;
  serviceId: string;
  hotelId: string;
  images?: string[];
  kind?: "MAIN" | "SUB" | null;
  usageCount?: number;
  parentId?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface GetCategoriesBodyResponse {
  statusCode: number;
  statusMessage: string;
  data: CategoryItem[];
  total?: number;
  page?: number;
  limit?: number;
}

export interface GetCategoriesResult {
  items: CategoryItem[];
  total: number;
  page: number;
  limit: number;
}

const getCategories = async (serviceId: string | undefined, page: number, limit: number): Promise<GetCategoriesResult> => {
  const params: Record<string, string | number> = { page, limit };
  if (serviceId) {
    params.usage = "true";
    params.serviceId = serviceId;
  }
  const res = await api.get<GetCategoriesBodyResponse>('/categories', { params });
  const body = res.data || ({} as GetCategoriesBodyResponse);
  const items = body.data || [];
  // Derive total from headers or body fallbacks
  const headerTotalRaw = (res.headers && (res.headers['x-total-count'] || res.headers['x-total'] || res.headers['x-count'])) as string | number | undefined;
  const headerTotal = typeof headerTotalRaw === 'string' ? parseInt(headerTotalRaw, 10) : (typeof headerTotalRaw === 'number' ? headerTotalRaw : NaN);
  const bodyTotal = (body.total || (body as unknown as Record<string, unknown>).count) as number | undefined;
  const total = Number.isFinite(headerTotal) ? (headerTotal as number) : (typeof bodyTotal === 'number' ? bodyTotal : 0);
  return { items, total, page, limit };
};

export const useGetCategories = (serviceId?: string, page = 1, limit = 9999) => {
  return useQuery({
    enabled: !!serviceId,
    queryKey: ['categories', serviceId, page, limit],
    queryFn: () => getCategories(serviceId, page, limit),
  });
};


