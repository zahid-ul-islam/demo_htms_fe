// src/utils/apiError.ts
import { AxiosError } from 'axios';

const FRIENDLY_STATUS_MESSAGES: Record<number, string> = {
  413: 'Images are too large. Please use smaller images (total under 15 MB after compression).',
  400: 'Invalid data submitted. Please check the form fields.',
  404: 'The item you are editing no longer exists. Refresh and try again.',
  500: 'Server error. Please try again or contact the administrator.',
};

export function extractApiErrorMessage(err: unknown): string {
  const axiosErr = err as AxiosError<{ error?: string; message?: string }>;
  const status = axiosErr?.response?.status;
  const backendMessage =
    axiosErr?.response?.data?.error || axiosErr?.response?.data?.message;

  // Show backend message for all non-413 errors that have one
  if (backendMessage && status !== 413) return backendMessage;

  // Use friendly message for known HTTP status codes
  if (status && FRIENDLY_STATUS_MESSAGES[status]) {
    return FRIENDLY_STATUS_MESSAGES[status];
  }

  // Network-level error (backend unreachable)
  if (axiosErr?.code === 'ERR_NETWORK') {
    return 'Cannot reach the server. Check your connection.';
  }

  // Fallback to the axios message or a generic string
  return axiosErr?.message || 'Something went wrong. Please try again.';
}
