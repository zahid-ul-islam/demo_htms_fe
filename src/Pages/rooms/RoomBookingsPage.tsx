import React, { useState, useEffect, useMemo } from "react";
import {
  CalendarDays,
  CreditCard,
  User,
  Trash2,
  Edit,
  X,
  CheckCircle,
  Eye,
  BedDouble,
  Phone,
  Mail,
  Hash,
  Tag,
  FileText,
  Clock,
  Banknote,
  Search,
  Filter,
  QrCode,
  UtensilsCrossed,
  Users,
} from "lucide-react";
import QRCode from "react-qr-code";
import {
  useGetRoomBookings,
  RoomBooking,
} from "../../hooks/useGetRoomBookings";
import { useGetMealPlans } from "../../hooks/useGetMealPlans";
import { useUpdateRoomBooking } from "../../hooks/useUpdateRoomBooking";
import { useDeleteRoomBooking } from "../../hooks/useDeleteRoomBooking";
import Loading from "../../components/common/Loading";
import SimplePagination from "../../components/common/SimplePagination";
import Button from "../../components/common/Button";
import ConfirmDeleteModal from "../../components/common/ConfirmDeleteModal";

interface BookingEditForm {
  status: string;
  paid: number;
  notes: string;
  mealPlanId: string;
  mealGuestCount: number;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "confirmed":
      return "bg-green-100 text-green-700";
    case "pending":
      return "bg-yellow-100 text-yellow-700";
    case "cancelled":
      return "bg-red-100 text-red-700";
    case "checked-in":
      return "bg-blue-100 text-blue-700";
    case "checked-out":
      return "bg-gray-100 text-gray-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

const getCategoryBadge = (category?: string) => {
  switch (category?.toLowerCase()) {
    case "vip":
      return "bg-purple-100 text-purple-700";
    case "suite":
      return "bg-indigo-100 text-indigo-700";
    case "deluxe":
      return "bg-blue-100 text-blue-700";
    case "standard":
      return "bg-teal-100 text-teal-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

// ─── Detail Row helper ────────────────────────────────────────────────────────
const DetailRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  highlight?: boolean;
}> = ({ icon, label, value, highlight }) => (
  <div
    className={`flex items-start gap-3 py-3 border-b border-gray-100 last:border-0 ${highlight ? "bg-blue-50/50 -mx-6 px-6 rounded-lg" : ""}`}
  >
    <div className="mt-0.5 text-gray-400">{icon}</div>
    <div className="flex-1 min-w-0">
      <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">
        {label}
      </div>
      <div className="text-sm font-medium text-gray-800 break-words">
        {value}
      </div>
    </div>
  </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────────
const RoomBookingsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const limit = 10;

  // Fetch all bookings (using a large limit) to do frontend filtering/pagination
  const {
    data: allBookings,
    loading,
    error,
    refetch,
  } = useGetRoomBookings({ page: 1, limit: 5000 });

  // Frontend filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const { updateBooking, loading: updating } = useUpdateRoomBooking();
  const { deleteBooking, loading: deleting } = useDeleteRoomBooking();

  const [selectedBooking, setSelectedBooking] = useState<RoomBooking | null>(
    null,
  );
  const [selectedRoomQR, setSelectedRoomQR] = useState<{name: string, roomCode: string} | null>(null);
  const [modalMode, setModalMode] = useState<"view" | "edit">("view");
  const [formData, setFormData] = useState<BookingEditForm>({
    status: "",
    paid: 0,
    notes: "",
    mealPlanId: "",
    mealGuestCount: 0,
  });
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [bookingToDelete, setBookingToDelete] = useState<RoomBooking | null>(null);

  const { data: mealPlans } = useGetMealPlans({ isActive: true });

  useEffect(() => {
    if (selectedBooking) {
      setFormData({
        status: selectedBooking.status,
        paid: selectedBooking.paid,
        notes: selectedBooking.notes || "",
        mealPlanId: selectedBooking.mealPlanId ?? "",
        mealGuestCount: selectedBooking.mealGuestCount ?? 0,
      });
    }
  }, [selectedBooking]);

  const openDetails = (booking: RoomBooking) => {
    setSelectedBooking(booking);
    setModalMode("view");
  };

  const closeModal = () => {
    setSelectedBooking(null);
    setModalMode("view");
  };

  const handleDeleteClick = (booking: RoomBooking) => {
    setBookingToDelete(booking);
  };

  const confirmDelete = async () => {
    if (!bookingToDelete) return;
    setDeletingId(bookingToDelete.id);
    await deleteBooking(bookingToDelete.id, () => {
      setDeletingId(null);
      setBookingToDelete(null);
      refetch();
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBooking) return;
    const payload: any = {
      status: formData.status,
      paid: Number(formData.paid),
      notes: formData.notes,
    };
    // Meal plan change
    if (formData.mealPlanId !== (selectedBooking.mealPlanId ?? "")) {
      payload.mealPlanId = formData.mealPlanId || null;
    }
    if (formData.mealGuestCount > 0) {
      payload.mealGuestCount = formData.mealGuestCount;
    }
    await updateBooking(selectedBooking.id, payload, () => {
      closeModal();
      refetch();
    });
  };

  // Frontend filtering logic
  const filteredBookings = useMemo(() => {
    if (!allBookings) return [];
    let filtered = [...allBookings];

    if (statusFilter && statusFilter !== "all") {
      filtered = filtered.filter(
        (b) => b.status.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (b) =>
          b.userName.toLowerCase().includes(lowerSearch) ||
          (b.userEmail && b.userEmail.toLowerCase().includes(lowerSearch)) ||
          (b.userPhone && b.userPhone.includes(lowerSearch)) ||
          (b.room?.name && b.room.name.toLowerCase().includes(lowerSearch))
      );
    }

    if (fromDate) {
      const from = new Date(fromDate);
      filtered = filtered.filter((b) => new Date(b.checkInDate) >= from);
    }

    if (toDate) {
      const to = new Date(toDate);
      to.setHours(23, 59, 59, 999);
      filtered = filtered.filter((b) => new Date(b.checkInDate) <= to);
    }

    return filtered;
  }, [allBookings, searchTerm, statusFilter, fromDate, toDate]);

  // Frontend pagination logic
  const totalFiltered = filteredBookings.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / limit));
  const paginatedBookings = useMemo(() => {
    const startIndex = (page - 1) * limit;
    return filteredBookings.slice(startIndex, startIndex + limit);
  }, [filteredBookings, page, limit]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [searchTerm, statusFilter, fromDate, toDate]);

  if (loading && !allBookings)
    return <Loading message="Loading bookings..." size="large" />;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="glass-card rounded-2xl border border-white/40 p-5 md:p-6 shadow-sm">
        <h1 className="text-2xl md:text-3xl font-bold gradient-text bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-1">
          Room Bookings
        </h1>
        <p className="text-sm text-gray-600 font-medium">Manage reservations and guests</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 text-red-600 border border-red-200">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="glass-card rounded-2xl border border-white/40 p-4 sm:p-5 shadow-sm flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-center">
          <div className="relative w-full sm:w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-9 pr-3 py-1.5 border border-gray-200 rounded-xl leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition-colors"
              placeholder="Search by guest name, email, phone, or room..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-gray-500 font-medium">From</span>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="block pl-3 pr-3 py-1.5 text-sm border-gray-200 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-xl transition-colors bg-white border"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-gray-500 font-medium">To</span>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="block pl-3 pr-3 py-1.5 text-sm border-gray-200 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-xl transition-colors bg-white border"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="block w-full sm:w-36 pl-3 pr-8 py-1.5 text-sm border-gray-200 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-xl transition-colors border bg-white"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="checked-in">Checked In</option>
                <option value="checked-out">Checked Out</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl border border-white/40 shadow-xl overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="min-w-full">
            <thead>
              <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <th className="py-4 px-6 text-left text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Guest Info
                </th>
                <th className="py-4 px-6 text-center text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Room
                </th>
                <th className="py-4 px-6 text-center text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Dates
                </th>
                <th className="py-4 px-6 text-center text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Status
                </th>
                <th className="py-4 px-6 text-right text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Payment
                </th>
                <th className="py-4 px-6 text-right text-sm font-bold text-gray-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginatedBookings.map((booking, index) => (
                <tr
                  key={booking.id}
                  className="hover:bg-blue-50/50 transition-colors duration-150"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Guest */}
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-teal-500 flex items-center justify-center text-white shadow-md">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-gray-900">
                          {booking.userName}
                        </div>
                        <div className="text-xs text-gray-500">
                          {booking.userEmail || "No email"}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Room */}
                  <td className="py-4 px-6 text-center">
                    {booking.room ? (
                      <div className="flex flex-col items-center gap-1">
                        <div className="flex items-center gap-1 font-semibold text-gray-800 text-sm">
                          <BedDouble className="w-3.5 h-3.5 text-indigo-500" />
                          {booking.room.name}
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${getCategoryBadge(booking.room.category)}`}
                        >
                          {booking.room.category}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>

                  {/* Dates */}
                  <td className="py-4 px-6 text-center">
                    <div className="flex flex-col items-center text-sm text-gray-700">
                      <div className="flex items-center gap-1">
                        <CalendarDays className="w-3 h-3 text-gray-400" />
                        <span>
                          {new Date(booking.checkInDate).toLocaleDateString()}
                        </span>
                      </div>
                      <span className="text-gray-400 text-xs">to</span>
                      <div className="flex items-center gap-1">
                        <CalendarDays className="w-3 h-3 text-gray-400" />
                        <span>
                          {new Date(booking.checkOutDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-4 px-6 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${getStatusColor(booking.status)}`}
                    >
                      {booking.status}
                    </span>
                  </td>

                  {/* Payment */}
                  <td className="py-4 px-6 text-right">
                    <div className="flex flex-col items-end">
                      <span className="font-bold text-gray-900">
                        ৳{booking.total}
                      </span>
                      <div
                        className={`text-xs flex items-center gap-1 ${booking.balance > 0 ? "text-red-600" : "text-green-600"}`}
                      >
                        <CreditCard className="w-3 h-3" />
                        {booking.balance > 0
                          ? `Due: ৳${booking.balance}`
                          : "Paid"}
                      </div>
                    </div>
                  </td>

                  {/* Actions — Details + QR + Delete */}
                  <td className="py-4 px-6 text-right">
                    <div className="flex justify-end gap-2">
                      {booking.room && booking.room.roomCode && (
                        <button
                          onClick={() => setSelectedRoomQR({ name: booking.room!.name, roomCode: booking.room!.roomCode })}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Login QR Code"
                        >
                          <QrCode className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => openDetails(booking)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(booking)}
                        disabled={deleting && deletingId === booking.id}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                        title="Delete Booking"
                      >
                        {deleting && deletingId === booking.id ? (
                          <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && paginatedBookings.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-500">
                    No bookings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="p-4 border-t border-gray-200">
            <SimplePagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={totalFiltered}
              itemsPerPage={limit}
              onPageChange={setPage}
              onItemsPerPageChange={() => {}}
            />
          </div>
        )}
      </div>

      {/* ── Details / Edit Modal ─────────────────────────────────────────────── */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
          <div className="glass-card rounded-2xl border border-white/40 shadow-2xl w-full max-w-2xl bg-white overflow-hidden animate-scaleIn flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-5 flex justify-between items-center flex-shrink-0">
              <div>
                <h3 className="text-xl font-bold text-white">
                  {modalMode === "view" ? "Booking Details" : "Edit Booking"}
                </h3>
                <p className="text-blue-100 text-xs mt-0.5">
                  #{selectedBooking.id.slice(-8).toUpperCase()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {modalMode === "view" && (
                  <button
                    onClick={() => setModalMode("edit")}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white text-sm font-semibold rounded-lg transition-colors"
                    title="Edit Booking"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                )}
                {modalMode === "edit" && (
                  <button
                    onClick={() => setModalMode("view")}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white text-sm font-semibold rounded-lg transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    View
                  </button>
                )}
                <button
                  onClick={closeModal}
                  className="text-white/80 hover:text-white transition-colors ml-1"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto flex-1 custom-scrollbar">
              {/* ── VIEW MODE ─────────────────────────────────────────────── */}
              {modalMode === "view" && (
                <div className="p-6 space-y-6">
                  {/* Status + Balance summary bar */}
                  <div className="flex flex-wrap gap-3">
                    <span
                      className={`px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wide ${getStatusColor(selectedBooking.status)}`}
                    >
                      {selectedBooking.status}
                    </span>
                    {selectedBooking.balance > 0 ? (
                      <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-red-100 text-red-700">
                        Due: ৳{selectedBooking.balance}
                      </span>
                    ) : (
                      <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-green-100 text-green-700">
                        Fully Paid
                      </span>
                    )}
                  </div>

                  {/* Two-column grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Guest Info */}
                    <div className="bg-gray-50 rounded-xl p-4">
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
                        Guest Information
                      </h4>
                      <DetailRow
                        icon={<User className="w-4 h-4" />}
                        label="Name"
                        value={selectedBooking.userName}
                      />
                      <DetailRow
                        icon={<Mail className="w-4 h-4" />}
                        label="Email"
                        value={selectedBooking.userEmail || "—"}
                      />
                      <DetailRow
                        icon={<Phone className="w-4 h-4" />}
                        label="Phone"
                        value={selectedBooking.userPhone || "—"}
                      />
                    </div>

                    {/* Room Info */}
                    <div className="bg-gray-50 rounded-xl p-4">
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
                        Room Information
                      </h4>
                      <DetailRow
                        icon={<BedDouble className="w-4 h-4" />}
                        label="Room"
                        value={selectedBooking.room?.name ?? "—"}
                      />
                      <DetailRow
                        icon={<Tag className="w-4 h-4" />}
                        label="Category"
                        value={
                          selectedBooking.room?.category ? (
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${getCategoryBadge(selectedBooking.room.category)}`}
                            >
                              {selectedBooking.room.category}
                            </span>
                          ) : (
                            "—"
                          )
                        }
                      />
                      <DetailRow
                        icon={<Hash className="w-4 h-4" />}
                        label="Room ID"
                        value={
                          <span className="font-mono text-xs text-gray-500">
                            {selectedBooking.roomId.slice(-10)}
                          </span>
                        }
                      />
                    </div>

                    {/* Stay Details */}
                    <div className="bg-gray-50 rounded-xl p-4">
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
                        Stay Details
                      </h4>
                      <DetailRow
                        icon={<CalendarDays className="w-4 h-4" />}
                        label="Check-in"
                        value={new Date(
                          selectedBooking.checkInDate,
                        ).toLocaleDateString("en-US", {
                          weekday: "short",
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      />
                      <DetailRow
                        icon={<CalendarDays className="w-4 h-4" />}
                        label="Check-out"
                        value={new Date(
                          selectedBooking.checkOutDate,
                        ).toLocaleDateString("en-US", {
                          weekday: "short",
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      />
                      <DetailRow
                        icon={<Clock className="w-4 h-4" />}
                        label="Nights"
                        value={`${selectedBooking.numberOfNights} night${selectedBooking.numberOfNights !== 1 ? "s" : ""}`}
                      />
                    </div>

                    {/* Payment Breakdown */}
                    <div className="bg-gray-50 rounded-xl p-4">
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
                        Payment Breakdown
                      </h4>
                      <DetailRow
                        icon={<Banknote className="w-4 h-4" />}
                        label="Room Price / Night"
                        value={`৳${selectedBooking.roomPrice}`}
                      />
                      <DetailRow
                        icon={<Banknote className="w-4 h-4" />}
                        label="Room Subtotal"
                        value={`৳${(selectedBooking.roomSubtotal ?? selectedBooking.roomPrice * selectedBooking.numberOfNights).toLocaleString()}`}
                      />
                      {selectedBooking.mealPlanId && (
                        <DetailRow
                          icon={<UtensilsCrossed className="w-4 h-4" />}
                          label="Meal Subtotal"
                          value={<span className="text-indigo-700 font-semibold">৳{selectedBooking.mealSubtotal?.toLocaleString()}</span>}
                        />
                      )}
                      <DetailRow
                        icon={<Banknote className="w-4 h-4" />}
                        label="Subtotal"
                        value={`৳${selectedBooking.subtotal}`}
                      />
                      <DetailRow
                        icon={<Banknote className="w-4 h-4" />}
                        label="Discount"
                        value={
                          selectedBooking.discount > 0 ? (
                            <span className="text-green-600">
                              -৳{selectedBooking.discount}
                            </span>
                          ) : (
                            "৳0"
                          )
                        }
                      />
                      <DetailRow
                        icon={<CreditCard className="w-4 h-4" />}
                        label="Total"
                        value={
                          <span className="font-bold text-gray-900 text-base">
                            ৳{selectedBooking.total}
                          </span>
                        }
                        highlight
                      />
                      <DetailRow
                        icon={<CreditCard className="w-4 h-4" />}
                        label="Paid"
                        value={
                          <span className="text-green-700 font-semibold">
                            ৳{selectedBooking.paid}
                          </span>
                        }
                      />
                      <DetailRow
                        icon={<CreditCard className="w-4 h-4" />}
                        label="Balance Due"
                        value={
                          <span
                            className={
                              selectedBooking.balance > 0
                                ? "text-red-600 font-bold"
                                : "text-green-600 font-semibold"
                            }
                          >
                            {selectedBooking.balance > 0
                              ? `৳${selectedBooking.balance}`
                              : "Cleared"}
                          </span>
                        }
                      />
                    </div>
                  </div>

                  {/* Meal Snapshot */}
                  {selectedBooking.mealPlanId && (
                    <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
                      <h4 className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                        <UtensilsCrossed className="w-3.5 h-3.5" /> Meal Plan Snapshot
                      </h4>
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-2 items-center">
                          <span className="font-semibold text-gray-800">{selectedBooking.mealPlanName}</span>
                          {selectedBooking.mealPlanType && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700 uppercase">
                              {selectedBooking.mealPlanType}
                            </span>
                          )}
                          {selectedBooking.mealPricingType && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-100 text-purple-700">
                              {selectedBooking.mealPricingType.replace(/_/g, " ")}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm">
                          <span className="text-gray-600">
                            Rate: <strong>৳{selectedBooking.mealPrice?.toLocaleString()}</strong>
                          </span>
                          <span className="text-gray-600">
                            Guests: <strong>{selectedBooking.mealGuestCount}</strong>
                          </span>
                          <span className="text-gray-600">
                            Meal Total: <strong className="text-indigo-700">৳{selectedBooking.mealSubtotal?.toLocaleString()}</strong>
                          </span>
                        </div>
                        {selectedBooking.mealItems && selectedBooking.mealItems.length > 0 && (
                          <div className="pt-2">
                            <p className="text-xs font-semibold text-gray-500 mb-1.5">Items included:</p>
                            <div className="flex flex-wrap gap-1.5">
                              {selectedBooking.mealItems.map((item, i) => (
                                <span
                                  key={i}
                                  className="px-2.5 py-1 bg-white rounded-lg border border-indigo-200 text-xs text-gray-700 font-medium"
                                  title={item.description}
                                >
                                  {item.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Notes */}
                  {selectedBooking.notes && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="w-4 h-4 text-amber-600" />
                        <span className="text-xs font-bold text-amber-700 uppercase tracking-widest">
                          Notes
                        </span>
                      </div>
                      <p className="text-sm text-amber-900">
                        {selectedBooking.notes}
                      </p>
                    </div>
                  )}

                  {/* Timestamps */}
                  <div className="flex flex-wrap gap-4 text-xs text-gray-400 pt-2 border-t border-gray-100">
                    <span>
                      Created:{" "}
                      {new Date(selectedBooking.createdAt).toLocaleString()}
                    </span>
                    <span>
                      Updated:{" "}
                      {new Date(selectedBooking.updatedAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}

              {/* ── EDIT MODE ─────────────────────────────────────────────── */}
              {modalMode === "edit" && (
                <form onSubmit={handleUpdate} className="p-6 space-y-6">
                  {/* Quick summary */}
                  <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                    <BedDouble className="w-5 h-5 text-blue-500 flex-shrink-0" />
                    <div>
                      <div className="font-semibold text-gray-800 text-sm">
                        {selectedBooking.room?.name ?? "Room"} —{" "}
                        {selectedBooking.userName}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(
                          selectedBooking.checkInDate,
                        ).toLocaleDateString()}{" "}
                        →{" "}
                        {new Date(
                          selectedBooking.checkOutDate,
                        ).toLocaleDateString()}{" "}
                        ({selectedBooking.numberOfNights} nights)
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value })
                      }
                      className="input-field w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="checked-in">Checked In</option>
                      <option value="checked-out">Checked Out</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">
                      Total Paid (৳)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.paid}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          paid: parseFloat(e.target.value),
                        })
                      }
                      className="input-field w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200"
                    />
                    <p className="text-xs text-gray-500">
                      Total booking amount: ৳{selectedBooking.total} — Balance:{" "}
                      ৳
                      {Math.max(
                        0,
                        selectedBooking.total - Number(formData.paid),
                      )}
                    </p>
                  </div>

                  {/* Meal Plan change */}
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                      <UtensilsCrossed className="w-4 h-4 text-indigo-500" />
                      Meal Plan
                    </label>
                    <select
                      value={formData.mealPlanId}
                      onChange={(e) =>
                        setFormData({ ...formData, mealPlanId: e.target.value })
                      }
                      className="input-field w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200"
                    >
                      <option value="">-- No meal plan --</option>
                      {mealPlans?.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — ৳{p.price} ({p.pricingType.replace(/_/g, " ")})
                        </option>
                      ))}
                    </select>
                    {selectedBooking?.mealPlanId && !formData.mealPlanId && (
                      <p className="text-xs text-amber-600">
                        Setting to empty will remove the meal plan from this booking.
                      </p>
                    )}
                  </div>

                  {formData.mealPlanId && (
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-gray-400" />
                        Meal Guest Count (0 = use booking guest count)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.mealGuestCount}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            mealGuestCount: parseInt(e.target.value) || 0,
                          })
                        }
                        className="input-field w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200"
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">
                      Notes
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData({ ...formData, notes: e.target.value })
                      }
                      className="input-field w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 h-24 resize-none"
                      placeholder="Add notes..."
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <Button
                      variant="secondary"
                      onClick={() => setModalMode("view")}
                      type="button"
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="primary"
                      loading={updating}
                      type="submit"
                      icon={<CheckCircle className="w-4 h-4" />}
                    >
                      Save Changes
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={!!bookingToDelete}
        onClose={() => setBookingToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Booking"
        message={
          <>
            Are you sure you want to delete this booking?
            {bookingToDelete && (
              <span className="block mt-2 text-sm text-gray-700">
                Guest: <strong>{bookingToDelete.userName}</strong><br/>
                Room: <strong>{bookingToDelete.room?.name ?? "—"}</strong>
              </span>
            )}
            <span className="block mt-2 text-sm text-red-500 font-semibold">
              This action cannot be undone.
            </span>
          </>
        }
        isDeleting={deleting && deletingId === bookingToDelete?.id}
      />

      {/* QR Code Modal */}
      {selectedRoomQR && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
          <div className="glass-card rounded-2xl border border-white/40 shadow-2xl w-full max-w-sm flex flex-col items-center p-8 relative animate-scaleIn bg-white">
            <button
              onClick={() => setSelectedRoomQR(null)}
              className="absolute right-4 top-4 p-2 rounded-full hover:bg-gray-100 text-gray-500 hover:text-red-500 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Room Login
            </h3>
            <p className="text-gray-500 mb-6 text-center">
              Scan this QR code with the mobile app to log in as{" "}
              <span className="font-semibold text-blue-600">
                {selectedRoomQR.name}
              </span>
            </p>

            <div className="p-4 bg-white rounded-2xl shadow-inner border border-gray-200 mb-4">
              <QRCode value={selectedRoomQR.roomCode} size={256} level="H" />
            </div>

            <p className="text-xs text-gray-400 mt-4 text-center max-w-xs">
              This code allows access to room-specific features. Keep it secure.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomBookingsPage;
