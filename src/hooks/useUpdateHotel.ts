import { useMutation } from '@tanstack/react-query';
import api from '../config/api';

export interface UpdateHotelPayload {
  name?: string;
  address?: string;
  ownerId?: string;
  hotelDetailsId?: string;
}

export interface UpdateHotelResponse {
  id: string;
  name: string;
  address: string;
  ownerId: string;
  hotelDetailsId: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse {
  statusCode: number;
  statusMessage: string;
  data: UpdateHotelResponse;
}

const updateHotel = async ({ id, payload }: { id: string; payload: UpdateHotelPayload }): Promise<UpdateHotelResponse> => {
  const response = await api.put<ApiResponse>(`/hotels/${id}`, payload);
  return response.data.data; // Extract the nested data
};

export const useUpdateHotel = () => {
  return useMutation({
    mutationFn: updateHotel,
  });
};