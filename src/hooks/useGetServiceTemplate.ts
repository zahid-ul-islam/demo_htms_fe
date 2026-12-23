import { useQuery } from '@tanstack/react-query';
import  api  from '../config/api';

interface ServiceTemplate {
  id: string;
  name: string;
  description: string;
  link: string;
  image: string;
}

interface GetServiceTemplatesResponse {
  data: ServiceTemplate[];
  total: number;
}

interface GetServiceTemplatesParams {
  sortOrder?: 'asc' | 'desc';
  search?: string;
  page?: number;
  limit?: number;
}

const getServiceTemplates = async (params: GetServiceTemplatesParams): Promise<GetServiceTemplatesResponse> => {
  const { data } = await api.get<GetServiceTemplatesResponse>('/service-templates', { params });
  return data;
};

export const useGetServiceTemplateList = (params: GetServiceTemplatesParams) => {
  return useQuery({
    queryKey: ['service-list', params],
    queryFn: () => getServiceTemplates(params),
  });
};