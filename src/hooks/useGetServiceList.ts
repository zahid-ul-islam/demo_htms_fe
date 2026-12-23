import { useQuery } from '@tanstack/react-query';
import api from '../config/api';
import { useAuth } from '../context/AuthContext';

export interface ServiceTemplate {
  id: string;
  name: string;
  sharedMenu?:boolean;
  description: string;
  link: string;
  image: string;
}

export interface GetServiceTemplatesResponse {
  data: ServiceTemplate[];
  total: number;
}

interface GetServiceTemplatesParams {
  sortOrder?: 'asc' | 'desc';
  search?: string;
  page?: number;
  limit?: number;
}

const getServiceTemplates = async (hotelId: string, params: GetServiceTemplatesParams): Promise<GetServiceTemplatesResponse> => {
  const { data } = await api.get<GetServiceTemplatesResponse>(`/dynamic-services/hotel/${hotelId}`, { params });
  return data;
};

export const useGetServiceList = (params: GetServiceTemplatesParams, hotelIdOverride?: string) => {
  const { user } = useAuth();
  const hotelId = hotelIdOverride || user?.hotelId || '';

  return useQuery({
    queryKey: ['service-list', hotelId, params],
    queryFn: () => getServiceTemplates(hotelId, params),
    enabled: !!hotelId, // Only run query if a hotelId is available
  });
};