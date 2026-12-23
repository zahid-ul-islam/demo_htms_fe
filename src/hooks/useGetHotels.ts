import { useQuery } from '@tanstack/react-query';
import api from '../config/api';

export interface HotelDetails {
  id: string;
  logo: string; // base64 string
  address: string;
  email: string;
  contact: string;
  level: string;
  colorPalate: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
}

export interface Hotel {
  id: string;
  name: string;
  address: string;
  rating: number;
  ownerId: string;
  hotelDetailsId: string;
  createdAt: string;
  updatedAt: string;
  hotelDetails: HotelDetails;
}

export interface GetHotelsResponse {
  hotels: Hotel[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
}

// API returns a single hotel object, not a paginated response
interface ApiResponse {
  statusCode: number;
  statusMessage: string;
  data: Hotel[]; // Array of hotel objects
}

interface GetHotelsParams {
  limit?: number;
  page?: number;
}

const getHotels = async ({ limit = 20, page = 1 }: GetHotelsParams): Promise<GetHotelsResponse> => {
  const response = await api.get<ApiResponse>(`/hotels?limit=${limit}&page=${page}`);
  
  const hotels = response.data.data || [];
  
  return {
    hotels: hotels,
    totalCount: hotels.length,
    currentPage: 1,
    totalPages: 1
  };
};

export const useGetHotels = (params: GetHotelsParams = {}) => {
  return useQuery({
    queryKey: ['hotels', params],
    queryFn: () => getHotels(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};