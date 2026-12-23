import { useMutation } from '@tanstack/react-query';
import api from '../config/api';

export interface AssignServiceTemplatePayload {
  hotelId: string;
  serviceTemplateId: string;
}

export interface AssignServiceTemplateResponse {
  id: string;
  hotelId: string;
  serviceTemplateId: string;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse {
  statusCode: number;
  statusMessage: string;
  data: AssignServiceTemplateResponse;
}

const assignServiceTemplate = async (payload: AssignServiceTemplatePayload): Promise<AssignServiceTemplateResponse> => {
  const response = await api.post<ApiResponse>('/dynamic-services', payload);
  return response.data.data || response.data; // Handle both nested and direct response formats
};

export const useAssignServiceTemplate = () => {
  return useMutation({
    mutationFn: assignServiceTemplate,
    onSuccess: (data) => {
      console.log('Service template assigned successfully:', data);
    },
    onError: (error) => {
      console.error('Error assigning service template:', error);
    },
  });
};