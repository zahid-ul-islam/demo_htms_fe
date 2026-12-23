import React, { useMemo, useState } from "react";
import { useGetOrders } from "../../hooks/useGetOrders";
import OrderTable, { FullOrder } from "../../components/common/OrderTable";
import { useUpdateOrderStatus, useCancelOrder, CANCELLABLE_STATUSES, ORDER_STATUSES, OrderStatus } from "../../hooks/useUpdateOrderStatus";
import { useDeleteOrder } from "../../hooks/useDeleteOrder";
import ConfirmDeleteModal from "../../components/common/ConfirmDeleteModal";
import Loading from "../../components/common/Loading";
import SimplePagination from "../../components/common/SimplePagination";
import { Search, Filter, Printer, CheckCircle, Clock, Package, Loader, XCircle } from "lucide-react";

const OrdersPage: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Initialize itemsPerPage from localStorage or default to 5
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    const savedItemsPerPage = localStorage.getItem("itemsPerPage");
    if (savedItemsPerPage) {
      const parsedValue = parseInt(savedItemsPerPage, 10);
      return isNaN(parsedValue) ? 5 : parsedValue;
    }
    return 5; // default value
  });

  const {
    data: orders,
    loading,
    error,
    refetch,
    total,
    totalPages,
  } = useGetOrders({
    page: currentPage,
    limit: itemsPerPage,
    status: statusFilter,
  });

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    localStorage.setItem("itemsPerPage", newItemsPerPage.toString());
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1); // Reset to page 1 when filter changes
  };

  const [selectedOrder, setSelectedOrder] = useState<FullOrder | null>(null);
  const { updateOrder, updatingId } = useUpdateOrderStatus();
  const { cancelOrder, cancellingId } = useCancelOrder();
  const { deleteOrder, deletingId } = useDeleteOrder();
  const [orderToDelete, setOrderToDelete] = useState<FullOrder | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const handleOpenModal = (order: FullOrder) => {
    setSelectedOrder(order);
  };
  const handleCloseModal = () => {
    setSelectedOrder(null);
    setCancelError(null);
  };

  const handleStatusChange = async (order: FullOrder, newStatus: OrderStatus) => {
    await updateOrder(order.id, newStatus as OrderStatus, refetch);
  };

  const handleCancelOrder = async (order: FullOrder) => {
    setCancelError(null);
    await cancelOrder(order.id, () => {
      refetch();
      // Update the selected order status locally for instant feedback
      setSelectedOrder((prev) => prev ? { ...prev, status: 'cancelled' } : null);
    });
  };

  const handleDeleteClick = (order: FullOrder) => {
    setOrderToDelete(order);
  };

  const confirmDelete = async () => {
    if (!orderToDelete) return;
    await deleteOrder(orderToDelete.id, () => {
      setOrderToDelete(null);
      refetch();
    });
  };

  const handlePrint = (order: FullOrder) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    const html = `
      <html>
        <head>
          <title>Print Order #${order.id}</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; padding: 40px; color: #111; max-width: 800px; margin: 0 auto; }
            .header { text-align: center; border-bottom: 2px solid #eee; padding-bottom: 20px; margin-bottom: 30px; }
            .header h1 { margin: 0 0 10px 0; font-size: 24px; }
            .header p { margin: 5px 0; color: #555; }
            .order-meta { display: flex; justify-content: space-between; margin-bottom: 30px; background: #f9fafb; padding: 15px; border-radius: 8px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th, td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
            th { background: #f9fafb; font-weight: 600; color: #333; text-transform: uppercase; font-size: 12px; }
            .total-row td { font-weight: bold; font-size: 1.2em; border-top: 2px solid #333; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Order Receipt</h1>
            <p>Order ID: ${order.id}</p>
            <p>Date: ${new Date(order.createdAt).toLocaleString()}</p>
          </div>
          <div class="order-meta">
            <div>
              <strong>Room:</strong> ${order.room?.name || 'N/A'}<br>
              <strong>Category:</strong> <span style="text-transform: capitalize;">${order.room?.category || 'N/A'}</span>
            </div>
            <div class="text-right">
              <strong>Status:</strong> <span style="text-transform: capitalize;">${ORDER_STATUSES.find(s => s.value === order.status)?.label || order.status}</span>
            </div>
          </div>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th class="text-center">Qty</th>
                <th class="text-right">Price</th>
                <th class="text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${(order.OrderProduct || []).map(item => `
                <tr>
                  <td>${item.product?.name}</td>
                  <td class="text-center">${item.quantity}</td>
                  <td class="text-right">৳${item.product?.price}</td>
                  <td class="text-right">৳${item.product?.price * item.quantity}</td>
                </tr>
              `).join('')}
              <tr class="total-row">
                <td colspan="3" class="text-right" style="padding-top: 20px;">Total Amount</td>
                <td class="text-right" style="padding-top: 20px;">৳${order.total}</td>
              </tr>
            </tbody>
          </table>
          <div style="text-align: center; margin-top: 50px; color: #777; font-size: 12px;">
            Thank you for your order!
          </div>
        </body>
      </html>
    `;
    
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  // Helper to get the current step index of the selected order
  const selectedOrderStepIdx = selectedOrder
    ? ORDER_STATUSES.findIndex((s) => s.value === selectedOrder.status)
    : -1;

  const filteredOrders = useMemo(() => {
    const list = (orders || []) as FullOrder[];
    const term = searchTerm.trim().toLowerCase();
    if (!term) return list;

    return list.filter((order) => {
      const haystacks = [
        order.id,
        order.status,
        String(order.total),
        order.room?.name,
        order.room?.roomCode,
        order.room?.category,
        order.hotel?.name,
        order.hotel?.address,
      ]
        .filter(Boolean)
        .map((v) => String(v).toLowerCase());

      const productNames = (order.OrderProduct || [])
        .map((op) => op.product?.name)
        .filter(Boolean)
        .map((n) => n!.toLowerCase());

      return (
        haystacks.some((h) => h.includes(term)) ||
        productNames.some((p) => p.includes(term))
      );
    });
  }, [orders, searchTerm]);

  if (loading) return <Loading message="Loading orders..." size="large" />;
  if (error)
    return (
      <div className="glass-card rounded-2xl border border-red-200 p-6 bg-red-50">
        <p className="text-red-600 font-semibold">Error: {error}</p>
      </div>
    );

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Page Header */}
      <div className="glass-card rounded-2xl border border-white/40 p-5 md:p-6 shadow-sm">
        <h1 className="text-2xl md:text-3xl font-bold gradient-text bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-1">
          Orders Management
        </h1>
        <p className="text-sm text-gray-600 font-medium">View and manage all customer orders</p>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-2xl border border-white/40 p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1 relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by room, id, status, product..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none font-medium"
            />
          </div>

          {/* Status Filter */}
          <div className="relative group md:w-64">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
            <select
              value={statusFilter}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              className="w-full pl-9 pr-8 py-2 text-sm border border-gray-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none font-medium cursor-pointer appearance-none bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="active" className="font-bold text-blue-600">Active Only (Pending/Received/In Progress)</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
              <option value="cancelled">Cancelled</option>
              <option value="canceled_by_admin">Cancelled by Admin</option>
              <option value="canceled_by_customer">Cancelled by Customer</option>
            </select>
            <svg
              className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 pointer-events-none"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>

        {/* Results count */}
        {searchTerm && (
          <div className="mt-4 text-sm text-gray-600 font-medium">
            Found{" "}
            <span className="font-bold text-gray-900">
              {filteredOrders.length}
            </span>{" "}
            order(s)
          </div>
        )}
      </div>

      {/* Orders Table */}
      {filteredOrders && filteredOrders.length === 0 ? (
        <div className="glass-card rounded-2xl border border-white/40 p-12 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
            <svg
              className="w-10 h-10 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <p className="text-gray-600 text-lg font-medium">No orders found</p>
          <p className="text-gray-500 text-sm mt-1">
            Try adjusting your search or filters
          </p>
        </div>
      ) : (
        orders && (
          <>
            <OrderTable
              orders={filteredOrders as FullOrder[]}
              onViewOrder={handleOpenModal}
              onStatusChange={handleStatusChange}
              updatingId={updatingId}
              onDeleteOrder={handleDeleteClick}
              deletingId={deletingId}
            />
            <SimplePagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={total}
              itemsPerPage={itemsPerPage}
              onPageChange={handlePageChange}
              onItemsPerPageChange={handleItemsPerPageChange}
            />
          </>
        )
      )}

      {/* Modal for Order Summary */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
          <div className="glass-card rounded-2xl border border-white/40 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-scaleIn">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 relative">
              <button
                className="absolute right-4 top-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
                onClick={handleCloseModal}
                aria-label="Close modal"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
              <h3 className="text-2xl font-bold text-white">Order Summary</h3>
              <p className="text-blue-100 text-sm mt-1">
                Order #{selectedOrder.id.slice(0, 8)}
              </p>
            </div>

            {/* Modal Body */}
            <div className="p-6 custom-scrollbar overflow-y-auto max-h-[calc(90vh-200px)]">
              {/* ── Order Tracking Stepper ── */}
              <div className="mb-6">
                <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-4">
                  Order Tracking
                </h4>
                <div className="flex items-center justify-between">
                  {ORDER_STATUSES.map((s, i) => {
                    const isCompleted = i <= selectedOrderStepIdx;
                    const isCurrent = i === selectedOrderStepIdx;
                    const statusIcon = s.value === "pending" ? (
                      <Clock className="w-5 h-5" />
                    ) : s.value === "received" ? (
                      <Package className="w-5 h-5" />
                    ) : s.value === "in_progress" ? (
                      <Loader className={`w-5 h-5 ${isCurrent ? "animate-spin" : ""}`} />
                    ) : (
                      <CheckCircle className="w-5 h-5" />
                    );

                    return (
                      <React.Fragment key={s.value}>
                        <div className="flex flex-col items-center gap-1.5">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 shadow-md ${
                              isCurrent
                                ? "bg-gradient-to-br from-blue-500 to-purple-600 text-white ring-4 ring-purple-200 scale-110"
                                : isCompleted
                                  ? "bg-gradient-to-br from-green-400 to-green-500 text-white"
                                  : "bg-gray-100 text-gray-400"
                            }`}
                          >
                            {statusIcon}
                          </div>
                          <span
                            className={`text-xs font-semibold ${
                              isCurrent
                                ? "text-purple-600"
                                : isCompleted
                                  ? "text-green-600"
                                  : "text-gray-400"
                            }`}
                          >
                            {s.label}
                          </span>
                        </div>
                        {i < ORDER_STATUSES.length - 1 && (
                          <div
                            className={`flex-1 h-1 mx-1 rounded-full transition-all duration-500 ${
                              i < selectedOrderStepIdx
                                ? "bg-gradient-to-r from-green-400 to-green-500"
                                : "bg-gray-200"
                            }`}
                          />
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>

              {/* Room Info */}
              <div className="mb-6 p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-blue-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Room Name
                    </label>
                    <p className="text-lg font-bold text-gray-900 mt-1">
                      {selectedOrder.room?.name || "N/A"}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Category
                    </label>
                    <p className="text-lg font-bold text-gray-900 mt-1 capitalize">
                      {selectedOrder.room?.category || "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Products Table */}
              <div className="mb-6">
                <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider mb-3">
                  Order Items
                </h4>
                <div className="overflow-hidden rounded-xl border border-gray-200">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                        <th className="py-3 px-4 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Product
                        </th>
                        <th className="py-3 px-4 text-center text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Qty
                        </th>
                        <th className="py-3 px-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Price
                        </th>
                        <th className="py-3 px-4 text-right text-xs font-bold text-gray-700 uppercase tracking-wider">
                          Subtotal
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {selectedOrder.OrderProduct &&
                        selectedOrder.OrderProduct.map((item) => (
                          <tr
                            key={item.id}
                            className="hover:bg-blue-50/50 transition-colors"
                          >
                            <td className="py-3 px-4 text-sm font-medium text-gray-900">
                              {item.product?.name}
                            </td>
                            <td className="py-3 px-4 text-center text-sm text-gray-700">
                              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold">
                                {item.quantity}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right text-sm text-gray-700">
                              ৳{item.product?.price}
                            </td>
                            <td className="py-3 px-4 text-right text-sm font-semibold text-gray-900">
                              ৳{item.product?.price * item.quantity}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Total */}
              <div className="p-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-white">
                    Total Amount
                  </span>
                  <span className="text-3xl font-bold text-white">
                    ৳{selectedOrder.total}
                  </span>
                </div>
              </div>

              {/* Cancelled Banner */}
              {selectedOrder.status === 'cancelled' && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-600">
                  <XCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm font-semibold">This order has been cancelled.</span>
                </div>
              )}

              {/* Cancel Error */}
              {cancelError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                  {cancelError}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 bg-gray-50 border-t border-gray-200 flex flex-wrap gap-3">
              <button
                onClick={() => handlePrint(selectedOrder)}
                className="flex-1 bg-white border border-gray-300 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-200 shadow-sm flex items-center justify-center gap-2"
              >
                <Printer className="w-5 h-5" />
                Print Receipt
              </button>
              {CANCELLABLE_STATUSES.includes(selectedOrder.status as OrderStatus) && (
                <button
                  disabled={cancellingId === selectedOrder.id}
                  onClick={() => handleCancelOrder(selectedOrder)}
                  className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {cancellingId === selectedOrder.id ? (
                    <Loader className="w-5 h-5 animate-spin" />
                  ) : (
                    <XCircle className="w-5 h-5" />
                  )}
                  Cancel Order
                </button>
              )}
              <button
                onClick={handleCloseModal}
                className="flex-1 bg-gradient-to-r from-gray-700 to-gray-800 text-white px-6 py-3 rounded-xl font-semibold hover:from-gray-800 hover:to-gray-900 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!orderToDelete}
        onClose={() => setOrderToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Order"
        message={
          <>
            Are you sure you want to delete this order?
            {orderToDelete?.room?.name && (
              <span className="block mt-2 text-sm">
                Room: <strong>{orderToDelete.room.name}</strong>
              </span>
            )}
            <span className="block mt-1 text-sm text-red-500 font-semibold">
              This action cannot be undone.
            </span>
          </>
        }
        isDeleting={!!deletingId}
      />
    </div>
  );
};

export default OrdersPage;
