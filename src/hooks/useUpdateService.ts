// src/hooks/useUpdateService.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../config/api';

export interface UpdateServiceInput {
  name?: string;
  description?: string;
  link?: string;
  image?: string; // data URL; omit/undefined to keep existing image
}

// kind 'dynamic' → PUT /dynamic-services/:id (per-hotel service)
// kind 'template' → PUT /service-templates/:id (global template)
const updateService = async ({
  id,
  kind,
  payload,
}: {
  id: string;
  kind: 'dynamic' | 'template';
  payload: UpdateServiceInput;
}) => {
  const url =
    kind === 'template' ? `/service-templates/${id}` : `/dynamic-services/${id}`;
  const response = await api.put(url, payload);
  return response.data;
};

export const useUpdateService = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-list'] });
      queryClient.invalidateQueries({ queryKey: ['service-templates'] });
    },
  });
};
