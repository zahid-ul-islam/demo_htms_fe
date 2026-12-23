// src/hooks/useDeleteService.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../config/api';

// kind 'dynamic' → DELETE /dynamic-services/:id (per-hotel service)
// kind 'template' → DELETE /service-templates/:id (global template)
const deleteService = async ({
  id,
  kind,
}: {
  id: string;
  kind: 'dynamic' | 'template';
}) => {
  const url =
    kind === 'template' ? `/service-templates/${id}` : `/dynamic-services/${id}`;
  const response = await api.delete(url);
  return response.data;
};

export const useDeleteService = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-list'] });
      queryClient.invalidateQueries({ queryKey: ['service-templates'] });
    },
  });
};
