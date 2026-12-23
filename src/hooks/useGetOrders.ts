import { useEffect, useState, useRef, useCallback } from "react";
import api, { BASE_URL } from "../config/api";
import { useAuth } from "../context/AuthContext";
import { FullOrder as Order } from "../components/common/OrderTable";
import { io } from "socket.io-client";

interface UseGetOrdersParams {
  page?: number;
  limit?: number;
  pollInterval?: number;
  enabled?: boolean;
  status?: string;
}

export function useGetOrders({
  page = 1,
  limit = 5,
  pollInterval = 0,
  enabled = true,
  status,
}: UseGetOrdersParams = {}) {
  const { user } = useAuth();
  const [data, setData] = useState<Order[] | null>(null);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [hasNextPage, setHasNextPage] = useState<boolean>(false);
  const [hasPreviousPage, setHasPreviousPage] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [, setActualTotalCountState] = useState<number | null>(null);
  const actualTotalCountRef = useRef<number | null>(null);

  const setActualTotalCount = useCallback((val: number | null) => {
    actualTotalCountRef.current = val;
    setActualTotalCountState(val);
  }, []);

  const fetchOrders = useCallback(
    (showLoading = false, currentPage = page, currentLimit = limit) => {
      // Don't fetch if disabled
      if (!enabled) {
        setLoading(false);
        setData(null);
        setTotal(0);
        setTotalPages(0);
        setHasNextPage(false);
        setHasPreviousPage(false);
        setError(null);
        return;
      }

      if (showLoading) setLoading(true);
      const params: {
        page: number;
        limit: number;
        sortOrder: string;
        sortBy: string;
        hotelId?: string;
        status?: string;
      } = {
        page: currentPage,
        limit: currentLimit,
        sortOrder: "desc",
        sortBy: "createdAt",
      };

      // Add hotelId from logged-in user if available
      if (user?.hotelId) {
        params.hotelId = user.hotelId;
      }

      // Add status filter if provided
      if (status && status !== 'all') {
        params.status = status;
      }

      // Reset actualTotalCount when limit changes
      if (currentLimit !== limit) {
        setActualTotalCount(null);
      }

      api
        .get("/orders", { params })
        .then((res) => {
          // Handle your API response structure
          let orders = [];
          let totalCount = 0;

          if (res.data) {
            // If your API returns an array directly
            if (Array.isArray(res.data)) {
              orders = res.data;
              // Check for total count in headers or response
              totalCount =
                res.headers["x-total-count"] ||
                res.headers["X-Total-Count"] ||
                res.data.length;
            }
            // If your API returns an object with data and total
            else if (res.data.data && Array.isArray(res.data.data)) {
              orders = res.data.data;
              totalCount =
                res.data.total ||
                res.data.count ||
                res.data.totalCount ||
                res.data.data.length;
            }
            // If your API returns orders property
            else if (res.data.orders && Array.isArray(res.data.orders)) {
              orders = res.data.orders;
              totalCount =
                res.data.total ||
                res.data.count ||
                res.data.totalCount ||
                res.data.orders.length;
            }
          }

          // If we don't have a proper total count, we need to estimate it
          if (
            actualTotalCountRef.current === null &&
            totalCount === orders.length &&
            orders.length === currentLimit
          ) {
            // If we got exactly the limit number of records, there might be more
            // We'll make an additional call to get the total count
            const countParams: {
              page: number;
              limit: number;
              hotelId?: string;
            } = { page: 1, limit: 1000 };
            if (user?.hotelId) {
              countParams.hotelId = user.hotelId;
            }

            api
              .get("/orders", { params: countParams })
              .then((countRes) => {
                const allOrders = Array.isArray(countRes.data)
                  ? countRes.data
                  : countRes.data?.data || countRes.data?.orders || [];
                const actualTotal = allOrders.length;

                setActualTotalCount(actualTotal);
                setData(orders);
                setTotal(actualTotal);

                const calculatedTotalPages =
                  actualTotal > 0 ? Math.ceil(actualTotal / currentLimit) : 1;
                setTotalPages(calculatedTotalPages);
                setHasNextPage(currentPage < calculatedTotalPages);
                setHasPreviousPage(currentPage > 1);
              })
              .catch(() => {
                // Fallback to original logic if count call fails
                setData(orders);
                setTotal(totalCount);

                const calculatedTotalPages =
                  totalCount > 0 ? Math.ceil(totalCount / currentLimit) : 1;
                setTotalPages(calculatedTotalPages);
                setHasNextPage(currentPage < calculatedTotalPages);
                setHasPreviousPage(currentPage > 1);
              });
          } else {
            // Use stored total count if available, otherwise use current total
            const finalTotal =
              actualTotalCountRef.current !== null ? actualTotalCountRef.current : totalCount;

            setData(orders);
            setTotal(finalTotal);

            const calculatedTotalPages =
              finalTotal > 0 ? Math.ceil(finalTotal / currentLimit) : 1;
            setTotalPages(calculatedTotalPages);
            setHasNextPage(currentPage < calculatedTotalPages);
            setHasPreviousPage(currentPage > 1);
          }

          setError(null);
        })
        .catch((err) => {
          setError(err?.message || "Failed to load orders");
          setData(null);
          setTotal(0);
          setHasNextPage(false);
          setHasPreviousPage(false);
        })
        .finally(() => {
          if (showLoading) setLoading(false);
        });
    },
    [page, limit, user?.hotelId, enabled, status, setActualTotalCount],
  );

  const prevStatusRef = useRef(status);

  useEffect(() => {
    if (!enabled) return;

    // Reset page-related state when status filter changes
    if (prevStatusRef.current !== status) {
      setActualTotalCount(null);
      prevStatusRef.current = status;
    }

    // Initial fetch
    fetchOrders(true, page, limit);

    // Set up polling only if pollInterval is greater than 0
    if (pollInterval && pollInterval > 0) {
      timerRef.current = setInterval(() => {
        fetchOrders(false, page, limit);
      }, pollInterval);
    }

    // Cleanup on unmount
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [page, limit, pollInterval, fetchOrders, enabled, status]);

  const fetchRef = useRef(fetchOrders);
  const pageRef = useRef(page);
  const limitRef = useRef(limit);

  useEffect(() => {
    fetchRef.current = fetchOrders;
    pageRef.current = page;
    limitRef.current = limit;
  }, [fetchOrders, page, limit]);

  // WebSocket integration for real-time updates
  useEffect(() => {
    if (!enabled || !user?.hotelId) return;

    // Use BASE_URL, strip trailing /api if it has it, and add /orders
    const baseUrl = BASE_URL?.replace(/\/api$/, "") || "";
    const socketUrl = `${baseUrl}/orders`;
    const socket = io(socketUrl);

    const emitJoinHotel = () => {
      socket.emit("join-hotel", { hotelId: user.hotelId });
    };

    const getPayloadOrder = (payload: any): Order | null => {
      if (!payload) return null;
      if (payload.order && typeof payload.order === "object") return payload.order as Order;
      if (typeof payload === "object") return payload as Order;
      return null;
    };

    const upsertOrderById = (incoming: Order, shouldInsertIfMissing: boolean) => {
      const incomingId = incoming?.id;
      if (!incomingId) return false;
      let inserted = false;

      setData((prev) => {
        if (!prev) {
          inserted = shouldInsertIfMissing;
          return shouldInsertIfMissing ? [incoming] : prev;
        }
        const existingIdx = prev.findIndex((item) => item.id === incomingId);

        if (existingIdx === -1) {
          inserted = shouldInsertIfMissing;
          return shouldInsertIfMissing ? [incoming, ...prev] : prev;
        }

        const updated = [...prev];
        updated[existingIdx] = { ...updated[existingIdx], ...incoming };
        return updated;
      });

      return inserted;
    };

    const handleOrderCreated = (payload: any) => {
      const incoming = getPayloadOrder(payload);
      if (!incoming?.id) return;
      const inserted = upsertOrderById(incoming, true);
      if (!inserted) return;

      setTotal((prev) => {
        const nextTotal = prev + 1;
        setTotalPages(
          Math.max(1, Math.ceil(nextTotal / Math.max(1, limitRef.current))),
        );
        return nextTotal;
      });
    };

    const handleOrderUpdated = (payload: any) => {
      const incoming = getPayloadOrder(payload);
      if (!incoming?.id) return;
      upsertOrderById(incoming, false);
    };

    const cleanupSocket = () => {
      if (socket.connected) {
        socket.emit("leave-hotel", { hotelId: user.hotelId });
      }
      socket.off("connect", emitJoinHotel);
      socket.off("order:created", handleOrderCreated);
      socket.off("order:status-updated", handleOrderUpdated);
      socket.off("order:cancelled", handleOrderUpdated);
      socket.disconnect();
    };

    const handleBeforeUnload = () => {
      cleanupSocket();
    };

    socket.on("connect", emitJoinHotel);
    socket.on("order:created", handleOrderCreated);
    socket.on("order:status-updated", handleOrderUpdated);
    socket.on("order:cancelled", handleOrderUpdated);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      cleanupSocket();
    };
  }, [enabled, user?.hotelId]);

  const refetch = () => fetchOrders(true, page, limit);

  return {
    data,
    loading,
    error,
    refetch,
    total,
    totalPages,
    hasNextPage,
    hasPreviousPage,
  };
}
