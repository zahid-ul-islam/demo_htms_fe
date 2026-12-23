import { useState } from "react";
import api from "../config/api";

export function useManageRoomSession() {
  const [managingLoading, setManagingLoading] = useState<string | null>(null); // Stores the ID of the session being managed
  const [manageError, setManageError] = useState<string | null>(null);

  const startSession = async (sessionId: string, onSuccess?: () => void) => {
    setManagingLoading(sessionId);
    setManageError(null);
    try {
      await api.post(`/room-sessions/${sessionId}/start`);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setManageError(err?.message || "Failed to start session");
      console.error(err);
    } finally {
      setManagingLoading(null);
    }
  };

  const pauseSession = async (sessionId: string, onSuccess?: () => void) => {
    setManagingLoading(sessionId);
    setManageError(null);
    try {
      await api.post(`/room-sessions/${sessionId}/pause`);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setManageError(err?.message || "Failed to pause session");
      console.error(err);
    } finally {
      setManagingLoading(null);
    }
  };

  const resumeSession = async (sessionId: string, onSuccess?: () => void) => {
    setManagingLoading(sessionId);
    setManageError(null);
    try {
      await api.post(`/room-sessions/${sessionId}/resume`);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setManageError(err?.message || "Failed to resume session");
      console.error(err);
    } finally {
      setManagingLoading(null);
    }
  };

  const endSession = async (sessionId: string, onSuccess?: () => void) => {
    setManagingLoading(sessionId);
    setManageError(null);
    try {
      await api.post(`/room-sessions/${sessionId}/end`);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setManageError(err?.message || "Failed to end session");
      console.error(err);
    } finally {
      setManagingLoading(null);
    }
  };

  const rejectSession = async (sessionId: string, onSuccess?: () => void) => {
    setManagingLoading(sessionId);
    setManageError(null);
    try {
      await api.delete(`/room-sessions/${sessionId}`);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setManageError(err?.message || "Failed to reject session");
      console.error(err);
    } finally {
      setManagingLoading(null);
    }
  };

  return {
    startSession,
    pauseSession,
    resumeSession,
    endSession,
    rejectSession,
    managingLoading,
    manageError,
  };
}
