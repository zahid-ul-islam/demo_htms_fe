import { useMutation } from '@tanstack/react-query';
import api from '../config/api';

export interface CreateHotelPayload {
  name: string;
  address: string;
  ownerId: string;
  hotelDetailsId?: string | null;
}

export interface CreateHotelResponse {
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
  data: CreateHotelResponse;
}

const createHotel = async (payload: CreateHotelPayload): Promise<CreateHotelResponse> => {
  const response = await api.post<ApiResponse>('/hotels', payload);
  return response.data.data; // Extract the nested data
};

export const useCreateHotel = () => {
  return useMutation({
    mutationFn: createHotel,
  });
};