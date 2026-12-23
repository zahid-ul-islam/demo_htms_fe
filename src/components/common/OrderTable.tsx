import React from "react";
import { Eye, CheckCircle, Clock, Package, Trash2, ChevronRight, Loader, XCircle } from "lucide-react";
import Button from "./Button";
import { ORDER_STATUSES, OrderStatus } from "../../hooks/useUpdateOrderStatus";

interface Room {
  id: string;
  roomCode: string;
  name: string;
  category: string;
  status: string;
  hotelId: string;
  createdAt: string;
  updatedAt: string;
}
interface User {
  id: string;
  email: string;
  name: string;
  type?: string;
  createdAt?: string;
  updatedAt?: string;
}
interface Hotel {
  id: string;
  name: string;
  address: string;
  rating?: number;
  ownerId?: string;
  createdAt?: string;
  updatedAt?: string;
}
interface Product {
  name: string;
  id: string;
  price: number;
}
interface OrderProduct {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  price: number;
  createdAt: string;
  updatedAt?: string;
  product: Product;
}
export interface FullOrder {
  id: string;
  userId: string | null;
  roomId?: string;
  hotelId: string;
  status: string;
  hidden: boolean;
  total: number;
  createdAt: string;
  updatedAt: string;
  user: User | null;
  room?: Room;
  hotel: Hotel;
  OrderProduct: OrderProduct[];
}

interface OrderTableProps {
  orders: FullOrder[];
  onViewOrder: (order: FullOrder) => void;
  onStatusChange?: (order: FullOrder, newStatus: OrderStatus) => void;
  /** @deprecated – kept for backward compat, use onStatusChange */
  onMarkDone?: (order: FullOrder) => void;
  updatingId?: string | null;
  onDeleteOrder?: (order: FullOrder) => void;
  deletingId?: string | null;
}

const STATUS_CFG: Record<string, { bg: string; text: string; icon: React.ReactNode; label: string }> = {
  pending: {
    bg: "bg-gradient-to-r from-orange-400 to-orange-500",
    text: "text-white",
    icon: <Clock className="w-4 h-4" />,
    label: "Pending",
  },
  received: {
    bg: "bg-gradient-to-r from-blue-400 to-blue-500",
    text: "text-white",
    icon: <Package className="w-4 h-4" />,
    label: "Received",
  },
  in_progress: {
    bg: "bg-gradient-to-r from-purple-500 to-purple-600",
    text: "text-white",
    icon: <Loader className="w-4 h-4 animate-spin" />,
    label: "In Progress",
  },
  done: {
    bg: "bg-gradient-to-r from-green-500 to-green-600",
    text: "text-white",
    icon: <CheckCircle className="w-4 h-4" />,
    label: "Done",
  },
  cancelled: {
    bg: "bg-gradient-to-r from-red-500 to-red-600",
    text: "text-white",
    icon: <XCircle className="w-4 h-4" />,
    label: "Cancelled",
  },
};

function statusCfg(status: string) {
  return STATUS_CFG[status?.toLowerCase()] ?? {
    bg: "bg-gradient-to-r from-gray-400 to-gray-500",
    text: "text-white",
    icon: <Package className="w-4 h-4" />,
    label: status,
  };
}

function nextStatus(current: string): OrderStatus | null {
  const idx = ORDER_STATUSES.findIndex((s) => s.value === current);
  if (idx === -1 || idx === ORDER_STATUSES.length - 1) return null;
  return ORDER_STATUSES[idx + 1].value;
}

/** Mini horizontal stepper bar */
const StatusStepper: React.FC<{ currentStatus: string; compact?: boolean }> = ({
  currentStatus,
  compact,
}) => {
  const currentIdx = ORDER_STATUSES.findIndex((s) => s.value === currentStatus);
  return (
    <div className="w-full">
      <div className="flex items-center gap-1">
        {ORDER_STATUSES.map((s, i) => (
          <React.Fragment key={s.value}>
            <div
              className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${
                i <= currentIdx
                  ? "bg-gradient-to-r from-blue-500 to-purple-500"
                  : "bg-gray-200"
              }`}
            />
            {i < ORDER_STATUSES.length - 1 && (
              <ChevronRight
                className={`w-3 h-3 shrink-0 ${
                  i < currentIdx ? "text-purple-400" : "text-gray-300"
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>
      {!compact && (
        <div className="flex justify-between mt-1">
          {ORDER_STATUSES.map((s, i) => (
            <span
              key={s.value}
              className={`text-[10px] font-semibold ${
                i <= currentIdx ? "text-purple-600" : "text-gray-400"
              }`}
            >
              {s.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

const OrderTable: React.FC<OrderTableProps> = ({
  orders,
  onViewOrder,
  onStatusChange,
  updatingId,
  onDeleteOrder,
  deletingId,
}) => {
  return (
    <div className="w-full">
      {/* ── Mobile: Cards ─────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {orders.length > 0 ? (
          orders.map((order) => {
            const cfg = statusCfg(order.status);
            const next = nextStatus(order.status);

            return (
              <div
                key={order.id}
                className="group relative overflow-hidden glass-card rounded-2xl border border-white/40 p-5 hover:shadow-xl transition-all duration-300 animate-fadeIn"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-purple-50 opacity-30 group-hover:opacity-50 transition-opacity duration-300" />

                <div className="relative z-10">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900">
                        {order.room?.name || "Unknown Room"}
                        {order.room?.category && (
                          <span className="text-sm font-normal text-gray-500 ml-2 capitalize">
                            ({order.room.category})
                          </span>
                        )}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${cfg.bg} ${cfg.text} shadow-md`}
                    >
                      {cfg.icon}
                      <span className="text-xs font-semibold">{cfg.label}</span>
                    </div>
                  </div>

                  {/* Stepper */}
                  <div className="mb-4">
                    <StatusStepper currentStatus={order.status} />
                  </div>

                  {/* Products */}
                  <div className="mb-4">
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                      Products
                    </div>
                    <div className="text-sm font-medium text-gray-800">
                      {order.OrderProduct?.map(
                        (op) => `${op.product?.name} (x${op.quantity})`
                      ).join(", ") || "No products"}
                    </div>
                  </div>

                  {/* Total */}
                  <div className="mb-4 p-3 bg-white/60 rounded-xl border border-gray-200/50">
                    <div className="text-xs text-gray-500">Total Amount</div>
                    <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      ৳{order.total}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button
                      onClick={() => onViewOrder(order)}
                      variant="primary"
                      size="sm"
                      icon={<Eye className="w-4 h-4" />}
                      className="flex-1"
                    >
                      View Details
                    </Button>
                    {onStatusChange && next && (
                      <Button
                        loading={updatingId === order.id}
                        onClick={() => onStatusChange(order, next)}
                        variant="success"
                        size="sm"
                        icon={<ChevronRight className="w-4 h-4" />}
                        className="flex-1"
                      >
                        → {ORDER_STATUSES.find((s) => s.value === next)?.label}
                      </Button>
                    )}
                    {onDeleteOrder && (
                      <Button
                        loading={deletingId === order.id}
                        onClick={() => onDeleteOrder(order)}
                        variant="ghost"
                        size="sm"
                        icon={<Trash2 className="w-4 h-4 text-red-500" />}
                        className="flex-1 hover:bg-red-50"
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center glass-card rounded-2xl p-12 border border-white/40">
            <Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 text-lg">No orders found.</p>
          </div>
        )}
      </div>

      {/* ── Desktop: Table ────────────────────────────────── */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-white/40 shadow-xl">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="min-w-full">
            <thead>
              <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <th className="py-3 px-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Room
                </th>
                <th className="py-3 px-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Products
                </th>
                <th className="py-3 px-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Status
                </th>
                <th className="py-3 px-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Total
                </th>
                <th className="py-3 px-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Created
                </th>
                <th className="py-3 px-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider min-w-[180px]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {orders.length > 0 ? (
                orders.map((order, index) => {
                  const cfg = statusCfg(order.status);

                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-blue-50/50 transition-colors duration-150 group"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center font-bold text-white text-sm shadow-md">
                            {order.room?.name?.charAt(0).toUpperCase() || "R"}
                          </div>
                          <div className="ml-2">
                            <div className="text-sm font-semibold text-gray-900">
                              {order.room?.name || "Unknown Room"}
                            </div>
                            <div className="text-xs text-gray-500 capitalize">
                              {order.room?.category || ""}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 max-w-[160px]">
                        <div
                          className="text-sm text-gray-800 truncate"
                          title={order.OrderProduct?.map(
                            (op) => `${op.product?.name} (x${op.quantity})`
                          ).join(", ")}
                        >
                          {order.OrderProduct?.map(
                            (op) => `${op.product?.name} (x${op.quantity})`
                          ).join(", ") || "No products"}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${cfg.bg} ${cfg.text}`}
                        >
                          {cfg.icon}
                          <span className="text-xs font-semibold whitespace-nowrap">
                            {cfg.label}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="text-sm font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                          ৳{order.total}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="text-xs text-gray-500">
                          {new Date(order.createdAt).toLocaleDateString()}
                          <div className="text-gray-400">{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                        </div>
                      </td>
                      <td className="py-3 px-4 min-w-[180px]">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* View button — icon only */}
                          <button
                            onClick={() => onViewOrder(order)}
                            title="View details"
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Status advance — compact select */}
                          {onStatusChange && (
                            <select
                              value={order.status}
                              disabled={order.status === "done" || order.status === "cancelled" || updatingId === order.id}
                              onChange={(e) => {
                                const newStatus = e.target.value as typeof ORDER_STATUSES[number]["value"];
                                if (newStatus !== order.status) onStatusChange(order, newStatus);
                              }}
                              title="Change status"
                              className="text-xs font-semibold px-2 py-1.5 rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-purple-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:border-purple-400 transition-colors"
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s.value} value={s.value}>
                                  {s.label}
                                </option>
                              ))}
                            </select>
                          )}

                          {/* Delete button — icon only */}
                          {onDeleteOrder && (
                            <button
                              onClick={() => onDeleteOrder(order)}
                              disabled={!!deletingId && deletingId === order.id}
                              title="Delete order"
                              className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                            >
                              {deletingId === order.id
                                ? <Loader className="w-4 h-4 animate-spin" />
                                : <Trash2 className="w-4 h-4" />
                              }
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <Package className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 text-lg">No orders found.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OrderTable;
