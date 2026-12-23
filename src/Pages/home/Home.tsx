import React, { useEffect, useMemo, useState } from "react";
import HomeMiniCard from "../../components/services-component/cards/HomeMiniCard";
import { useGetOrders } from "../../hooks/useGetOrders";
import OrderTable, { FullOrder } from "../../components/common/OrderTable";
import { useUpdateOrderStatus, ORDER_STATUSES, OrderStatus } from "../../hooks/useUpdateOrderStatus";
import Loading from "../../components/common/Loading";
import SimplePagination from "../../components/common/SimplePagination";
import { useAuth } from "../../context/AuthContext";
import { UserType } from "../../types/UserType";
import api from "../../config/api";
import { useGetHotels } from "../../hooks/useGetHotels";
import { useNavigate } from "react-router-dom";
import {
  useGetRoomBookings,
  RoomBooking,
} from "../../hooks/useGetRoomBookings";
import {
  useGetRoomSessions,
  RoomSession,
} from "../../hooks/useGetRoomSessions";
import {
  CalendarDays,
  Wifi,
  Clock,
  Package,
  BedDouble,
  AlertCircle,
  Building2,
  ArrowRight,
  ShieldCheck,
  Hotel,
  CheckCircle,
  XCircle,
} from "lucide-react";



const Home: React.FC = () => {
  const navigate = useNavigate();
  const { user, isImpersonating, impersonateHotelAdmin } = useAuth();
  const [orderPage, setOrderPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<FullOrder | null>(null);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const isSuperAdminDashboard =
    user?.type === UserType.SUPER_ADMIN && !isImpersonating;

  // Stats for Hotel Admin
  const {
    data: orders,
    loading: ordersLoading,
    total: totalOrders,
    totalPages: orderTotalPages,
  } = useGetOrders({
    page: orderPage,
    limit: itemsPerPage,
    enabled: !isSuperAdminDashboard,
  });

  const { data: hotelsData } = useGetHotels({ limit: 5 });

  const { data: bookings } = useGetRoomBookings({
    page: 1,
    limit: 5,
    enabled: !isSuperAdminDashboard,
  });

  const { data: sessions } = useGetRoomSessions({
    page: 1,
    limit: 5,
    enabled: !isSuperAdminDashboard,
  });

  const { updateOrder, updatingId } = useUpdateOrderStatus();

  // Aggregate Stats
  const [pendingOrderCount, setPendingOrderCount] = useState(0);
  const [totalRooms, setTotalRooms] = useState(0);
  const [availableRooms, setAvailableRooms] = useState(0);
  const [bookedRooms, setBookedRooms] = useState(0);
  const [unavailableRooms, setUnavailableRooms] = useState(0);
  const [totalHotelCount, setTotalHotelCount] = useState<number>(0);
  const [totalTemplateCount, setTotalTemplateCount] = useState<number>(0);

  useEffect(() => {
    if (isSuperAdminDashboard) {
      // Super Admin Stats - Fetching with a high limit to get all and count them
      // In a real production app, the API should return a 'total' field
      api.get("/hotels", { params: { limit: 1000 } }).then((res) => {
        const list = res.data?.data || res.data || [];
        setTotalHotelCount(list.length);
      });
      api.get("/service-templates", { params: { limit: 1000 } }).then((res) => {
        const list = res.data?.data || res.data || [];
        setTotalTemplateCount(list.length);
      });
    } else {
      // Hotel Admin Stats
      const hotelId = user?.hotelId;
      const params = hotelId ? { hotelId } : {};

      api.get("/rooms", { params: { ...params, limit: 1000 } }).then((res) => {
        const payload = res.data?.data || res.data?.rooms || res.data || [];
        setTotalRooms(payload.length);
        setBookedRooms(payload.filter((r: any) => r.status === "booked").length);
        setAvailableRooms(payload.filter((r: any) => r.status === "available").length);
        setUnavailableRooms(payload.filter((r: any) => r.status === "unavailable").length);
      });

      api.get("/orders", { params: { ...params, limit: 1000 } }).then((res) => {
        const payload = res.data?.data || res.data?.orders || res.data || [];
        const pending = payload.filter(
          (o: { status: string }) => o.status === "pending",
        ).length;
        setPendingOrderCount(pending);
      });
    }
  }, [user?.hotelId, isSuperAdminDashboard]);

  const cardData = useMemo(() => {
    if (isSuperAdminDashboard) {
      return [
        {
          title: "Total Hotels",
          value: totalHotelCount,
          link: "/hotels",
          icon: Building2,
          color: "blue",
        },
        {
          title: "Service Templates",
          value: totalTemplateCount,
          link: "/services/templates-list",
          icon: ShieldCheck,
          color: "orange",
        },
      ];
    }

    return [
      {
        title: "Total Orders",
        value: totalOrders || 0,
        link: "/orders",
        icon: Package,
        color: "orange",
      },
      {
        title: "Total Rooms",
        value: totalRooms,
        link: "/rooms",
        icon: Hotel,
        color: "blue",
      },
      {
        title: "Available Rooms",
        value: availableRooms,
        link: "/rooms?status=available",
        icon: CheckCircle,
        color: "green",
      },
      {
        title: "Booked Rooms",
        value: bookedRooms,
        link: "/rooms/bookings",
        icon: BedDouble,
        color: "purple",
      },
      {
        title: "Unavailable",
        value: unavailableRooms,
        link: "/rooms?status=unavailable",
        icon: XCircle,
        color: "red",
      },
    ];
  }, [
    isSuperAdminDashboard,
    totalHotelCount,
    totalTemplateCount,
    totalOrders,
    totalRooms,
    availableRooms,
    bookedRooms,
    unavailableRooms,
  ]);

  const handleOpenModal = (order: FullOrder) => setSelectedOrder(order);
  const handleCloseModal = () => setSelectedOrder(null);
  const handleStatusChange = async (order: FullOrder, newStatus: OrderStatus) => {
    await updateOrder(order.id, newStatus, () => window.location.reload());
  };

  if (!isSuperAdminDashboard && ordersLoading && !orders)
    return <Loading message="Loading Dashboard..." size="large" />;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome Header */}
      <div className="glass-card rounded-2xl p-5 md:p-6 border border-white/40 shadow-lg bg-gradient-to-br from-white/40 to-white/10 backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-black gradient-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-1">
              {isSuperAdminDashboard
                ? "Super Admin Dashboard"
                : "Hotel Dashboard Overview"}
            </h1>
            <p className="text-sm text-gray-600 font-medium">
              Welcome back,{" "}
              <span className="text-blue-600 font-bold">{user?.name}</span>.
              Here's{" "}
              {isSuperAdminDashboard ? "your management" : "your hotel's"}{" "}
              activity today.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-white/50 px-4 py-2 rounded-xl border border-white/60 shadow-sm">
            <Clock className="w-4 h-4 text-blue-500" />
            <span className="text-xs sm:text-sm font-bold text-gray-700">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div
        className={`grid grid-cols-2 ${
          isSuperAdminDashboard ? "lg:grid-cols-2" : "lg:grid-cols-5"
        } gap-4 sm:gap-6`}
      >
        {cardData.map((card) => (
          <HomeMiniCard
            key={card.title}
            title={card.title}
            value={card.value}
            link={card.link}
            icon={card.icon}
            color={card.color}
          />
        ))}
      </div>

      <div
        className={`grid grid-cols-1 ${
          isSuperAdminDashboard ? "xl:grid-cols-1" : "xl:grid-cols-2"
        } gap-8`}
      >
        {/* Left Column: Orders (Only for Hotel Admin) */}
        {!isSuperAdminDashboard && (
          <div className="space-y-8">
            <div className="glass-card rounded-2xl border border-white/40 p-6 md:p-8 shadow-xl bg-white/30 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <Package className="w-6 h-6 text-blue-500" />
                    Recent Orders
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Manage service and product orders
                  </p>
                </div>
                {pendingOrderCount > 0 && (
                  <span className="bg-orange-100 text-orange-700 text-xs font-black px-3 py-1 rounded-full animate-pulse border border-orange-200">
                    {pendingOrderCount} PENDING
                  </span>
                )}
              </div>
              <div className="overflow-x-auto">
                <OrderTable
                  orders={orders || []}
                  onViewOrder={handleOpenModal}
                  onStatusChange={handleStatusChange}
                  updatingId={updatingId}
                />
              </div>
              {orderTotalPages > 1 && (
                <div className="mt-6 border-t border-gray-100 pt-6">
                  <SimplePagination
                    currentPage={orderPage}
                    totalPages={orderTotalPages}
                    totalItems={totalOrders}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setOrderPage}
                    onItemsPerPageChange={setItemsPerPage}
                    compact
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Right Column: Hotel List OR Bookings & Sessions */}
        <div className="space-y-8">
          {isSuperAdminDashboard ? (
            /* Recent Hotels Table for Super Admin */
            <div className="glass-card rounded-2xl border border-white/40 p-6 shadow-xl bg-white/30 backdrop-blur-sm overflow-hidden">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-purple-500" />
                    Recently Added Hotels
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Manage system-wide properties
                  </p>
                </div>
                <a
                  href="/hotels"
                  className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  View All <ArrowRight className="w-4 h-4" />
                </a>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100">
                      <th className="py-3 px-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">
                        Hotel
                      </th>
                      <th className="py-3 px-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">
                        City/Address
                      </th>
                      <th className="py-3 px-4 text-right text-xs font-bold text-gray-500 uppercase tracking-widest">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100/50">
                    {hotelsData?.hotels?.slice(0, 5).map((hotel) => (
                      <tr
                        key={hotel.id}
                        className="hover:bg-white/40 transition-colors group"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs uppercase">
                              {hotel.name.charAt(0)}
                            </div>
                            <div className="text-sm font-bold text-gray-900">
                              {hotel.name}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-[10px] text-gray-500 truncate max-w-[150px]">
                            {hotel.address}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              impersonateHotelAdmin(hotel.id, hotel.name);
                              navigate("/");
                            }}
                            className="p-2 hover:bg-blue-600 hover:text-white text-blue-600 rounded-lg transition-all"
                            title="Act as Admin"
                          >
                            <ShieldCheck className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <>
              {/* Recent Bookings Table for Hotel Admin */}
              <div className="glass-card rounded-2xl border border-white/40 p-6 shadow-xl bg-white/30 backdrop-blur-sm overflow-hidden">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <CalendarDays className="w-5 h-5 text-purple-500" />
                      Recent Bookings
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">
                      Latest room reservations
                    </p>
                  </div>
                  <a
                    href="/rooms/bookings"
                    className="text-sm font-bold text-blue-600 hover:text-blue-700"
                  >
                    View All
                  </a>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="bg-gray-50/50 border-b border-gray-100">
                        <th className="py-3 px-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">
                          Guest
                        </th>
                        <th className="py-3 px-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">
                          Period
                        </th>
                        <th className="py-3 px-4 text-right text-xs font-bold text-gray-500 uppercase tracking-widest">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100/50">
                      {bookings?.map((booking: RoomBooking) => (
                        <tr
                          key={booking.id}
                          className="hover:bg-white/40 transition-colors"
                        >
                          <td className="py-3 px-4">
                            <div className="text-sm font-bold text-gray-900">
                              {booking.userName}
                            </div>
                            <div className="text-[10px] text-gray-500 font-mono">
                              {booking.room?.name || "N/A"}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-[10px] font-medium text-gray-600">
                              {new Date(
                                booking.checkInDate,
                              ).toLocaleDateString()}{" "}
                              -{" "}
                              {new Date(
                                booking.checkOutDate,
                              ).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                booking.status === "confirmed"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {booking.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Active Sessions Table for Hotel Admin */}
              <div className="glass-card rounded-2xl border border-white/40 p-6 shadow-xl bg-white/30 backdrop-blur-sm overflow-hidden">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                      <Wifi className="w-5 h-5 text-green-500" />
                      Live Room Sessions
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">
                      Currently active guest sessions
                    </p>
                  </div>
                  <a
                    href="/rooms/sessions"
                    className="text-sm font-bold text-blue-600 hover:text-blue-700"
                  >
                    Monitor
                  </a>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead>
                      <tr className="bg-gray-50/50 border-b border-gray-100">
                        <th className="py-3 px-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">
                          Room
                        </th>
                        <th className="py-3 px-4 text-center text-xs font-bold text-gray-500 uppercase tracking-widest">
                          Started
                        </th>
                        <th className="py-3 px-4 text-right text-xs font-bold text-gray-500 uppercase tracking-widest">
                          State
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100/50">
                      {sessions?.map((session: RoomSession) => (
                        <tr
                          key={session.id}
                          className="hover:bg-white/40 transition-colors"
                        >
                          <td className="py-3 px-4 font-bold text-sm text-gray-900 flex items-center gap-2">
                            <BedDouble className="w-3 h-3 text-indigo-400" />
                            {session.room?.name ||
                              `RM ${session.roomId.slice(-4)}`}
                          </td>
                          <td className="py-3 px-4 text-center text-[10px] text-gray-500 font-mono">
                            {session.startedAt
                              ? new Date(session.startedAt).toLocaleTimeString()
                              : "Waiting..."}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                session.status === "active"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }`}
                            >
                              {session.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {(!sessions || sessions.length === 0) && (
                        <tr>
                          <td
                            colSpan={3}
                            className="py-8 text-center text-xs text-gray-400 italic"
                          >
                            No active sessions at the moment.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex justify-center items-center z-50 p-4 animate-fadeIn">
          <div className="glass-card rounded-3xl border border-white/40 shadow-2xl w-full max-w-2xl overflow-hidden animate-scaleIn bg-white">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 relative">
              <button
                className="absolute right-6 top-6 text-white/80 hover:text-white"
                onClick={handleCloseModal}
              >
                <AlertCircle className="w-6 h-6" />
              </button>
              <h3 className="text-3xl font-black text-white">Order Summary</h3>
              <p className="text-blue-100 font-medium">
                Order ID: <span className="font-mono">{selectedOrder.id}</span>
              </p>
            </div>
            <div className="p-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 gap-8 mb-8">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Customer
                  </label>
                  <p className="text-lg font-bold text-gray-900">
                    {selectedOrder.user?.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {selectedOrder.user?.email}
                  </p>
                </div>
                <div className="text-right">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    Status
                  </label>
                  <div className="text-lg font-black text-blue-600 uppercase">
                    {ORDER_STATUSES.find(s => s.value === selectedOrder.status)?.label || selectedOrder.status}
                  </div>
                </div>
              </div>
              <div className="border-t border-gray-100 pt-6">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] font-black text-gray-400 uppercase">
                      <th className="pb-4">Product</th>
                      <th className="pb-4 text-center">Qty</th>
                      <th className="pb-4 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {selectedOrder.OrderProduct?.map((item) => (
                      <tr key={item.id}>
                        <td className="py-4 font-bold text-gray-700">
                          {item.product?.name}
                        </td>
                        <td className="py-4 text-center font-mono">
                          {item.quantity}
                        </td>
                        <td className="py-4 text-right font-bold text-gray-900">
                          ৳{item.price * item.quantity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="p-8 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
              <div>
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                  Total Amount
                </label>
                <div className="text-3xl font-black text-gray-900">
                  ৳{selectedOrder.total}
                </div>
              </div>
              <button
                onClick={handleCloseModal}
                className="px-8 py-3 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
