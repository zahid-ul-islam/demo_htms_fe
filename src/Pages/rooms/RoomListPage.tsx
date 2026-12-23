import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BedDouble, QrCode, Search, Hotel, X, Edit, Trash2, CheckCircle, Tag } from "lucide-react";
import QRCode from "react-qr-code";
import { useGetRooms, Room } from "../../hooks/useGetRooms";
import Loading from "../../components/common/Loading";
import SimplePagination from "../../components/common/SimplePagination";
import ConfirmDeleteModal from "../../components/common/ConfirmDeleteModal";
import { useDeleteRoom } from "../../hooks/useDeleteRoom";
import { useUpdateRoom } from "../../hooks/useUpdateRoom";
import Button from "../../components/common/Button";

const RoomListPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedRoomQR, setSelectedRoomQR] = useState<Room | null>(null);

  const {
    data: allRooms,
    loading,
    error,
    refetch,
  } = useGetRooms({ page: 1, limit: 1000 }); // Fetch all rooms for local filtering

  const { deleteRoom, isLoading: isDeleting } = useDeleteRoom();
  const { updateRoom, isLoading: isUpdating } = useUpdateRoom();

  const [roomToDelete, setRoomToDelete] = useState<Room | null>(null);
  const [roomToEdit, setRoomToEdit] = useState<Room | null>(null);
  const [editFormData, setEditFormData] = useState({ name: "", category: "", status: "", initialPrice: 0 });

  const handleEditClick = (room: Room) => {
    setRoomToEdit(room);
    setEditFormData({ name: room.name, category: room.category || "standard", status: room.status, initialPrice: room.initialPrice ?? 0 });
  };

  const handleDeleteClick = (room: Room) => {
    setRoomToDelete(room);
  };

  const confirmDelete = async () => {
    if (!roomToDelete) return;
    await deleteRoom(roomToDelete.id, () => {
      setRoomToDelete(null);
      refetch();
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomToEdit) return;
    await updateRoom(roomToEdit.id, editFormData, () => {
      setRoomToEdit(null);
      refetch();
    });
  };

  // Get unique categories for filter
  const categories = React.useMemo(() => {
    if (!allRooms) return [];
    const cats = allRooms
      .map((r) => r.category)
      .filter((c): c is string => !!c);
    return Array.from(new Set(cats)).sort();
  }, [allRooms]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-100 text-green-700";
      case "booked":
        return "bg-blue-100 text-blue-700 font-bold border border-blue-200";
      case "unavailable":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const filteredRooms = React.useMemo(() => {
    if (!allRooms) return [];
    return allRooms.filter((room) => {
      const matchesSearch =
        room.name.toLowerCase().includes(search.toLowerCase()) ||
        room.id.toLowerCase().includes(search.toLowerCase()) ||
        (room.roomCode &&
          room.roomCode.toLowerCase().includes(search.toLowerCase()));

      const matchesStatus =
        statusFilter === "all" || room.status === statusFilter;

      const matchesCategory =
        categoryFilter === "all" || room.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [allRooms, search, statusFilter, categoryFilter]);

  const total = filteredRooms.length;
  const totalPages = Math.ceil(total / limit);
  const rooms = filteredRooms.slice((page - 1) * limit, page * limit);

  if (loading && !allRooms)
    return <Loading message="Loading rooms..." size="large" />;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="glass-card rounded-2xl border border-white/40 p-5 md:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold gradient-text bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-1">
              Room Management
            </h1>
            <p className="text-sm text-gray-600 font-medium">Manage hotel rooms and availability</p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* Search */}
            <div className="flex items-center gap-2 bg-white/70 backdrop-blur-md rounded-xl px-3 py-2 border border-white/60 shadow-sm focus-within:ring-2 focus-within:ring-blue-500/20 transition-all w-full md:w-56">
              <Search className="w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search rooms..."
                className="bg-transparent border-none outline-none text-gray-700 placeholder-gray-400 w-full text-sm"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1); // Reset to first page on search
                }}
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Type Filter */}
            <div className="flex items-center gap-2 bg-white/70 backdrop-blur-md rounded-xl px-3 py-1.5 border border-white/60 shadow-sm w-full sm:w-auto">
              <BedDouble className="w-4 h-4 text-gray-400" />
              <select
                className="bg-transparent border-none outline-none text-gray-700 font-medium cursor-pointer text-sm py-1"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All Types</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Availability Filter */}
            <div className="flex items-center gap-2 bg-white/70 backdrop-blur-md rounded-xl px-3 py-1.5 border border-white/60 shadow-sm w-full sm:w-auto">
              <Hotel className="w-4 h-4 text-gray-400" />
              <select
                className="bg-transparent border-none outline-none text-gray-700 font-medium cursor-pointer text-sm py-1"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1); // Reset to first page on filter
                }}
              >
                <option value="all">All Status</option>
                <option value="available">Available</option>
                <option value="booked">Booked</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 text-red-600 border border-red-200 shadow-sm flex items-center gap-3">
          <X className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Content */}
      <div className="glass-card rounded-2xl border border-white/40 shadow-xl overflow-hidden bg-white/30 backdrop-blur-sm">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="min-w-full">
            <thead>
              <tr className="bg-gradient-to-r from-gray-50/80 to-gray-100/80 border-b border-gray-200/50">
                <th className="py-5 px-6 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">
                  Room Details
                </th>
                <th className="py-5 px-6 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">
                  Status
                </th>
                <th className="py-5 px-6 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">
                  Category
                </th>
                <th className="py-5 px-6 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">
                  Nightly Rate
                </th>
                <th className="py-5 px-6 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">
                  Code
                </th>
                <th className="py-5 px-6 text-right text-xs font-bold text-gray-500 uppercase tracking-widest">
                  Created
                </th>
                <th className="py-5 px-6 text-right text-xs font-bold text-gray-500 uppercase tracking-widest">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white/40 divide-y divide-gray-200/50">
              {rooms.map((room, index) => (
                <tr
                  key={room.id}
                  className="hover:bg-blue-50/40 transition-all duration-200 group"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <td className="py-5 px-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
                        <BedDouble className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 text-lg">
                          {room.name}
                        </div>
                        <div className="text-xs font-mono text-gray-400">
                          ID: {room.id.slice(-8).toUpperCase()}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <span
                      className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm ${getStatusColor(room.status)}`}
                    >
                      {room.status}
                    </span>
                  </td>
                  <td className="py-5 px-6">
                    <div className="flex items-center gap-2 text-gray-700">
                      <Hotel className="w-4 h-4 text-gray-400" />
                      <span className="capitalize font-medium">
                        {room.category || "Standard"}
                      </span>
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <div className="flex items-center gap-2 text-gray-700">
                      <Tag className="w-4 h-4 text-emerald-400" />
                      <span className="font-semibold text-emerald-700">
                        ৳{(room.initialPrice ?? 0).toLocaleString()}
                      </span>
                      <span className="text-xs text-gray-400">/night</span>
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <div className="flex items-center">
                      {room.status === "booked" ? (
                        <button
                          onClick={() => setSelectedRoomQR(room)}
                          className="px-4 py-2 bg-white hover:bg-blue-600 text-blue-600 hover:text-white border border-blue-100 hover:border-blue-600 rounded-xl transition-all flex items-center gap-2 font-bold text-xs shadow-sm"
                          title="View Login QR Code"
                        >
                          <QrCode className="w-4 h-4" />
                          <span>SCAN LOGIN QR</span>
                        </button>
                      ) : (
                        <span className="text-gray-400 text-xs italic">Not Booked</span>
                      )}
                    </div>
                  </td>
                  <td className="py-5 px-6 text-right text-sm text-gray-500 font-medium">
                    {new Date(room.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className="py-5 px-6 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleEditClick(room)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit Room"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(room)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Room"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && rooms.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center text-gray-300">
                        <Search className="w-8 h-8" />
                      </div>
                      <p className="text-gray-500 font-medium">
                        No rooms match your search criteria.
                      </p>
                      <button
                        onClick={() => {
                          setSearch("");
                          setStatusFilter("all");
                          setCategoryFilter("all");
                        }}
                        className="text-blue-600 hover:underline text-sm font-semibold"
                      >
                        Clear all filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="p-6 bg-white/50 border-t border-gray-200/50">
            <SimplePagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={total}
              itemsPerPage={limit}
              onPageChange={setPage}
              onItemsPerPageChange={(newLimit) => {
                setLimit(newLimit);
                setPage(1); // Reset to first page when limit changes
              }}
            />
          </div>
        )}
      </div>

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

      {/* Edit Room Modal */}
      {roomToEdit && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn">
          <div className="glass-card rounded-2xl border border-white/40 shadow-2xl w-full max-w-md bg-white overflow-hidden animate-scaleIn flex flex-col">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-5 flex justify-between items-center flex-shrink-0">
              <h3 className="text-xl font-bold text-white">Edit Room</h3>
              <button
                onClick={() => setRoomToEdit(null)}
                className="text-white/80 hover:text-white transition-colors ml-1"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Room Name</label>
                <input
                  type="text"
                  required
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  className="input-field w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Category</label>
                <select
                  value={editFormData.category}
                  onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                  className="input-field w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 capitalize"
                >
                  <option value="standard">Standard</option>
                  <option value="deluxe">Deluxe</option>
                  <option value="suite">Suite</option>
                  <option value="vip">VIP</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">Status</label>
                <select
                  value={editFormData.status}
                  onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                  className="input-field w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 capitalize"
                >
                  <option value="available">Available</option>
                  <option value="booked">Booked</option>
                  <option value="unavailable">Unavailable</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-emerald-500" />
                  Default Nightly Rate
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-gray-500 font-medium">৳</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editFormData.initialPrice}
                    onChange={(e) => setEditFormData({ ...editFormData, initialPrice: parseFloat(e.target.value) || 0 })}
                    className="input-field w-full pl-8 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                </div>
                <p className="text-xs text-gray-500">Used as fallback when a booking does not specify a custom room price.</p>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="secondary" onClick={() => setRoomToEdit(null)} type="button">
                  Cancel
                </Button>
                <Button variant="primary" loading={isUpdating} type="submit" icon={<CheckCircle className="w-4 h-4" />}>
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={!!roomToDelete}
        onClose={() => setRoomToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Room"
        message={
          <>
            Are you sure you want to delete this room?
            {roomToDelete && (
              <span className="block mt-2 text-sm text-gray-700">
                Room: <strong>{roomToDelete.name}</strong>
              </span>
            )}
            <span className="block mt-2 text-sm text-red-500 font-semibold">
              This action cannot be undone.
            </span>
          </>
        }
        isDeleting={isDeleting}
      />
    </div>
  );
};

export default RoomListPage;
