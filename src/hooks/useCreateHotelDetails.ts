import { useMutation } from '@tanstack/react-query';
import api from '../config/api';

export interface CreateHotelDetailsPayload {
  logo: string; // base64 string
  address: string;
  email: string;
  contact: string;
  level: string;
  colorPalate: Record<string, string>; // object of colors
}

export interface CreateHotelDetailsResponse {
  id: string;
  logo: string;
  address: string;
  email: string;
  contact: string;
  level: string;
  colorPalate: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse {
  statusCode: number;
  statusMessage: string;
  data: CreateHotelDetailsResponse;
}

const createHotelDetails = async (payload: CreateHotelDetailsPayload): Promise<CreateHotelDetailsResponse> => {
  const response = await api.post<ApiResponse>('/hotel-details', payload);
  return response.data.data; // Extract the nested data
};

export const useCreateHotelDetails = () => {
  return useMutation({
    mutationFn: createHotelDetails,
  });
};