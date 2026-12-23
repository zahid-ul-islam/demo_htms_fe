import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useGetHotels } from "../../hooks/useGetHotels";
import { useAuth } from "../../context/AuthContext";
import { useGetServiceTemplateList } from "../../hooks/useGetServiceTemplate";
import { useAssignServiceTemplate } from "../../hooks/useAssignServiceTemplate";
import {
  Search,
  Eye,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Building2,
  LayoutTemplate,
  X,
  CheckCircle2,
  Mail,
  Phone,
  MapPin,
  Star,
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../../config/api";

// Removed unused ServiceTemplate interface

const HotelListPage: React.FC = () => {
  const navigate = useNavigate();
  const { impersonateHotelAdmin } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(20);
  const [searchTerm, setSearchTerm] = useState("");

  // Assignment Modal State
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedHotelForAssign, setSelectedHotelForAssign] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [assignedTemplateIds, setAssignedTemplateIds] = useState<string[]>([]);
  const [isLoadingAssigned, setIsLoadingAssigned] = useState(false);

  const { data, isLoading, error } = useGetHotels({
    limit,
    page: currentPage,
  });

  const { data: templatesData } = useGetServiceTemplateList({
    limit: 100,
    page: 1,
  });

  const { mutateAsync: assignTemplate, isPending: isAssigning } =
    useAssignServiceTemplate();

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (data && currentPage < data.totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleActAsAdmin = (hotelId: string, hotelName: string) => {
    impersonateHotelAdmin(hotelId, hotelName);
    navigate("/");
  };

  const handleOpenAssignModal = (hotelId: string, hotelName: string) => {
    setSelectedHotelForAssign({ id: hotelId, name: hotelName });
    setIsAssignModalOpen(true);
    setSelectedTemplateId("");
  };

  const handleCloseAssignModal = () => {
    setIsAssignModalOpen(false);
    setSelectedHotelForAssign(null);
    setSelectedTemplateId("");
    setAssignedTemplateIds([]);
  };

  // Fetch already assigned templates for the selected hotel in modal
  useEffect(() => {
    let active = true;
    if (!selectedHotelForAssign?.id || !isAssignModalOpen) {
      setAssignedTemplateIds([]);
      return;
    }

    const fetchAssigned = async () => {
      setIsLoadingAssigned(true);
      try {
        const res = await api.get(
          `/dynamic-services/hotel/${selectedHotelForAssign.id}`,
          {
            params: { limit: 1000, page: 1 },
          },
        );
        const list = Array.isArray(res?.data?.data)
          ? res.data.data
          : Array.isArray(res?.data)
            ? res.data
            : [];
        const ids = list
          .map(
            (t: {
              serviceTemplateId?: string;
              templateId?: string;
              id?: string;
            }) => t?.serviceTemplateId || t?.templateId || t?.id,
          )
          .filter(Boolean);
        if (active) setAssignedTemplateIds(ids as string[]);
      } catch (err) {
        console.error("Error fetching assigned templates:", err);
      } finally {
        if (active) setIsLoadingAssigned(false);
      }
    };

    fetchAssigned();
    return () => {
      active = false;
    };
  }, [selectedHotelForAssign, isAssignModalOpen]);

  const handleConfirmAssign = async () => {
    if (!selectedHotelForAssign || !selectedTemplateId) return;

    try {
      await assignTemplate({
        hotelId: selectedHotelForAssign.id,
        serviceTemplateId: selectedTemplateId,
      });
      toast.success("Service assigned successfully");
      handleCloseAssignModal();
    } catch {
      toast.error("Failed to assign service");
    }
  };

  // Filter hotels by substring (case-insensitive) across common fields
  const filteredHotels = useMemo(() => {
    const list = data?.hotels || [];
    const term = searchTerm.trim().toLowerCase();
    if (!term) return list;
    return list.filter((hotel) => {
      const fields = [
        hotel.name,
        hotel.hotelDetails?.address || hotel.address,
        hotel.hotelDetails?.email,
        hotel.hotelDetails?.contact,
        hotel.hotelDetails?.level,
      ];
      return fields.some(
        (f) => typeof f === "string" && f.toLowerCase().includes(term),
      );
    });
  }, [data?.hotels, searchTerm]);

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-3">
        <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-blue-200 border-t-blue-600"></div>
        <p className="text-sm text-gray-500 font-medium">Loading hotels...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 max-w-lg mx-auto mt-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <span className="text-red-600 text-lg">!</span>
          </div>
          <div className="text-red-800 text-sm">
            Error loading hotels:{" "}
            {error instanceof Error ? error.message : "Unknown error"}
          </div>
        </div>
      </div>
    );
  }

  if (!data || !data.hotels || data.hotels.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-12 text-center max-w-md mx-auto mt-8">
        <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <div className="text-gray-600 font-medium">No hotels found</div>
        <p className="text-gray-400 text-sm mt-1">
          Hotels will appear here once created.
        </p>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 max-w-[1600px] mx-auto animate-fadeIn">
      {/* Header Section */}
      <div className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Property Registry
          </h1>
          <p className="text-gray-500 mt-1 text-base font-medium">
            Managed {data.hotels.length} hotels across the system
          </p>
        </div>
        <div className="relative w-full max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, address, or email..."
            className="w-full pl-12 pr-4 py-3.5 border-none bg-white rounded-2xl shadow-sm ring-1 ring-gray-200 focus:ring-2 focus:ring-blue-500 transition-all duration-200 text-gray-700"
          />
        </div>
      </div>

      {/* Cards (mobile) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 xl:hidden">
        {filteredHotels.map((hotel) => (
          <div
            key={hotel.id}
            className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group"
          >
            <div className="p-6">
              <div className="flex items-start gap-4 mb-6">
                {hotel.hotelDetails?.logo ? (
                  <img
                    src={hotel.hotelDetails.logo}
                    alt={hotel.name}
                    className="h-16 w-16 rounded-2xl object-cover ring-4 ring-gray-50"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-2xl bg-blue-50 flex items-center justify-center border-2 border-dashed border-blue-200">
                    <Building2 className="w-8 h-8 text-blue-400" />
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {hotel.name}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-1 text-amber-500">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-xs font-bold uppercase tracking-wider">
                      {hotel.hotelDetails?.level || "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-start gap-3 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 mt-0.5 text-gray-400 flex-shrink-0" />
                  <span className="line-clamp-2">
                    {hotel.hotelDetails?.address || hotel.address}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className="truncate">
                    {hotel.hotelDetails?.email || "No email"}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span>{hotel.hotelDetails?.contact || "No contact"}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleOpenAssignModal(hotel.id, hotel.name)}
                  className="flex items-center justify-center gap-2 py-3 px-4 bg-indigo-50 text-indigo-700 rounded-2xl font-bold text-sm hover:bg-indigo-100 transition-colors shrink-0"
                >
                  <LayoutTemplate className="w-4 h-4" />
                  Assign
                </button>
                <button
                  onClick={() => handleActAsAdmin(hotel.id, hotel.name)}
                  className="flex items-center justify-center gap-2 py-3 px-4 bg-orange-500 text-white rounded-2xl font-bold text-sm hover:bg-orange-600 transition-all shadow-lg shadow-orange-100"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Act as Admin
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden xl:block bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100">
              <th className="pl-8 pr-4 py-5 font-bold text-gray-500 text-xs uppercase tracking-widest">
                Hotel Profile
              </th>
              <th className="px-4 py-5 font-bold text-gray-500 text-xs uppercase tracking-widest text-center">
                Standard
              </th>
              <th className="px-4 py-5 font-bold text-gray-500 text-xs uppercase tracking-widest">
                Address
              </th>
              <th className="px-4 py-5 font-bold text-gray-500 text-xs uppercase tracking-widest">
                Contact Info
              </th>
              <th className="pr-8 pl-4 py-5 font-bold text-gray-500 text-xs uppercase tracking-widest text-right">
                Management
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredHotels.map((hotel) => (
              <tr
                key={hotel.id}
                className="hover:bg-blue-50/30 transition-colors duration-200 group"
              >
                <td className="pl-8 pr-4 py-6">
                  <div className="flex items-center gap-4">
                    {hotel.hotelDetails?.logo ? (
                      <img
                        src={hotel.hotelDetails.logo}
                        className="h-14 w-14 rounded-2xl object-cover ring-2 ring-transparent group-hover:ring-blue-100 transition-all"
                      />
                    ) : (
                      <div className="h-14 w-14 rounded-2xl bg-gray-100 flex items-center justify-center border border-gray-200">
                        <Building2 className="w-6 h-6 text-gray-400" />
                      </div>
                    )}
                    <div>
                      <div className="font-extrabold text-gray-900 group-hover:text-blue-700 transition-colors">
                        {hotel.name}
                      </div>
                      <div className="text-xs text-gray-400 font-medium">
                        ID: {hotel.id.slice(-8).toUpperCase()}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-6 text-center">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-600 text-[10px] font-black uppercase tracking-tighter border border-amber-100">
                    <Star className="w-3 h-3 fill-current" />
                    {hotel.hotelDetails?.level || "N/A"}
                  </span>
                </td>
                <td className="px-4 py-6 max-w-xs">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-gray-300 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                      {hotel.hotelDetails?.address || hotel.address}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-6">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail className="w-3.5 h-3.5 text-gray-300" />
                      {hotel.hotelDetails?.email || "N/A"}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                      <Phone className="w-3.5 h-3.5 text-gray-300" />
                      {hotel.hotelDetails?.contact || "N/A"}
                    </div>
                  </div>
                </td>
                <td className="pr-8 pl-4 py-6">
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() =>
                        handleOpenAssignModal(hotel.id, hotel.name)
                      }
                      className="p-3 bg-white border border-gray-200 text-indigo-600 rounded-2xl hover:bg-indigo-600 hover:text-white hover:border-indigo-600 hover:shadow-xl hover:shadow-indigo-100 transition-all duration-300"
                      title="Assign Services"
                    >
                      <LayoutTemplate className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => navigate(`/hotel/${hotel.id}/services`)}
                      className="p-3 bg-white border border-gray-200 text-blue-600 rounded-2xl hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:shadow-xl hover:shadow-blue-100 transition-all duration-300"
                      title="View Services"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleActAsAdmin(hotel.id, hotel.name)}
                      className="flex items-center gap-2 py-3 px-5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:shadow-2xl hover:shadow-orange-200 transition-all active:scale-95 shadow-lg shadow-orange-100"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Act as Admin
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {data.totalPages > 1 && (
        <div className="mt-10 flex items-center justify-between px-2">
          <button
            onClick={handlePrevious}
            disabled={currentPage === 1}
            className="flex items-center gap-2 py-3 px-6 rounded-2xl bg-white border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft className="w-5 h-5" /> Previous
          </button>
          <div className="flex gap-2">
            {[...Array(data.totalPages)].map((_, i) => (
              <button
                key={i + 1}
                onClick={() => handlePageChange(i + 1)}
                className={`w-12 h-12 rounded-2xl font-bold transition-all ${
                  currentPage === i + 1
                    ? "bg-blue-600 text-white shadow-xl shadow-blue-200"
                    : "bg-white border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-500"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            onClick={handleNext}
            disabled={currentPage === data.totalPages}
            className="flex items-center gap-2 py-3 px-6 rounded-2xl bg-white border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            Next <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* service assignment modal */}
      {isAssignModalOpen && selectedHotelForAssign && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-md animate-fadeIn"
            onClick={handleCloseAssignModal}
          />

          <div className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden animate-scaleIn border border-white/20">
            {/* Modal Header */}
            <div className="px-8 py-8 bg-gradient-to-br from-indigo-600 to-violet-700 text-white">
              <div className="flex justify-between items-start mb-4">
                <div className="w-16 h-16 rounded-3xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-inner">
                  <LayoutTemplate className="w-8 h-8" />
                </div>
                <button
                  onClick={handleCloseAssignModal}
                  className="p-2 hover:bg-white/20 rounded-2xl transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <h2 className="text-3xl font-black tracking-tight leading-none mb-2">
                Assign Services
              </h2>
              <p className="text-indigo-100 font-medium opacity-80">
                Property: {selectedHotelForAssign.name}
              </p>
            </div>

            <div className="p-8">
              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                Available Templates
              </label>

              <div className="space-y-3 mt-4 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                {templatesData?.data?.map((template) => {
                  const isAssigned = assignedTemplateIds.includes(template.id);
                  const isSelected = selectedTemplateId === template.id;

                  return (
                    <button
                      key={template.id}
                      disabled={isAssigned || isLoadingAssigned}
                      onClick={() => setSelectedTemplateId(template.id)}
                      className={`w-full flex items-center justify-between p-5 rounded-3xl border-2 transition-all duration-300 ${
                        isAssigned
                          ? "bg-gray-50 border-gray-100 opacity-50 cursor-not-allowed"
                          : isSelected
                            ? "bg-indigo-50 border-indigo-500 ring-4 ring-indigo-50"
                            : "bg-white border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/30"
                      }`}
                    >
                      <div className="flex items-center gap-4 text-left">
                        <div
                          className={`p-3 rounded-2xl transition-colors ${isSelected ? "bg-indigo-500 text-white" : "bg-gray-100 text-gray-500"}`}
                        >
                          <Package className="w-5 h-5" />
                        </div>
                        <div>
                          <p
                            className={`font-bold ${isSelected ? "text-indigo-900" : "text-gray-900"}`}
                          >
                            {template.name}
                          </p>
                          <p className="text-xs text-gray-400 font-medium truncate max-w-[200px]">
                            {template.description || "System default template"}
                          </p>
                        </div>
                      </div>

                      {isAssigned ? (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-green-50 text-green-600">
                          <CheckCircle2 className="w-4 h-4" />
                          <span className="text-[10px] font-black uppercase">
                            Active
                          </span>
                        </div>
                      ) : (
                        isSelected && (
                          <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center shadow-lg animate-pulse">
                            <div className="w-2 h-2 rounded-full bg-white" />
                          </div>
                        )
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-4 mt-10">
                <button
                  onClick={handleConfirmAssign}
                  disabled={
                    !selectedTemplateId || isAssigning || isLoadingAssigned
                  }
                  className="w-full py-5 bg-gradient-to-r from-indigo-600 to-violet-700 text-white rounded-3xl font-black text-sm uppercase tracking-widest shadow-2xl shadow-indigo-200 hover:shadow-indigo-300 hover:-translate-y-1 transition-all disabled:opacity-20 disabled:translate-y-0 disabled:shadow-none"
                >
                  {isAssigning ? "Provisioning..." : "Confirm Provisioning"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Simple Package icon dependency...
const Package = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="m7.5 4.27 9 5.15" />
    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
    <path d="m3.3 7 8.7 5 8.7-5" />
    <path d="M12 22V12" />
  </svg>
);

export default HotelListPage;
